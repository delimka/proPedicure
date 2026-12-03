export const SERVICES_HUB_PATH = "/teenused";

// prices are matched by the Estonian service name from the price list
export const SERVICE_PAGES = [
  {
    key: "classic",
    slug: "pedikuur",
    prices: ["Pediküür", "Geellakk", "Küünte lõikamine ja vormimine"],
  },
  { key: "medical", slug: "meditsiiniline-pedikuur", prices: ["Meditsiiniline pediküür"] },
  { key: "diabetic", slug: "diabeetiline-jalg", prices: ["Diabeetilise jala hooldus"] },
  { key: "ingrown", slug: "sissekasvanud-kuus", prices: ["Sissekasvanud küüne ravi"] },
  { key: "fungal", slug: "kuuneseen", prices: ["Küüneseene hooldus"] },
  {
    key: "callus",
    slug: "konnasilmad-ja-kallused",
    prices: ["Kõva naha eemaldamine", "Parafiinihooldus", "Niisutav mask"],
  },
] as const;

export type ServicePage = (typeof SERVICE_PAGES)[number];
export type ServicePageKey = ServicePage["key"];

export const servicePath = (page: Pick<ServicePage, "slug">) => `${SERVICES_HUB_PATH}/${page.slug}`;

export const findServicePage = (slug: string | undefined) =>
  SERVICE_PAGES.find((page) => page.slug === slug);

export const PUBLIC_PATHS = [
  "/",
  SERVICES_HUB_PATH,
  ...SERVICE_PAGES.map(servicePath),
  "/booking",
  "/gallery",
];
