import { describe, expect, it } from "vitest";
import { localizePath, splitLanguage, switchLanguage } from "./paths";

describe("splitLanguage", () => {
  it("treats unprefixed paths as Estonian", () => {
    expect(splitLanguage("/booking")).toEqual({ lang: "et", path: "/booking", prefixed: false });
  });

  it("reads the language prefix", () => {
    expect(splitLanguage("/ru")).toEqual({ lang: "ru", path: "/", prefixed: true });
    expect(splitLanguage("/en/teenused/pedikuur")).toMatchObject({
      lang: "en",
      path: "/teenused/pedikuur",
    });
  });

  it("ignores segments that only look like a language", () => {
    expect(splitLanguage("/rus").lang).toBe("et");
    expect(splitLanguage("/et/booking").prefixed).toBe(false);
  });
});

describe("localizePath", () => {
  it("adds the prefix for non-default languages", () => {
    expect(localizePath("/", "ru")).toBe("/ru");
    expect(localizePath("/booking", "en")).toBe("/en/booking");
    expect(localizePath("/#prices", "ru")).toBe("/ru#prices");
    expect(localizePath("/?x=1", "ru")).toBe("/ru?x=1");
  });

  it("keeps Estonian paths and already prefixed paths as they are", () => {
    expect(localizePath("/booking", "et")).toBe("/booking");
    expect(localizePath("/ru/booking", "en")).toBe("/ru/booking");
  });

  it("switches between languages", () => {
    expect(switchLanguage("/ru/gallery", "et")).toBe("/gallery");
    expect(switchLanguage("/teenused", "en")).toBe("/en/teenused");
  });
});
