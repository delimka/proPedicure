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
  return <RouterLink ref={ref} to={typeof to === "string" ? localize(to) : to} {...props} />;
});

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, ...props },
  ref,
) {
  const localize = useLocalePath();
  return <RouterNavLink ref={ref} to={typeof to === "string" ? localize(to) : to} {...props} />;
});
