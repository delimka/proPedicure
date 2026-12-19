import { forwardRef } from "react";
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  type LinkProps,
  type NavLinkProps,
} from "react-router-dom";
import { useLocalePath } from "@/hooks/use-locale-path";

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...props }, ref) {
  const localize = useLocalePath();
  const href = typeof to === "string" ? localize(to) : to;
  // keep the current position while HashScroller waits for the destination
  const sectionLink = typeof to === "string" && to.startsWith("/#");
  return <RouterLink ref={ref} to={href} preventScrollReset={sectionLink} {...props} />;
});

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, ...props },
  ref,
) {
  const localize = useLocalePath();
  return <RouterNavLink ref={ref} to={typeof to === "string" ? localize(to) : to} {...props} />;
});
