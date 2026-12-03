import { describe, expect, it } from "vitest";
import { DEFAULT_SERVICES, groupByCategory, localizedServiceName, summarize } from "./catalog";

describe("services catalog", () => {
  it("groups services in category order", () => {
    const shuffled = [...DEFAULT_SERVICES].reverse();
    const groups = groupByCategory(shuffled);
    expect(groups.map((g) => g.category)).toEqual(["medical", "aesthetic", "therapy"]);
    expect(groups[0].services[0].name_en).toBe("Medical pedicure");
  });

  it("drops empty categories", () => {
    const groups = groupByCategory(DEFAULT_SERVICES.filter((s) => s.category === "therapy"));
    expect(groups).toHaveLength(1);
  });

  it("localizes names with Estonian fallback", () => {
    const s = DEFAULT_SERVICES[0];
    expect(localizedServiceName(s, "ru")).toBe("Медицинский педикюр");
    expect(localizedServiceName(s, "en-GB")).toBe("Medical pedicure");
    expect(localizedServiceName(s, "de")).toBe("Meditsiiniline pediküür");
  });

  it("sums price and duration (numeric strings from Postgres included)", () => {
    const total = summarize([
      { price: 40, duration_minutes: 60 },
      { price: "12.50" as unknown as number, duration_minutes: 15 },
    ]);
    expect(total).toEqual({ price: 52.5, minutes: 75 });
  });
});
