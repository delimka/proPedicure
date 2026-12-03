import type { ServiceCategory, Tables } from "@/lib/database.types";

export type Service = Tables<"services">;

export const CATEGORY_ORDER: ServiceCategory[] = ["medical", "aesthetic", "therapy"];

export function localizedServiceName(
  service: Pick<Service, "name_et" | "name_en" | "name_ru">,
  language: string,
): string {
  const code = language.slice(0, 2);
  if (code === "ru") return service.name_ru;
  if (code === "en") return service.name_en;
  return service.name_et;
}

export function sortServices(services: Service[]): Service[] {
  return [...services].sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
      a.sort_order - b.sort_order ||
      a.id - b.id,
  );
}

export function groupByCategory(
  services: Service[],
): { category: ServiceCategory; services: Service[] }[] {
  const sorted = sortServices(services);
  return CATEGORY_ORDER.map((category) => ({
    category,
    services: sorted.filter((s) => s.category === category),
  })).filter((group) => group.services.length > 0);
}

export function summarize(services: Pick<Service, "price" | "duration_minutes">[]) {
  return services.reduce(
    (acc, s) => ({ price: acc.price + Number(s.price), minutes: acc.minutes + s.duration_minutes }),
    { price: 0, minutes: 0 },
  );
}

const now = "2025-01-01T00:00:00Z";
const preset = (
  id: number,
  category: ServiceCategory,
  sort_order: number,
  name_et: string,
  name_en: string,
  name_ru: string,
  duration_minutes: number,
  price: number,
): Service => ({
  id,
  category,
  sort_order,
  name_et,
  name_en,
  name_ru,
  duration_minutes,
  price,
  is_active: true,
  created_at: now,
  updated_at: now,
});

export const DEFAULT_SERVICES: Service[] = [
  preset(
    1,
    "medical",
    10,
    "Meditsiiniline pediküür",
    "Medical pedicure",
    "Медицинский педикюр",
    60,
    40,
  ),
  preset(
    2,
    "medical",
    20,
    "Diabeetilise jala hooldus",
    "Diabetic foot care",
    "Уход за диабетической стопой",
    60,
    50,
  ),
  preset(
    3,
    "medical",
    30,
    "Sissekasvanud küüne ravi",
    "Ingrown nail treatment",
    "Лечение вросшего ногтя",
    45,
    45,
  ),
  preset(
    4,
    "medical",
    40,
    "Küüneseene hooldus",
    "Fungal nail treatment",
    "Лечение грибка ногтей",
    45,
    40,
  ),
  preset(13, "aesthetic", 5, "Pediküür", "Classic pedicure", "Классический педикюр", 60, 35),
  preset(5, "aesthetic", 10, "Geellakk", "Gel polish", "Покрытие гель-лаком", 45, 25),
  preset(
    6,
    "aesthetic",
    20,
    "Küünte lõikamine ja vormimine",
    "Nail trimming & shaping",
    "Обрезка и придание формы",
    30,
    20,
  ),
  preset(7, "aesthetic", 30, "Laki eemaldamine", "Polish removal", "Снятие покрытия", 15, 10),
  preset(8, "aesthetic", 40, "Prantsuse maniküür", "French finish", "Френч", 20, 10),
  preset(
    9,
    "therapy",
    10,
    "Jalamassaaž (15 min)",
    "Foot massage (15 min)",
    "Массаж стоп (15 мин)",
    15,
    20,
  ),
  preset(10, "therapy", 20, "Parafiinihooldus", "Paraffin treatment", "Парафинотерапия", 30, 30),
  preset(11, "therapy", 30, "Kõva naha eemaldamine", "Callus removal", "Удаление мозолей", 30, 20),
  preset(
    12,
    "therapy",
    40,
    "Niisutav mask",
    "Deep hydration mask",
    "Глубоко увлажняющая маска",
    30,
    35,
  ),
];
