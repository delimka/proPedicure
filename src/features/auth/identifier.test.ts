import { describe, expect, it } from "vitest";
import { isPhoneIdentifier, phoneDigits, toLoginEmail } from "./identifier";

describe("identifier", () => {
  it("normalises Estonian phone numbers in every common spelling", () => {
    for (const input of [
      "+37258503977",
      "+372 5850 3977",
      "0037258503977",
      "58503977",
      " 5850-3977 ",
    ]) {
      expect(phoneDigits(input)).toBe("37258503977");
    }
  });

  it("maps phones to the internal login e-mail", () => {
    expect(toLoginEmail("+372 5850 3977")).toBe("37258503977@phone.invalid");
  });

  it("passes e-mails through (lower-cased)", () => {
    expect(isPhoneIdentifier("Irina@Example.com")).toBe(false);
    expect(toLoginEmail(" Irina@Example.com ")).toBe("irina@example.com");
  });

  it("rejects anything else", () => {
    expect(toLoginEmail("irina")).toBeNull();
    expect(toLoginEmail("")).toBeNull();
  });
});
