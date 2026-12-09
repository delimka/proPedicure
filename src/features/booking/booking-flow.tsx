import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CallOrMessage } from "@/components/contact/call-or-message";
import { BackendNotice } from "@/components/feedback/backend-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/lib/env";
import { formatDateKey, formatPersonName, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/auth-context";
import { FormField } from "@/features/auth/form-field";
import { useServices } from "@/features/services/api";
import { localizedServiceName, summarize } from "@/features/services/catalog";
import {
  useBookedSlots,
  useClosedDays,
  useCreateBooking,
  useCreateGuestBooking,
  useGuestBookings,
  useMyBookings,
} from "./api";
import { bookingErrorKey } from "./booking-errors";
import { DatePicker } from "./date-picker";
import { MyBookings } from "./my-bookings";
import {
  countUpcoming,
  firstSelectableDay,
  MAX_UPCOMING_BOOKINGS,
  normalizeTime,
  slotStatuses,
} from "./schedule";
import { normalizeEstonianPhone } from "./estonian-phone";
import { ServicePicker } from "./service-picker";
import { TimeSlotPicker } from "./time-slot-picker";
import { scrollPageTo } from "@/components/motion/page-scroll";

const DRAFT_KEY = "booking-draft";

const detailsSchema = z.object({
  name: z.string().trim().min(2, "auth.errors.nameTooShort").max(120),
  phone: z
    .string()
    .trim()
    .refine((value) => normalizeEstonianPhone(value) !== null, "booking.errors.estonianPhone"),
  email: z
    .string()
    .trim()
    .min(1, "auth.errors.required")
    .email("auth.errors.invalidEmail")
    .max(254),
  comment: z.string().trim().max(1000),
  website: z.string().max(0).optional(),
});
type Details = z.infer<typeof detailsSchema>;

interface Draft {
  serviceIds: number[];
  date: string;
  time: string;
}

function readDraft(): Draft {
  const fallback: Draft = { serviceIds: [], date: firstSelectableDay(), time: "" };
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return fallback;
    const draft = JSON.parse(raw) as Draft;
    return draft.date >= fallback.date ? draft : { ...draft, date: fallback.date, time: "" };
  } catch {
    return fallback;
  }
}

