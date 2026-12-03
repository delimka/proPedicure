export const siteConfig = {
  name: "Keila Terved Jalad",
  url: (import.meta.env.VITE_SITE_URL ?? "").replace(/\/$/, ""),
  tagline: "Pedicure & chiropody",
  location: "Keila, Estonia",
  phone: { display: "+372 5850 3977", href: "tel:+37258503977" },
  whatsapp: "https://wa.me/37258503977",
  email: "irina@info.com",
  facebook: "https://www.facebook.com/keila.terved.jalad/",
  author: { name: "@delimka", url: "https://github.com/delimka" },
} as const;

export const homeSections = [
  { id: "about", labelKey: "nav.about" },
  { id: "services", labelKey: "nav.services" },
  { id: "prices", labelKey: "nav.prices" },
  { id: "contact", labelKey: "nav.contact" },
] as const;

export const adminLinks = [
  { to: "/admin/bookings", labelKey: "admin.nav.bookings" },
  { to: "/admin/services", labelKey: "admin.nav.services" },
  { to: "/admin/gallery", labelKey: "admin.nav.gallery" },
  { to: "/admin/users", labelKey: "admin.nav.users" },
] as const;
