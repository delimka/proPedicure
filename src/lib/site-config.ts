export const siteConfig = {
  name: "Keila Terved Jalad",
  url: (import.meta.env.VITE_SITE_URL ?? "").replace(/\/$/, ""),
  tagline: "Pedicure & chiropody",
  address: {
    venue: "Keila Ilukeskus",
    street: "Keskväljak 10",
    postalCode: "76607",
    city: "Keila",
  },
  maps: {
    link: "https://www.google.com/maps/search/?api=1&query=Keila+Ilukeskus+Keskv%C3%A4ljak+10+Keila",
    embed:
      "https://www.google.com/maps?q=Keila+Ilukeskus,+Keskv%C3%A4ljak+10,+76607+Keila&output=embed",
  },
  phone: { display: "+372 5850 3977", href: "tel:+37258503977" },
  whatsapp: "https://wa.me/37258503977",
  sms: "sms:+37258503977",
  onlineBooking: false,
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
  { to: "/admin/closed-days", labelKey: "admin.nav.daysOff" },
  { to: "/admin/services", labelKey: "admin.nav.services" },
  { to: "/admin/gallery", labelKey: "admin.nav.gallery" },
  { to: "/admin/users", labelKey: "admin.nav.users" },
] as const;
