import { describe, expect, it } from "vitest";
import { createRationDesk, type Item, type RationDesk } from "@/lib/ration-desk";

const ALL_ITEMS: Item[] = ["flour", "rice", "sugar", "oil", "daal"];

/** Fills every item to the given amounts. */
function stockUp(desk: RationDesk, amounts: Record<Item, number>): void {
  for (const item of ALL_ITEMS) {
    desk.addStock(item, amounts[item]);
  }
}

describe("Feature 2: Stock", () => {
  describe("R11: five items, starting at 0", () => {
    it("R11-a: a new desk starts with 0 of every item", () => {
      const desk = createRationDesk();

      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R11-b: the stock has exactly the five items", () => {
      const desk = createRationDesk();

      expect(Object.keys(desk.getStock()).sort()).toEqual([...ALL_ITEMS].sort());
    });
  });

  describe("R12: adding stock", () => {
    it("R12-a: adding 50 rice is accepted", () => {
      const desk = createRationDesk();

      const result = desk.addStock("rice", 50);

      expect(result).toMatchObject({ ok: true });
      expect(desk.getStock().rice).toBe(50);
    });

    it("R12-b: adding 0 is refused", () => {
      const desk = createRationDesk();

      const result = desk.addStock("rice", 0);

      expect(result.ok).toBe(false);
      expect(desk.getStock().rice).toBe(0);
    });

    it("R12-c: adding -5 is refused", () => {
      const desk = createRationDesk();

      const result = desk.addStock("rice", -5);

      expect(result.ok).toBe(false);
      expect(desk.getStock().rice).toBe(0);
    });

    it("R12-d: adding 2.5 is refused", () => {
      const desk = createRationDesk();

      const result = desk.addStock("rice", 2.5);

      expect(result.ok).toBe(false);
      expect(desk.getStock().rice).toBe(0);
    });

    it("R12-e: an unknown item is refused", () => {
      const desk = createRationDesk();

      const result = desk.addStock("ghee", 10);

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R12-f: two additions add together", () => {
      const desk = createRationDesk();
      desk.addStock("rice", 10);

      desk.addStock("rice", 5);

      expect(desk.getStock().rice).toBe(15);
    });
  });

  describe("R13: the package for each family size", () => {
    it("R13-a: 4 members get the Small package", () => {
      const desk = createRationDesk();

      expect(desk.getPackage(4)).toEqual({
        size: "small",
        items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
      });
    });

    it("R13-b: 5 members get the Large package", () => {
      const desk = createRationDesk();

      expect(desk.getPackage(5)).toEqual({
        size: "large",
        items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
      });
    });

    it("R13-c: 1 member gets the Small package", () => {
      const desk = createRationDesk();

      expect(desk.getPackage(1).size).toBe("small");
    });

    it("R13-d: 20 members get the Large package", () => {
      const desk = createRationDesk();

      expect(desk.getPackage(20).size).toBe("large");
    });
  });

  describe("R14: the low-stock warning", () => {
    it("R14-a: a new desk has all five items low", () => {
      const desk = createRationDesk();

      expect(desk.getLowStockItems()).toEqual(ALL_ITEMS);
    });

    it("R14-b: exactly at the low level is not low", () => {
      const desk = createRationDesk();
      stockUp(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });

      expect(desk.getLowStockItems()).toEqual([]);
    });

    it("R14-c: one below the level is low", () => {
      const desk = createRationDesk();
      stockUp(desk, { flour: 19, rice: 10, sugar: 4, oil: 4, daal: 4 });

      expect(desk.getLowStockItems()).toEqual(["flour"]);
    });

    it("R14-d: only the low items are named, in order", () => {
      const desk = createRationDesk();
      stockUp(desk, { flour: 20, rice: 9, sugar: 4, oil: 3, daal: 4 });

      expect(desk.getLowStockItems()).toEqual(["rice", "oil"]);
    });
  });

  describe("R15: stock never goes below 0", () => {
    it("R15-a: stock never goes below 0", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", -5);

      expect(result.ok).toBe(false);
      expect(desk.getStock().flour).toBe(0);
    });

    it("R15-b: a refused take does not change stock", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 50);

      const result = desk.addStock("flour", -20);

      expect(result.ok).toBe(false);
      expect(desk.getStock().flour).toBe(50);
    });
  });

  describe("Contract: saved stock and separate desks", () => {
    it("C2-a: saved stock can be loaded again", () => {
      const first = createRationDesk();
      first.addStock("rice", 50);
      const saved = first.getData();

      const second = createRationDesk(saved);

      expect(second.getStock().rice).toBe(50);
    });

    it("C2-b: two desks do not share stock", () => {
      const first = createRationDesk();
      const second = createRationDesk();

      first.addStock("rice", 50);

      expect(second.getStock().rice).toBe(0);
    });
  });
});
