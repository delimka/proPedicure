import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { SectionHeading } from "@/components/layout/section-heading";

const steps = ["choose", "confirm", "visit"] as const;
const STEP_DELAY = 0.55;
const ease = [0.22, 1, 0.36, 1] as const;

export function ProcessSection() {
  const { t } = useTranslation();
  const list = useRef<HTMLOListElement>(null);
  const inView = useInView(list, { once: true, amount: 0.35 });
  const still = useReducedMotion() || import.meta.env.SSR;
  const play = still || inView;
  const at = (delay: number, duration = 0.6) =>
    still ? { duration: 0 } : { duration, delay, ease };
  const drawLine = still
    ? { duration: 0 }
    : { duration: STEP_DELAY * (steps.length - 1) * 1.25, delay: 0.1, ease: "linear" as const };

  return (
    <section className="section overflow-hidden border-y bg-card">
      <div className="container">
        <SectionHeading eyebrow={t("process.eyebrow")} title={t("process.title")} />
        <ol
          ref={list}
          className="relative mx-auto mt-14 grid max-w-md gap-10 md:max-w-none md:grid-cols-3 md:gap-6"
        >
          <span
            aria-hidden
            className="absolute bottom-7 left-7 top-7 w-px -translate-x-1/2 border-l border-dashed border-primary/25 md:hidden"
          />
          <motion.span
            aria-hidden
            className="absolute bottom-7 left-7 top-7 w-0.5 origin-top -translate-x-1/2 rounded-full bg-primary md:hidden"
            initial={{ scaleY: still ? 1 : 0 }}
            animate={{ scaleY: play ? 1 : 0 }}
            transition={drawLine}
          />
          <span
            aria-hidden
            className="absolute left-[16.66%] right-[16.66%] top-7 hidden border-t border-dashed border-primary/25 md:block"
          />
          <motion.span
            aria-hidden
            className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-0.5 origin-left -translate-y-1/2 rounded-full bg-primary md:block"
            initial={{ scaleX: still ? 1 : 0 }}
            animate={{ scaleX: play ? 1 : 0 }}
            transition={drawLine}
          />

          {steps.map((step, i) => {
            const delay = i * STEP_DELAY;
            const last = i === steps.length - 1;
            return (
              <li
                key={step}
                className="relative grid grid-cols-[3.5rem_1fr] items-start gap-x-5 text-left md:flex md:flex-col md:items-center md:text-center"
              >
                <motion.span
                  className="relative z-10 grid size-14 place-items-center rounded-full border bg-background font-serif text-2xl font-semibold text-primary shadow-soft"
                  initial={{ scale: still ? 1 : 0.5, opacity: still ? 1 : 0 }}
                  animate={{ scale: play ? 1 : 0.5, opacity: play ? 1 : 0 }}
                  transition={at(delay, 0.5)}
                >
                  {i + 1}
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 grid place-items-center overflow-hidden rounded-full bg-primary text-primary-foreground"
                    initial={{ scale: still ? 1 : 0 }}
                    animate={{ scale: play ? 1 : 0 }}
                    transition={at(delay + 0.25, 0.45)}
                  >
                    {i + 1}
                  </motion.span>
                  {last && !still ? (
                    <motion.span
                      aria-hidden
                      className="absolute inset-0 rounded-full border-2 border-primary"
                      initial={{ scale: 1, opacity: 0 }}
                      animate={play ? { scale: [1, 1.55], opacity: [0.5, 0] } : undefined}
                      transition={{
                        duration: 1.6,
                        delay: delay + 0.8,
                        repeat: Infinity,
                        repeatDelay: 1.2,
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
                    {t(`process.steps.${step}.title`)}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground md:mx-auto">
                    {t(`process.steps.${step}.text`)}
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
