import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { CalendarCheck, Footprints, ListChecks } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";

const steps = [
  { key: "choose", icon: ListChecks },
  { key: "confirm", icon: CalendarCheck },
  { key: "visit", icon: Footprints },
] as const;
const STEP_DELAY = 0.65;
const ease = [0.22, 1, 0.36, 1] as const;

export function ProcessSection() {
  const { t } = useTranslation();
  const list = useRef<HTMLOListElement>(null);
  const inView = useInView(list, { once: true, amount: 0.35 });
  const still = useReducedMotion() || import.meta.env.SSR;
  const play = still || inView;
  const at = (delay: number, duration = 0.6) =>
    still ? { duration: 0 } : { duration, delay, ease };

  return (
    <section className="section overflow-hidden border-y bg-card">
      <div className="container">
        <SectionHeading eyebrow={t("process.eyebrow")} title={t("process.title")} />
        <ol
          ref={list}
          role="list"
          className="relative mx-auto mt-14 grid max-w-md gap-10 md:max-w-none md:grid-cols-3 md:gap-6"
        >
          {steps.map(({ key, icon: Icon }, i) => {
            const delay = i * STEP_DELAY;
            const last = i === steps.length - 1;
            return (
              <li
                key={key}
                className="relative grid grid-cols-[3.5rem_1fr] items-start gap-x-5 text-left md:flex md:flex-col md:items-center md:text-center"
              >
                {!last ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 left-7 top-14 w-px md:bottom-auto md:left-[calc(50%+1.75rem)] md:top-7 md:h-px md:w-[calc(100%-2rem)]"
                  >
                    <span className="absolute inset-0 border-l border-dashed border-primary/25 md:border-l-0 md:border-t" />
                    <motion.span
                      className="absolute inset-0 origin-top bg-primary/60 md:hidden"
                      initial={{ scaleY: still ? 1 : 0 }}
                      animate={{ scaleY: play ? 1 : 0 }}
                      transition={at(delay + 0.4, 0.7)}
                    />
                    <motion.span
                      className="absolute inset-0 hidden origin-left bg-primary/60 md:block"
                      initial={{ scaleX: still ? 1 : 0 }}
                      animate={{ scaleX: play ? 1 : 0 }}
                      transition={at(delay + 0.4, 0.7)}
                    />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card p-1.5">
                      <motion.span
                        className="block text-primary"
                        initial={still ? false : { opacity: 0, y: -4 }}
                        animate={
                          play ? { opacity: still ? 0.45 : [0, 0.8, 0.45], y: 0 } : { opacity: 0 }
                        }
                        transition={at(delay + 0.65, 0.65)}
                      >
                        <Footprints className="size-5 rotate-180 md:rotate-90" strokeWidth={1.5} />
                      </motion.span>
                    </span>
                  </div>
                ) : null}
                <motion.span
                  aria-hidden="true"
                  className="relative z-10 grid size-14 place-items-center rounded-full border bg-background text-primary shadow-soft"
                  initial={{ scale: still ? 1 : 0.85, opacity: still ? 1 : 0 }}
                  animate={{ scale: play ? 1 : 0.85, opacity: play ? 1 : 0 }}
                  transition={at(delay, 0.5)}
                >
                  <Icon className="size-6" strokeWidth={1.7} />
                  <motion.span
                    className="absolute inset-0 grid place-items-center overflow-hidden rounded-full bg-primary text-primary-foreground"
                    initial={{ scale: still ? 1 : 0 }}
                    animate={{ scale: play ? 1 : 0 }}
                    transition={at(delay + 0.15, 0.45)}
                  >
                    <Icon className="size-6" strokeWidth={1.7} />
                  </motion.span>
                  {last && !still ? (
                    <motion.span
                      className="absolute inset-0 rounded-full border border-primary"
                      initial={{ scale: 1, opacity: 0 }}
                      animate={play ? { scale: [1, 1.35], opacity: [0.4, 0] } : undefined}
                      transition={{
                        duration: 0.55,
                        delay: delay + 0.6,
                        ease: "easeOut",
                      }}
                    />
                  ) : null}
                </motion.span>
                <motion.div
                  className="pt-2 md:pt-0"
                  initial={{ opacity: still ? 1 : 0, y: still ? 0 : 14 }}
                  animate={{ opacity: play ? 1 : 0, y: play ? 0 : 14 }}
                  transition={at(delay + 0.2)}
                >
                  <h3 className="text-2xl font-semibold md:mt-5">
                    <span className="sr-only">{i + 1}. </span>
                    {t(`process.steps.${key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground md:mx-auto">
                    {t(`process.steps.${key}.text`)}
                  </p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
