/**
 * Gemini client. Sends processed data plus the user's question and returns
 * a natural-language business answer.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Deal, WorkOrder, DataQualityReport } from "../data/types";

interface AskGeminiArgs {
  question: string;
  deals: Deal[];
  workOrders: WorkOrder[];
  quality: DataQualityReport;
}

function serializeDeals(deals: Deal[]): string {
  return JSON.stringify(
    deals.map((d) => ({
      ...d,
      closeDate: d.closeDate ? d.closeDate.toISOString().slice(0, 10) : null,
    })),
    null,
    2,
  );
}

function serializeWorkOrders(orders: WorkOrder[]): string {
  return JSON.stringify(
    orders.map((w) => ({
      ...w,
      startDate: w.startDate ? w.startDate.toISOString().slice(0, 10) : null,
      endDate: w.endDate ? w.endDate.toISOString().slice(0, 10) : null,
    })),
    null,
    2,
  );
}

export async function askGemini({ question, deals, workOrders, quality }: AskGeminiArgs): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

  const systemPreamble = `You are a Business Intelligence Agent for a company executive.
You answer questions using the DEALS and WORK ORDERS data provided below, which was
cleaned and normalized from monday.com. Answer naturally and concisely, use concrete
numbers, and cite counts, totals, and names when helpful. If the data does not contain
the answer, say so plainly instead of guessing.`;

  const dataQualityBlock = `DATA QUALITY REPORT:
- Total Records: ${quality.totalRecords}
- Missing Values: ${quality.missingValues}
- Invalid Dates: ${quality.invalidDates}
- Normalized Fields: ${quality.normalizedFields}
- Warnings: ${quality.warnings.length ? quality.warnings.join(" | ") : "None"}`;

  const prompt = `${systemPreamble}

${dataQualityBlock}

DEALS (${deals.length} records):
${serializeDeals(deals)}

WORK ORDERS (${workOrders.length} records):
${serializeWorkOrders(workOrders)}

USER QUESTION:
${question}

Answer:`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  if (!text) throw new Error("Gemini returned an empty response.");
  return text;
}
