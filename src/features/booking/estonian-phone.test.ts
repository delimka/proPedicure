import { describe, expect, it } from "vitest";
import { normalizeEstonianPhone } from "./estonian-phone";

describe("normalizeEstonianPhone", () => {
  it("accepts mobile and landline numbers in common formats", () => {
    expect(normalizeEstonianPhone("+372 5850 3977")).toBe("+37258503977");
    expect(normalizeEstonianPhone("58503977")).toBe("+37258503977");
    expect(normalizeEstonianPhone("00372 5123456")).toBe("+3725123456");
    expect(normalizeEstonianPhone("372-8212-3456")).toBe("+37282123456");
    expect(normalizeEstonianPhone("678 1234")).toBe("+3726781234");
  });

  it("rejects foreign, short and made-up numbers", () => {
    expect(normalizeEstonianPhone("+358 40 123 4567")).toBeNull();
    expect(normalizeEstonianPhone("123456")).toBeNull();
    expect(normalizeEstonianPhone("11111111")).toBeNull();
    expect(normalizeEstonianPhone("5850 3977 1")).toBeNull();
    expect(normalizeEstonianPhone("+372 abc")).toBeNull();
  });
});
