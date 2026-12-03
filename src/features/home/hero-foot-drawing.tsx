import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const toes = [
  { cx: 35, cy: 11, rx: 6.5, ry: 8.5, angle: -14 },
  { cx: 22, cy: 11, rx: 4, ry: 5, angle: -18 },
  { cx: 12.5, cy: 17, rx: 3.5, ry: 4.5, angle: -28 },
  { cx: 7, cy: 25.5, rx: 3, ry: 4, angle: -32 },
  { cx: 6, cy: 34.5, rx: 2.5, ry: 3.5, angle: -36 },
];

export function HeroFootDrawing({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const still = import.meta.env.SSR || reduce;
  const draw = (delay: number, duration: number) => ({
    pathLength: 1,
    strokeDasharray: 1,
    initial: still ? (false as const) : { strokeDashoffset: 1, opacity: 0 },
    animate: { strokeDashoffset: 0, opacity: 1 },
    transition: { duration: still ? 0 : duration, delay: still ? 0 : delay, ease },
  });

  return (
    <svg
      viewBox="0 0 56 72"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <motion.path
        {...draw(0.12, 1.05)}
        d="M14 35C18 31 21 25 28 24C35 23 43 23 44 30C45 37 38 42 37 50C36 54 39 58 36 63C32 71 20 69 17 61C14 54 14 47 11 43C8 39 10 37 14 35Z"
      />
      {toes.map(({ cx, cy, rx, ry, angle }, index) => (
        <motion.ellipse
          key={cx}
          {...draw(0.8 + index * 0.12, 0.48)}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          transform={`rotate(${angle} ${cx} ${cy})`}
        />
      ))}
      <motion.path
        {...draw(1.48, 0.55)}
        d="M32 33C27 37 25 42 28 47"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <motion.path {...draw(1.65, 0.4)} d="M47 48L50 46M48 54H52" strokeWidth="1.2" />
    </svg>
  );
}
