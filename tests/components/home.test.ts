import { describe, it, expect } from "vitest";
import {
  currentBalance,
  isEmpty,
  balanceSeries,
  homeNotifications,
  type HomeRows,
} from "../../src/components/app/home";
import type { Sale, Expense, Repayment, Client } from "../../src/data/types";

// R01 — the opening balance ("solde de départ") is the base of every treasury
// figure. These tests pin that behaviour: the balance starts from the user's real
// opening balance, a user with none set reads 0 (never a fabricated starting
// point), and a user who has set one is not treated as an "empty" account.

const sale = (over: Partial<Sale> = {}): Sale => ({
  id: "s1",
  clientId: "c1",
  amountTotal: 10000,
  amountPaid: 10000,
  paymentMethod: "especes",
  source: "manuel",
  createdAt: "2026-01-05T09:00:00.000Z",
  ...over,
});

const expense = (over: Partial<Expense> = {}): Expense => ({
  id: "e1",
  amount: 3000,
  category: "stock",
  paymentMethod: "especes",
  source: "manuel",
  createdAt: "2026-01-06T09:00:00.000Z",
  ...over,
});

const repayment = (over: Partial<Repayment> = {}): Repayment => ({
  id: "r1",
  clientId: "c1",
  amount: 2000,
  ...over,
});

const client = (over: Partial<Client> = {}): Client => ({
  id: "c1",
  name: "Awa",
  ...over,
});

// A brand-new account; only the opening balance differs across cases.
const rows = (over: Partial<HomeRows> = {}): HomeRows => ({
  initialBalance: 0,
  sales: [],
  expenses: [],
  repayments: [],
  clients: [],
  ...over,
});

describe("currentBalance (R01: starts from the opening balance)", () => {
  it("is the opening balance when the account is otherwise empty", () => {
    expect(currentBalance(rows({ initialBalance: 50000 }))).toBe(50000);
  });

  it("is 0 for a user who has never set an opening balance (no guess)", () => {
    expect(currentBalance(rows({}))).toBe(0);
  });

  it("adds inflows and subtracts outflows on top of the opening balance", () => {
    // 50000 + 10000 (paid) + 2000 (repaid) - 3000 (expense) = 59000
    const r = rows({
      initialBalance: 50000,
      sales: [sale()],
      repayments: [repayment()],
      expenses: [expense()],
    });
    expect(currentBalance(r)).toBe(59000);
  });

  it("ignores cancelled rows (deletedAt set)", () => {
    const r = rows({
      initialBalance: 50000,
      sales: [sale({ id: "s1", deletedAt: "2026-01-10T00:00:00.000Z" })],
    });
    expect(currentBalance(r)).toBe(50000);
  });
});

describe("isEmpty (R01: an opening balance is not 'empty')", () => {
  it("is true only when nothing at all is set, including a 0 opening balance", () => {
    expect(isEmpty(rows({}))).toBe(true);
  });

  it("is false when the user has set a real opening balance, even with no activity", () => {
    expect(isEmpty(rows({ initialBalance: 50000 }))).toBe(false);
  });

  it("is false as soon as any activity exists, even with a 0 opening balance", () => {
    expect(isEmpty(rows({ sales: [sale()] }))).toBe(false);
  });
});

describe("balanceSeries (R01: the curve starts from the opening balance)", () => {
  it("is a flat line at the opening balance when there is no activity", () => {
    const series = balanceSeries(rows({ initialBalance: 50000 }), "2026-01-15");
    expect(series).toHaveLength(15); // 01-01 .. 01-15
    expect(series.every((v) => v === 50000)).toBe(true);
  });

  it("rises from 0 for a user with no opening balance who then has a sale", () => {
    const series = balanceSeries(rows({ sales: [sale()] }), "2026-01-15");
    // Starts at 0, the 10000 sale on the 5th lifts the balance from that day on.
    expect(series[0]).toBe(0);
    expect(series[4]).toBe(10000); // day index 4 = 01-05
    expect(series[14]).toBe(10000);
  });

  it("carries the opening balance into the running curve with a sale", () => {
    const series = balanceSeries(
      rows({ initialBalance: 50000, sales: [sale()] }),
      "2026-01-15",
    );
    expect(series[0]).toBe(50000);
    expect(series[4]).toBe(60000); // 50000 + 10000 on 01-05
    expect(series[14]).toBe(60000);
  });
});

describe("homeNotifications (R01: a real opening balance reads as 'ok')", () => {
  it("gives the reassuring 'all good' note, not an empty-state, for a set balance", () => {
    const notes = homeNotifications(rows({ initialBalance: 50000 }));
    expect(notes).toHaveLength(1);
    expect(notes[0].id).toBe("ok");
    expect(notes[0].tone).toBe("good");
  });

  it("flags a debt on top of a healthy opening balance", () => {
    const r = rows({
      initialBalance: 50000,
      clients: [client()],
      // A sale with amountPaid < amountTotal leaves an outstanding debt.
      sales: [sale({ id: "s2", amountTotal: 10000, amountPaid: 0 })],
    });
    const notes = homeNotifications(r);
    expect(notes.some((n) => n.id === "debt")).toBe(true);
  });
});
