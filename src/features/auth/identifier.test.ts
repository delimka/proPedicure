import { describe, expect, it } from "vitest";
import {
  isPhoneIdentifier,
  isPhoneLoginEmail,
  phoneDigits,
  toLoginEmail,
  displayIdentifier,
} from "./identifier";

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

describe("displayIdentifier", () => {
  it("shows phone logins as a phone number", () => {
    expect(displayIdentifier("37258503977@phone.invalid")).toBe("+372 5850 3977");
    expect(displayIdentifier("3725123456@phone.invalid")).toBe("+372 512 3456");
    expect(displayIdentifier("37258503977@PHONE.INVALID")).toBe("+372 5850 3977");
    expect(displayIdentifier("358401234567@phone.invalid")).toBe("+358401234567");
  });

  it("keeps real e-mails and handles missing identifiers", () => {
    expect(displayIdentifier("mari@example.ee")).toBe("mari@example.ee");
    expect(displayIdentifier(undefined)).toBe("");
    expect(displayIdentifier(null)).toBe("");
    expect(displayIdentifier("")).toBe("");
  });

  it("does not expose malformed internal addresses", () => {
    expect(displayIdentifier("name@phone.invalid")).toBe("");
    expect(displayIdentifier("372@phone.invalid")).toBe("+372");
  });

  it("recognises only the internal phone domain", () => {
    expect(isPhoneLoginEmail("37258503977@PHONE.INVALID")).toBe(true);
    expect(isPhoneLoginEmail("mari@phone.invalid.example.ee")).toBe(false);
    expect(isPhoneLoginEmail(undefined)).toBe(false);
  });
});
