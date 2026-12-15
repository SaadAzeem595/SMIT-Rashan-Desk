import { describe, expect, it } from "vitest";
import {
  ITEMS,
  createRationDesk,
  type FamilyInput,
  type RationDesk,
} from "@/lib/ration-desk";

const BASE: FamilyInput = {
  name: "Rashid Ali",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

function deskWithFamily(overrides: Partial<FamilyInput> = {}): RationDesk {
  const desk = createRationDesk();
  desk.registerFamily({ ...BASE, ...overrides });
  return desk;
}

function fillStock(desk: RationDesk, amount = 100): void {
  for (const item of ITEMS) {
    desk.addStock(item, amount);
  }
}

type Saved = { rations: unknown[]; slips: Record<string, number> };

function saved(desk: RationDesk): Saved {
  return desk.getData() as Saved;
}

describe("Feature 3: Distribution day", () => {
  describe("R16: only eligible families get ration", () => {
    it("R16-a: a review family is refused", () => {
      // 1 member, Rs 9,000 each: review
      const desk = deskWithFamily({ members: 1, income: 9000 });
      fillStock(desk);
      const before = desk.getStock();

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
      expect(saved(desk).rations).toHaveLength(0);
    });

    it("R16-b: a not-eligible family is refused", () => {
      // 1 member, Rs 50,000 each: not eligible
      const desk = deskWithFamily({ members: 1, income: 50000 });
      fillStock(desk);
      const before = desk.getStock();

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
    });
  });

  describe("R17: the family must be registered", () => {
    it("R17-a: an unregistered CNIC is refused", () => {
      const desk = createRationDesk();
      fillStock(desk);
      const before = desk.getStock();

      const result = desk.distribute("42101-9999999-9", "2026-12-14");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
    });
  });

  describe("R18: one ration per calendar month", () => {
    it("R18-a: a second ration in the same month is refused", () => {
      const desk = deskWithFamily();
      fillStock(desk);
      desk.distribute("42101-1234567-1", "2026-12-05");
      const afterFirst = desk.getStock();

      const result = desk.distribute("42101-1234567-1", "2026-12-20");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(afterFirst);
    });

    it("R18-b: a new month is allowed", () => {
      const desk = deskWithFamily();
      fillStock(desk);
      desk.distribute("42101-1234567-1", "2026-12-31");

      const result = desk.distribute("42101-1234567-1", "2027-01-01");

      expect(result).toMatchObject({ ok: true });
    });
  });

  describe("R19: the package for the family size", () => {
    it("R19-a: 4 members get the Small package", () => {
      const desk = deskWithFamily({ members: 4 });
      fillStock(desk);

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result).toMatchObject({
        ok: true,
        package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
      });
    });

    it("R19-b: 5 members get the Large package", () => {
      const desk = deskWithFamily({ members: 5 });
      fillStock(desk);

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result).toMatchObject({
        ok: true,
        package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
      });
    });

    it("R19-c: one item short refuses everything", () => {
      const broke = createRationDesk();
      broke.registerFamily(BASE);
      broke.addStock("flour", 9);
      for (const item of ITEMS.filter((name) => name !== "flour")) {
        broke.addStock(item, 100);
      }
      const before = broke.getStock();

      const result = broke.distribute("42101-1234567-1", "2026-12-14");

      expect(result.ok).toBe(false);
      expect(broke.getStock()).toEqual(before);
      expect(saved(broke).rations).toHaveLength(0);
      expect(saved(broke).slips).toEqual({});
    });

    it("R19-d: exactly enough stock is accepted", () => {
      const desk = deskWithFamily({ members: 4 });
      desk.addStock("flour", 10);
      desk.addStock("rice", 5);
      desk.addStock("sugar", 2);
      desk.addStock("oil", 2);
      desk.addStock("daal", 2);

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result).toMatchObject({ ok: true });
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });
  });

  describe("R20: ration reduces the stock", () => {
    it("R20-a: a ration reduces the stock", () => {
      const desk = deskWithFamily({ members: 4 });
      fillStock(desk, 50);

      desk.distribute("42101-1234567-1", "2026-12-14");

      expect(desk.getStock()).toEqual({ flour: 40, rice: 45, sugar: 48, oil: 48, daal: 48 });
    });
  });

  describe("R21: the slip number", () => {
    it("R21-a: the first slip of the month is 0001", () => {
      const desk = deskWithFamily();
      fillStock(desk);

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result).toMatchObject({ ok: true, slip: "RD-2026-12-0001" });
    });

    it("R21-b: the second slip of the month is 0002", () => {
      const desk = deskWithFamily();
      desk.registerFamily({ ...BASE, name: "Sara Khan", cnic: "42101-2222222-2" });
      fillStock(desk);
      desk.distribute("42101-1234567-1", "2026-12-14");

      const result = desk.distribute("42101-2222222-2", "2026-12-15");

      expect(result).toMatchObject({ ok: true, slip: "RD-2026-12-0002" });
    });

    it("R21-c: a refused try does not use a slip", () => {
      const desk = createRationDesk();
      fillStock(desk);
      desk.distribute("42101-9999999-9", "2026-12-14");
      desk.registerFamily(BASE);

      const result = desk.distribute("42101-1234567-1", "2026-12-14");

      expect(result).toMatchObject({ ok: true, slip: "RD-2026-12-0001" });
    });

    it("R21-d: a new month starts again at 0001", () => {
      const desk = deskWithFamily();
      fillStock(desk);

      const result = desk.distribute("42101-1234567-1", "2027-01-03");

      expect(result).toMatchObject({ ok: true, slip: "RD-2027-01-0001" });
    });
  });

  describe("E-a: the date must be real", () => {
    it("E-a: a badly written date is refused", () => {
      const desk = deskWithFamily();
      fillStock(desk);
      const before = desk.getStock();

      const result = desk.distribute("42101-1234567-1", "14-12-2026");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
      expect(saved(desk).rations).toHaveLength(0);
    });
  });

  describe("Contract: saved rations and separate desks", () => {
    it("C3-a: saved data remembers the month", () => {
      const first = deskWithFamily();
      fillStock(first);
      first.distribute("42101-1234567-1", "2026-12-14");

      const second = createRationDesk(first.getData());
      const result = second.distribute("42101-1234567-1", "2026-12-20");

      expect(result.ok).toBe(false);
    });

    it("C3-b: two desks do not share rations", () => {
      const first = deskWithFamily();
      const second = deskWithFamily();
      fillStock(first);
      fillStock(second);

      first.distribute("42101-1234567-1", "2026-12-14");

      expect(second.getStock()).toEqual({ flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 });
      expect(saved(second).slips).toEqual({});
    });
  });
});
