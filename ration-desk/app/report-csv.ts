import {
  AREAS,
  ITEMS,
  maskCnic,
  type Family,
  type MonthlyReport,
} from "@/lib/ration-desk";
import { ITEM_LABELS, UNITS } from "./items";

/** R26-b: wraps a cell in quotes when it has a comma, a quote or a new line. */
function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function row(...cells: Array<string | number>): string {
  return cells.map(csvCell).join(",");
}

/**
 * Turns a monthly report into CSV text.
 * The file has four labelled sections, in the same order as the screen.
 */
export function buildReportCsv(report: MonthlyReport, notServed: Family[]): string {
  const lines: string[] = [];

  lines.push(row("Families served", report.familiesServed));
  lines.push("");

  lines.push(row("Served by area", ""));
  lines.push(row("Area", "Families"));
  for (const area of AREAS) {
    lines.push(row(area, report.byArea[area]));
  }
  lines.push("");

  lines.push(row("Stock used", ""));
  lines.push(row("Item", "Amount", "Unit"));
  for (const item of ITEMS) {
    lines.push(row(ITEM_LABELS[item], report.stockUsed[item], UNITS[item]));
  }
  lines.push("");

  lines.push(row("Eligible families not served", ""));
  lines.push(row("Name", "CNIC", "Area"));
  for (const family of notServed) {
    lines.push(row(family.name, maskCnic(family.cnic), family.area));
  }

  return lines.join("\n");
}
