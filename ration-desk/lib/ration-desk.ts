/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  getPackage(members: number): { size: "small" | "large"; items: Record<Item, number> };
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  if (typeof cnic !== "string") {
    return "";
  }
  const parts = cnic.split("-");
  if (parts.length === 3) {
    return `${parts[0]}-*******-${parts[2]}`;
  }
  return cnic;
}

/** One ration that was given. Built now so the saved data has its final shape. */
type Ration = {
  cnic: string;
  date: string;
  slip: string;
  packageSize: "small" | "large";
  items: Record<Item, number>;
};

/** Everything the desk remembers. */
type DeskState = {
  families: Family[];
  stock: Record<Item, number>;
  rations: Ration[];
  slips: Record<string, number>; // slip counter per month, like { "2026-12": 3 }
};

function emptyState(): DeskState {
  return {
    families: [],
    stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
    rations: [],
    slips: {},
  };
}

/** Copies saved data so two desks never share the same arrays or objects. */
function loadState(saved?: DeskData): DeskState {
  const empty = emptyState();
  if (!saved || typeof saved !== "object") {
    return empty;
  }

  const raw = saved as Partial<DeskState>;
  return {
    families: Array.isArray(raw.families)
      ? raw.families.map((family) => ({ ...family }))
      : [],
    stock: { ...empty.stock, ...(raw.stock ?? {}) },
    rations: Array.isArray(raw.rations)
      ? raw.rations.map((ration) => ({ ...ration, items: { ...ration.items } }))
      : [],
    slips: { ...(raw.slips ?? {}) },
  };
}

/** R14: an item is low when it is below the Large package amount. */
const LOW_LEVELS: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** R13: the two packages by family size. */
const PACKAGES: Record<"small" | "large", Record<Item, number>> = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
};

function packageSize(members: number): "small" | "large" {
  return members <= 4 ? "small" : "large";
}

/** True only for a real date written like 2026-12-14. */
function isValidDate(date: string): boolean {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

/** R21: a slip looks like RD-2026-12-0001. */
function formatSlip(month: string, number: number): string {
  return `RD-${month}-${String(number).padStart(4, "0")}`;
}

const CNIC_SHAPE = /^\d{5}-\d{7}-\d{1}$/;const PHONE_SHAPE = /^03\d{9}$/;

/** Returns a clear error, or null when the family details are valid. */
function validateFamily(input: FamilyInput): string | null {
  if (!input || typeof input.name !== "string" || input.name.trim() === "") {
    return "Please write the name of the head of the family.";
  }
  if (typeof input.cnic !== "string" || !CNIC_SHAPE.test(input.cnic.trim())) {
    return "CNIC must look like 42101-1234567-1.";
  }
  if (typeof input.phone !== "string" || !PHONE_SHAPE.test(input.phone.trim())) {
    return "Phone must be 11 digits and start with 03, like 03001234567.";
  }
  if (!AREAS.includes(input.area as Area)) {
    return "Choose one of the five areas.";
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Family members must be a whole number from 1 to 20.";
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return "Monthly income must be a whole number of rupees, 0 or more.";
  }
  return null;
}

/** R8: eligible up to Rs 8,000 per person, review up to Rs 12,000, else not eligible. */
function calculateStatus(members: number, income: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) {
    return "eligible";
  }
  if (perPerson <= 12000) {
    return "review";
  }
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = loadState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const error = validateFamily(input);
      if (error) {
        return { ok: false, error };
      }

      const cnic = input.cnic.trim();
      if (state.families.some((family) => family.cnic === cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }

      const family: Family = {
        name: input.name.trim(),
        cnic,
        phone: input.phone.trim(),
        area: input.area,
        members: input.members,
        income: input.income,
        status: calculateStatus(input.members, input.income),
      };
      state.families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic: string): Family | undefined {
      if (typeof cnic !== "string") {
        return undefined;
      }
      const family = state.families.find((item) => item.cnic === cnic.trim());
      return family ? { ...family } : undefined;
    },

    addStock(item: string, quantity: number): Result {
      if (!ITEMS.includes(item as Item)) {
        return { ok: false, error: "Choose one of the five items." };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      state.stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] < LOW_LEVELS[item]);
    },

    getPackage(members: number): { size: "small" | "large"; items: Record<Item, number> } {
      const size = packageSize(members);
      return { size, items: { ...PACKAGES[size] } };
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      if (!isValidDate(date)) {
        return { ok: false, error: "Date must look like 2026-12-14." };
      }

      const family =
        typeof cnic === "string"
          ? state.families.find((item) => item.cnic === cnic.trim())
          : undefined;
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return {
          ok: false,
          error: "This family is under review by a supervisor and cannot get ration yet.",
        };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }

      const month = date.slice(0, 7);
      const gotThisMonth = state.rations.some(
        (ration) => ration.cnic === family.cnic && ration.date.slice(0, 7) === month,
      );
      if (gotThisMonth) {
        return { ok: false, error: "This family already got ration this month." };
      }

      const size = packageSize(family.members);
      const items = PACKAGES[size];
      for (const item of ITEMS) {
        if (state.stock[item] < items[item]) {
          return { ok: false, error: `Not enough ${item} in stock for this package.` };
        }
      }

      for (const item of ITEMS) {
        state.stock[item] -= items[item];
      }
      const number = (state.slips[month] ?? 0) + 1;
      state.slips[month] = number;
      const slip = formatSlip(month, number);
      state.rations.push({
        cnic: family.cnic,
        date,
        slip,
        packageSize: size,
        items: { ...items },
      });

      return { ok: true, slip, package: { ...items } };
    },

    getMonthlyReport(month: string): MonthlyReport {
      const byArea = Object.fromEntries(AREAS.map((area) => [area, 0])) as Record<Area, number>;
      const stockUsed = Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;
      const report: MonthlyReport = { familiesServed: 0, byArea, stockUsed, notServed: [] };

      if (typeof month !== "string" || !/^\d{4}-\d{2}$/.test(month)) {
        return report;
      }

      const served = new Set<string>();
      for (const ration of state.rations) {
        if (ration.date.slice(0, 7) !== month) {
          continue;
        }
        served.add(ration.cnic);
        report.familiesServed += 1;
        const family = state.families.find((item) => item.cnic === ration.cnic);
        if (family && AREAS.includes(family.area as Area)) {
          byArea[family.area as Area] += 1;
        }
        for (const item of ITEMS) {
          stockUsed[item] += ration.items[item] ?? 0;
        }
      }

      report.notServed = state.families
        .filter((family) => family.status === "eligible" && !served.has(family.cnic))
        .map((family) => family.cnic);

      return report;
    },

    getData(): DeskData {
      return loadState(state);
    },
  };
}