export function BookingFlow() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [confirmed, setConfirmed] = useState<{ date: string; time: string } | null>(null);

  const services = useServices();
  const own = useMyBookings();
  const guest = useGuestBookings(!user);
  const mine = user ? own : guest;
  const slots = useBookedSlots(draft.date);
  const closedDays = useClosedDays();
  const closed = closedDays.data;
  const openedAt = useRef(Date.now());

  useEffect(() => {
    if (closed?.has(draft.date))
      setDraft((d) => ({ ...d, date: firstSelectableDay(new Date(), closed), time: "" }));
  }, [closed, draft.date]);
  const createOwn = useCreateBooking();
  const createGuest = useCreateGuestBooking();
  const pending = createOwn.isPending || createGuest.isPending;

  useEffect(() => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)), [draft]);

  const mineOnDay = useMemo(
    () =>
      new Set(
        (mine.data ?? []).filter((b) => b.date === draft.date).map((b) => normalizeTime(b.time)),
      ),
    [mine.data, draft.date],
  );
  const slotList = slotStatuses(draft.date, slots.data ?? new Set(), mineOnDay);
  const selectedTime =
    slotList.find((s) => s.time === draft.time)?.status === "free" ? draft.time : "";

  const selectedServices = (services.data ?? []).filter((s) => draft.serviceIds.includes(s.id));
  const total = summarize(selectedServices);
  const upcomingCount = countUpcoming(mine.data ?? []);
  const limitReached = upcomingCount >= MAX_UPCOMING_BOOKINGS;

  const meta = (user?.user_metadata ?? {}) as { full_name?: string; phone?: string };
  const form = useForm<Details>({
    resolver: zodResolver(detailsSchema),
    values: {
      name: meta.full_name ?? "",
      email: user?.email && !user.email.endsWith("@phone.invalid") ? user.email : "",
      phone: meta.phone ?? "",
      comment: "",
      website: "",
    },
    resetOptions: { keepDirtyValues: true },
  });

  const missing: string[] = [];
  if (selectedServices.length === 0) missing.push(t("booking.missing.service"));
  if (!selectedTime) missing.push(t("booking.missing.time"));

  const submit = form.handleSubmit((details) => {
    if (missing.length || limitReached) return;
    // bots fill the form instantly, people take a few seconds
    if (Date.now() - openedAt.current < 3000) {
      toast.error(t("booking.errors.tooFast"));
      return;
    }
    const callbacks = {
      onSuccess: () => {
        setConfirmed({ date: draft.date, time: selectedTime });
        setDraft((d) => ({ ...d, time: "", serviceIds: [] }));
        form.setValue("comment", "");
        toast.success(t("booking.success"));
        scrollPageTo(0);
      },
      onError: (error: unknown) => {
        toast.error(t(bookingErrorKey(error)));
        void slots.refetch();
      },
    };
    if (user) {
      createOwn.mutate(
        {
          date: draft.date,
          time: selectedTime,
          service_ids: draft.serviceIds,
          name: formatPersonName(details.name),
          email: details.email,
          phone: normalizeEstonianPhone(details.phone) ?? details.phone,
          comment: details.comment,
        },
        callbacks,
      );
    } else {
      createGuest.mutate(
        {
          p_date: draft.date,
          p_time: selectedTime,
          p_service_ids: draft.serviceIds,
          p_name: formatPersonName(details.name),
          p_email: details.email,
          p_phone: normalizeEstonianPhone(details.phone) ?? details.phone,
          p_comment: details.comment,
        },
        callbacks,
      );
    }
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-6">
        {!env.isBackendConfigured ? <BackendNotice /> : null}

        <CallOrMessage className="rounded-2xl border bg-card px-5 py-4 shadow-soft" />

        {confirmed ? (
          <div
            role="status"
            className="flex items-start gap-4 rounded-[1.75rem] border border-success/30 bg-success/10 p-6"
          >
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" />
            <div className="space-y-1">
              <p className="font-serif text-2xl font-semibold">{t("booking.confirmedTitle")}</p>
              <p className="text-sm text-muted-foreground">
                {t("booking.confirmedText", {
                  date: formatDateKey(confirmed.date, i18n.language),
                  time: confirmed.time,
                })}
              </p>
            </div>
          </div>
        ) : null}

        <Step number={1} title={t("booking.steps.services")}>
          <ServicePicker
            services={services.data}
            loading={services.isLoading}
            value={draft.serviceIds}
            onChange={(serviceIds) => setDraft((d) => ({ ...d, serviceIds }))}
          />
        </Step>

        <Step number={2} title={t("booking.steps.datetime")}>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <DatePicker
              value={draft.date}
              closed={closed}
              onChange={(date) => setDraft((d) => ({ ...d, date, time: "" }))}
            />
            <div>
              <p className="mb-4 font-serif text-2xl font-semibold first-letter:uppercase">
                {formatDateKey(draft.date, i18n.language, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
              <TimeSlotPicker
                slots={slotList}
                value={selectedTime}
                loading={slots.isLoading}
                onChange={(time) => setDraft((d) => ({ ...d, time }))}
              />
            </div>
          </div>
        </Step>

        <Step number={3} title={t("booking.steps.details")}>
          <form
            id="booking-details"
            onSubmit={submit}
            className="grid gap-4 sm:grid-cols-2"
            noValidate
          >
            <FormField
              id="b-name"
              label={t("auth.fullName")}
              error={form.formState.errors.name?.message}
            >
              <Input id="b-name" autoComplete="name" {...form.register("name")} />
            </FormField>
            <FormField
              id="b-phone"
              label={t("auth.phone")}
              error={form.formState.errors.phone?.message}
            >
              <Input
                id="b-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+372 5xxx xxxx"
                {...form.register("phone")}
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField
                id="b-email"
                label={t("auth.email")}
                hint={t("booking.emailHint")}
                error={form.formState.errors.email?.message}
              >
                <Input id="b-email" type="email" autoComplete="email" {...form.register("email")} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField
                id="b-comment"
                label={t("booking.comment")}
                hint={t("booking.commentHint")}
              >
                <Textarea id="b-comment" rows={3} {...form.register("comment")} />
              </FormField>
            </div>
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <label htmlFor="b-website">Website</label>
              <input
                id="b-website"
                tabIndex={-1}
                autoComplete="off"
                {...form.register("website")}
              />
            </div>
            {!user ? (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                {t("booking.guestNote")}{" "}
                <Link
                  to="/login?next=/booking"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {t("booking.haveAccount")}
                </Link>
              </p>
            ) : null}
          </form>
        </Step>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24">
        <section
          aria-labelledby="summary"
          className="rounded-[1.75rem] bg-primary p-6 text-primary-foreground shadow-lift"
        >
          <h2 id="summary" className="flex items-center gap-2 text-2xl font-semibold">
            <CalendarCheck className="size-5 opacity-80" /> {t("booking.summary")}
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="opacity-70">{t("booking.date")}</dt>
              <dd className="text-right font-medium first-letter:uppercase">
                {formatDateKey(draft.date, i18n.language)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="opacity-70">{t("booking.time")}</dt>
              <dd className="font-medium">{selectedTime || "—"}</dd>
            </div>
          </dl>

          <ul className="mt-5 space-y-2 border-t border-primary-foreground/15 pt-5 text-sm">
            {selectedServices.length === 0 ? (
              <li className="opacity-70">{t("booking.noServices")}</li>
            ) : (
              selectedServices.map((s) => (
                <li key={s.id} className="flex justify-between gap-4">
                  <span>{localizedServiceName(s, i18n.language)}</span>
                  <span className="lining-nums tabular-nums">
                    {formatPrice(s.price, i18n.language)}
                  </span>
                </li>
              ))
            )}
          </ul>

          <div className="mt-5 flex items-end justify-between border-t border-primary-foreground/15 pt-5">
            <div>
              <p className="text-xs uppercase tracking-wider opacity-70">{t("booking.total")}</p>
              {total.minutes ? (
                <p className="text-xs opacity-70">
                  ≈ {total.minutes} {t("common.minutes")}
                </p>
              ) : null}
            </div>
            <p className="font-serif text-4xl font-semibold lining-nums tabular-nums">
              {formatPrice(total.price, i18n.language)}
            </p>
          </div>

          <Button
            type="submit"
            form="booking-details"
            size="lg"
            variant="secondary"
            className="mt-6 w-full"
            disabled={pending || missing.length > 0 || limitReached || !env.isBackendConfigured}
          >
            {pending ? <Loader2 className="animate-spin" /> : null}
            {t("booking.submit")}
          </Button>
          <p
            className={cn(
              "mt-3 text-center text-xs opacity-75",
              limitReached && "font-semibold opacity-100",
            )}
          >
            {limitReached
              ? t("booking.limitReached", { max: MAX_UPCOMING_BOOKINGS })
              : missing.length
                ? t("booking.stillNeeded", { items: missing.join(", ") })
                : t("booking.afterSubmit")}
          </p>
        </section>

        {user || (guest.data?.length ?? 0) > 0 ? (
          <MyBookings
            bookings={mine.data}
            loading={mine.isLoading}
            services={services.data ?? []}
          />
        ) : null}
      </aside>
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section
      className="rounded-[1.75rem] border bg-card p-5 shadow-soft sm:p-7"
      aria-labelledby={`step-${number}`}
    >
      <h2
        id={`step-${number}`}
        className="mb-6 flex items-center gap-3 text-2xl font-semibold sm:text-3xl"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-sans text-sm font-bold text-primary">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
