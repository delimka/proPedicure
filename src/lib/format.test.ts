import { describe, expect, it } from "vitest";
import { formatPersonName } from "./format";

describe("formatPersonName", () => {
  it("capitalizes every part of the name", () => {
    expect(formatPersonName("kätlin tamm")).toBe("Kätlin Tamm");
    expect(formatPersonName("ирина иванова")).toBe("Ирина Иванова");
    expect(formatPersonName("anna-maria o'neil")).toBe("Anna-Maria O'Neil");
  });

  it("lowercases names typed in caps", () => {
    expect(formatPersonName("JÜRI MÄGI")).toBe("Jüri Mägi");
  });

  it("keeps inner capitals and tidies spaces", () => {
    expect(formatPersonName("  mcDonald   McLeod ")).toBe("McDonald McLeod");
  });
});
