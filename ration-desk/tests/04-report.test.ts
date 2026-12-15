import { describe, expect, it } from "vitest";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  type Area,
  type Family,
  type RationDesk,
} from "@/lib/ration-desk";
import { buildReportCsv } from "@/app/report-csv";

function register(
  desk: RationDesk,
  cnic: string,
  area: Area,
  options: { name?: string; members?: number; income?: number } = {},
): void {
  desk.registerFamily({
    name: options.name ?? "Rashid Ali",
    cnic,
    phone: "03001234567",
    area,
    members: options.members ?? 4,
    income: options.income ?? 20000,
  });
}

function fillStock(desk: RationDesk, amount = 100): void {
  for (const item of ITEMS) {
    desk.addStock(item, amount);
  }
}

describe("Feature 4: Monthly report", () => {
  describe("R22: families served in the month", () => {
    it("R22-a: only the chosen month is counted", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      register(desk, "42101-2222222-2", "Lyari");
      register(desk, "42101-3333333-3", "Malir");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");
      desk.distribute("42101-2222222-2", "2026-12-10");
      desk.distribute("42101-3333333-3", "2026-11-20");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.familiesServed).toBe(2);
    });

    it("R22-b: a month with no rations has 0 served", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.familiesServed).toBe(0);
    });
  });

  describe("R23: served by area", () => {
    it("R23-a: every area appears in the report", () => {
      const desk = createRationDesk();

      const report = desk.getMonthlyReport("2026-12");

      expect(Object.keys(report.byArea).sort()).toEqual([...AREAS].sort());
      for (const area of AREAS) {
        expect(report.byArea[area]).toBe(0);
      }
    });

    it("R23-b: the area counts are correct", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      register(desk, "42101-2222222-2", "Lyari");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");
      desk.distribute("42101-2222222-2", "2026-12-10");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.byArea).toEqual({
        "Naya Nazimabad": 0,
        Orangi: 1,
        Korangi: 0,
        Lyari: 1,
        Malir: 0,
      });
    });
  });

  describe("R24: stock used in the month", () => {
    it("R24-a: the stock used is added up", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi", { members: 4 });
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.stockUsed).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    });

    it("R24-b: every item appears in the report", () => {
      const desk = createRationDesk();

      const report = desk.getMonthlyReport("2026-12");

      expect(Object.keys(report.stockUsed).sort()).toEqual([...ITEMS].sort());
    });
  });

  describe("R25: eligible families not served", () => {
    it("R25-a: eligible families not served are listed in order", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      register(desk, "42101-2222222-2", "Orangi");
      register(desk, "42101-3333333-3", "Orangi");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual(["42101-2222222-2", "42101-3333333-3"]);
    });

    it("R25-b: review and not-eligible families are not listed", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi", { members: 1, income: 9000 }); // review
      register(desk, "42101-2222222-2", "Orangi", { members: 1, income: 50000 }); // not eligible
      register(desk, "42101-3333333-3", "Orangi");
      fillStock(desk);
      desk.distribute("42101-3333333-3", "2026-12-05");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual([]);
    });

    it("R25-c: last month's ration does not count for this month", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-11-20");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual(["42101-1111111-1"]);
    });
  });

  describe("R26: the CSV file", () => {
    it("R26-a: the CSV has the four labelled sections", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");
      const report = desk.getMonthlyReport("2026-12");
      const notServed = report.notServed
        .map((cnic) => desk.getFamily(cnic))
        .filter((family): family is Family => family !== undefined);

      const csv = buildReportCsv(report, notServed);

      expect(csv).toContain("Families served,1");
      expect(csv).toContain("Served by area");
      expect(csv).toContain("Stock used");
      expect(csv).toContain("Eligible families not served");
      expect(csv).toContain("Orangi,1");
      expect(csv).toContain("Flour,10,kg");
    });

    it("R26-b: a name with a comma is quoted in the CSV", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi", { name: "Khan, Ali" });
      const report = desk.getMonthlyReport("2026-12");
      const notServed = report.notServed
        .map((cnic) => desk.getFamily(cnic))
        .filter((family): family is Family => family !== undefined);

      const csv = buildReportCsv(report, notServed);

      expect(csv).toContain('"Khan, Ali"');
    });
  });

  describe("E4-a: a badly written month", () => {
    it("E4-a: a badly written month gives an empty report", () => {
      const desk = createRationDesk();
      register(desk, "42101-1111111-1", "Orangi");
      fillStock(desk);
      desk.distribute("42101-1111111-1", "2026-12-05");

      const report = desk.getMonthlyReport("not-a-month");

      expect(report.familiesServed).toBe(0);
      for (const area of AREAS) {
        expect(report.byArea[area]).toBe(0);
      }
      for (const item of ITEMS) {
        expect(report.stockUsed[item]).toBe(0);
      }
      expect(report.notServed).toEqual([]);
    });
  });

  describe("Contract: saved data", () => {
    it("C4-a: saved data gives the same report", () => {
      const first = createRationDesk();
      register(first, "42101-1111111-1", "Orangi");
      fillStock(first);
      first.distribute("42101-1111111-1", "2026-12-05");

      const second = createRationDesk(first.getData());

      expect(second.getMonthlyReport("2026-12")).toEqual(first.getMonthlyReport("2026-12"));
    });
  });
});
