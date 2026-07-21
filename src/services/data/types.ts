export interface Deal {
  dealName: string;
  clientName: string;
  owner: string | null;
  dealStatus: string;
  closureProbability: string | null;
  dealValue: number | null;
  closeDate: Date | null;
  product: string | null;
}

export interface WorkOrder {
  workOrderId: string;
  customerName: string;
  natureOfWork: string | null;
  executionStatus: string | null;
  engineer: string | null;
  startDate: Date | null;
  endDate: Date | null;
}

export interface DataQualityReport {
  totalRecords: number;
  missingValues: number;
  invalidDates: number;
  normalizedFields: number;
  warnings: string[];
}