import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  maskCnic,
  type Family,
  type FamilyInput,
  type RationDesk,
} from "@/lib/ration-desk";

/** A valid family. Tests change only the field they are about. */
function valid(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

/** The saved families, cast from the desk's plain data. */
function savedFamilies(desk: RationDesk): Family[] {
  return (desk.getData() as { families: Family[] }).families;
}

describe("Feature 1: Families", () => {
  describe("R1: the head of the family needs a name", () => {
    it("R1-a: a name with only spaces is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ name: "   " }));

      expect(result.ok).toBe(false);
      expect(savedFamilies(desk)).toHaveLength(0);
    });

    it("R1-b: a valid family is accepted and saved", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid());

      expect(result).toMatchObject({ ok: true });
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    });
  });

  describe("R2: the CNIC shape", () => {
    it("R2-a: a CNIC in the right shape is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ cnic: "42101-1234567-1" }));

      expect(result).toMatchObject({ ok: true });
    });

    it("R2-b: a CNIC without dashes is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ cnic: "4210112345671" }));

      expect(result.ok).toBe(false);
      expect(savedFamilies(desk)).toHaveLength(0);
    });

    it("R2-c: a CNIC with 4 digits first is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ cnic: "4210-1234567-1" }));

      expect(result.ok).toBe(false);
    });
  });

  describe("R3: the phone shape", () => {
    it("R3-a: a phone with 10 digits is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ phone: "0300123456" }));

      expect(result.ok).toBe(false);
      expect(savedFamilies(desk)).toHaveLength(0);
    });

    it("R3-b: a phone not starting with 03 is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ phone: "04001234567" }));

      expect(result.ok).toBe(false);
    });

    it("R3-c: a valid 11-digit phone is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ phone: "03001234567" }));

      expect(result).toMatchObject({ ok: true });
    });
  });

  describe("R4: the area must be one of the five", () => {
    it("R4-a: an area outside the list is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ area: "Gulshan" }));

      expect(result.ok).toBe(false);
    });

    it("R4-b: Naya Nazimabad is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ area: "Naya Nazimabad" }));

      expect(result).toMatchObject({ ok: true });
    });
  });

  describe("R5: members is a whole number from 1 to 20", () => {
    it("R5-a: 1 member is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 1, income: 5000 }));

      expect(result).toMatchObject({ ok: true });
    });

    it("R5-b: 20 members is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 20, income: 100000 }));

      expect(result).toMatchObject({ ok: true });
    });

    it("R5-c: 0 members is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 0 }));

      expect(result.ok).toBe(false);
    });

    it("R5-d: 21 members is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 21 }));

      expect(result.ok).toBe(false);
    });

    it("R5-e: 2.5 members is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 2.5 }));

      expect(result.ok).toBe(false);
    });
  });

  describe("R6: income is whole rupees, 0 or more", () => {
    it("R6-a: income 0 is accepted", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 1, income: 0 }));

      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R6-b: a negative income is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ income: -1 }));

      expect(result.ok).toBe(false);
    });

    it("R6-c: an income of 2.5 is refused", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ income: 2.5 }));

      expect(result.ok).toBe(false);
    });
  });

  describe("R7: one CNIC, one family", () => {
    it("R7-a: the same CNIC cannot be registered twice", () => {
      const desk = createRationDesk();
      desk.registerFamily(valid());

      const result = desk.registerFamily(valid({ name: "Second Person" }));

      expect(result.ok).toBe(false);
      expect(savedFamilies(desk)).toHaveLength(1);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    });
  });

  describe("R8: status from income per person", () => {
    it("R8-a: Rs 8,000 per person is eligible", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 5, income: 40000 }));

      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R8-b: exactly Rs 8,000 per person is eligible", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 1, income: 8000 }));

      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });

    it("R8-c: Rs 8,001 per person is review", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 1, income: 8001 }));

      expect(result).toMatchObject({ ok: true, status: "review" });
    });

    it("R8-d: exactly Rs 12,000 per person is review", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 2, income: 24000 }));

      expect(result).toMatchObject({ ok: true, status: "review" });
    });

    it("R8-e: Rs 12,001 per person is not eligible", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 2, income: 24002 }));

      expect(result).toMatchObject({ ok: true, status: "not_eligible" });
    });

    it("R8-f: income 0 is eligible", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ members: 4, income: 0 }));

      expect(result).toMatchObject({ ok: true, status: "eligible" });
    });
  });

  describe("R9: the CNIC is always masked", () => {
    it("R9-a: a CNIC is masked in the middle", () => {
      expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
    });

    it("R9-b: another CNIC is masked the same way", () => {
      expect(maskCnic("42201-7654321-9")).toBe("42201-*******-9");
    });
  });

  describe("R10: a wrong detail saves nothing", () => {
    it("R10-a: a bad registration saves nothing", () => {
      const desk = createRationDesk();

      const result = desk.registerFamily(valid({ cnic: "42101-123456-1" }));

      expect(result).toMatchObject({ ok: false });
      expect(result.ok === false && result.error.length > 0).toBe(true);
      expect(savedFamilies(desk)).toHaveLength(0);
    });

    it("R10-b: a later bad registration adds nothing", () => {
      const desk = createRationDesk();
      desk.registerFamily(valid());

      const result = desk.registerFamily(
        valid({ cnic: "42101-2222222-2", phone: "0300123456" }),
      );

      expect(result.ok).toBe(false);
      expect(savedFamilies(desk)).toHaveLength(1);
    });
  });

  describe("Contract: saved data and separate desks", () => {
    it("C-a: saved data can be loaded again", () => {
      const first = createRationDesk();
      first.registerFamily(valid());
      const saved = first.getData();

      const second = createRationDesk(saved);

      expect(second.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    });

    it("C-b: two desks do not share data", () => {
      const first = createRationDesk();
      const second = createRationDesk();

      first.registerFamily(valid());

      expect(second.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });
});
