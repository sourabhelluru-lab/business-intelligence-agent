/**
 * Data processing layer.
 * Cleans and normalizes raw monday.com items into typed Deal / WorkOrder records
 * and produces a Data Quality Report. Never mutates the source data.
 */

import type { RawBoard, RawColumnValue } from "../monday/client.server";
import type { Deal, WorkOrder, DataQualityReport } from "./types";

function cleanText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).replace(/\s+/g, " ").trim();
  if (!trimmed) return null;
  if (["n/a", "na", "none", "null", "-", "--"].includes(trimmed.toLowerCase())) return null;
  return trimmed;
}

function standardizeText(value: string | null): string | null {
  const cleaned = cleanText(value);
  if (!cleaned) return null;
  // Title-case-ish: preserve acronyms of length <= 3, otherwise capitalize each word.
  return cleaned
    .split(" ")
    .map((w) => {
      if (w.length <= 3 && w === w.toUpperCase()) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(" ");
}

function parseNumber(value: string | null): number | null {
  const cleaned = cleanText(value);
  if (!cleaned) return null;
  const numeric = cleaned.replace(/[^0-9.\-]/g, "");
  if (!numeric || numeric === "-" || numeric === ".") return null;
  const n = Number(numeric);
  return Number.isFinite(n) ? n : null;
}

function parseDate(value: string | null): { date: Date | null; invalid: boolean } {
  const cleaned = cleanText(value);
  if (!cleaned) return { date: null, invalid: false };
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return { date: null, invalid: true };
  return { date: d, invalid: false };
}

/** Fuzzy column lookup: case- and whitespace-insensitive, matches partial titles. */
function findColumn(
  columns: Record<string, RawColumnValue>,
  candidates: string[],
): RawColumnValue | null {
  const keys = Object.keys(columns);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const normalizedKeys = keys.map((k) => ({ key: k, n: norm(k) }));
  for (const candidate of candidates) {
    const cn = norm(candidate);
    const exact = normalizedKeys.find((k) => k.n === cn);
    if (exact) return columns[exact.key];
  }
  for (const candidate of candidates) {
    const cn = norm(candidate);
    const partial = normalizedKeys.find((k) => k.n.includes(cn) || cn.includes(k.n));
    if (partial) return columns[partial.key];
  }
  return null;
}

function textOf(col: RawColumnValue | null): string | null {
  if (!col) return null;
  return col.text;
}

interface ProcessResult<T> {
  records: T[];
  totalRecords: number;
  missingValues: number;
  invalidDates: number;
  normalizedFields: number;
  warnings: string[];
}

export function processDeals(board: RawBoard): ProcessResult<Deal> {
  const records: Deal[] = [];
  const warnings: string[] = [];
  let missingValues = 0;
  let invalidDates = 0;
  let normalizedFields = 0;

  for (const item of board.items) {
    try {
      const dealName = standardizeText(item.name);
      const clientName = standardizeText(textOf(findColumn(item.columns, ["Client Name", "Client", "Customer"])));
      const owner = standardizeText(textOf(findColumn(item.columns, ["Owner", "Deal Owner", "Person"])));
      const dealStatus = standardizeText(textOf(findColumn(item.columns, ["Deal Status", "Status", "Stage"]))) ?? "Unknown";
      const closureProbability = cleanText(textOf(findColumn(item.columns, ["Closure Probability", "Probability", "Win Probability"])));
      const dealValue = parseNumber(textOf(findColumn(item.columns, ["Deal Value", "Value", "Amount", "Price"])));
      const closeRaw = textOf(findColumn(item.columns, ["Close Date", "Closing Date", "Expected Close"]));
      const closeParsed = parseDate(closeRaw);
      const product = standardizeText(textOf(findColumn(item.columns, ["Product", "Product Name", "Service"])));

      if (closeParsed.invalid) invalidDates += 1;

      const fields = { dealName, clientName, owner, closureProbability, dealValue, closeDate: closeParsed.date, product };
      for (const v of Object.values(fields)) if (v === null) missingValues += 1;
      normalizedFields += Object.values(fields).filter((v) => v !== null).length;

      records.push({
        dealName: dealName ?? "(Unnamed Deal)",
        clientName: clientName ?? "Unknown Client",
        owner,
        dealStatus,
        closureProbability,
        dealValue,
        closeDate: closeParsed.date,
        product,
      });
    } catch (err) {
      warnings.push(`Skipped malformed deal item ${item.id}: ${(err as Error).message}`);
    }
  }

  if (records.length === 0) warnings.push("Deals board returned no processable records.");

  return {
    records,
    totalRecords: board.items.length,
    missingValues,
    invalidDates,
    normalizedFields,
    warnings,
  };
}

export function processWorkOrders(board: RawBoard): ProcessResult<WorkOrder> {
  const records: WorkOrder[] = [];
  const warnings: string[] = [];
  let missingValues = 0;
  let invalidDates = 0;
  let normalizedFields = 0;

  for (const item of board.items) {
    try {
      const workOrderId = cleanText(item.name) ?? item.id;
      const customerName = standardizeText(textOf(findColumn(item.columns, ["Customer Name", "Customer", "Client"]))) ?? "Unknown Customer";
      const natureOfWork = standardizeText(textOf(findColumn(item.columns, ["Nature of Work", "Work Type", "Description", "Scope"])));
      const executionStatus = standardizeText(textOf(findColumn(item.columns, ["Execution Status", "Status", "Progress"])));
      const engineer = standardizeText(textOf(findColumn(item.columns, ["Engineer", "Assignee", "Technician", "Owner"])));
      const startRaw = textOf(findColumn(item.columns, ["Start Date", "Started On", "Start"]));
      const endRaw = textOf(findColumn(item.columns, ["End Date", "Completion Date", "Finish Date", "End"]));
      const startParsed = parseDate(startRaw);
      const endParsed = parseDate(endRaw);

      if (startParsed.invalid) invalidDates += 1;
      if (endParsed.invalid) invalidDates += 1;

      const fields = { natureOfWork, executionStatus, engineer, startDate: startParsed.date, endDate: endParsed.date };
      for (const v of Object.values(fields)) if (v === null) missingValues += 1;
      normalizedFields += Object.values(fields).filter((v) => v !== null).length;

      records.push({
        workOrderId,
        customerName,
        natureOfWork,
        executionStatus,
        engineer,
        startDate: startParsed.date,
        endDate: endParsed.date,
      });
    } catch (err) {
      warnings.push(`Skipped malformed work order ${item.id}: ${(err as Error).message}`);
    }
  }

  if (records.length === 0) warnings.push("Work Orders board returned no processable records.");

  return {
    records,
    totalRecords: board.items.length,
    missingValues,
    invalidDates,
    normalizedFields,
    warnings,
  };
}

export function combineQualityReports(
  parts: Array<{
    label: string;
    totalRecords: number;
    missingValues: number;
    invalidDates: number;
    normalizedFields: number;
    warnings: string[];
  }>,
): DataQualityReport {
  const warnings: string[] = [];
  let totalRecords = 0;
  let missingValues = 0;
  let invalidDates = 0;
  let normalizedFields = 0;
  for (const p of parts) {
    totalRecords += p.totalRecords;
    missingValues += p.missingValues;
    invalidDates += p.invalidDates;
    normalizedFields += p.normalizedFields;
    for (const w of p.warnings) warnings.push(`[${p.label}] ${w}`);
  }
  return { totalRecords, missingValues, invalidDates, normalizedFields, warnings };
}
