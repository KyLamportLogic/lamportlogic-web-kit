import * as React from "react";
import { cn } from "../lib/utils";

export interface NavItem {
  href: string;
  label: React.ReactNode;
}

/**
 * Whether a nav item is the active one for the current path. Root ("/") only
 * matches exactly; other items match on exact path or as a path prefix.
 * Exported as a pure function so it can be unit-tested without a DOM.
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Token-driven class for a nav link based on active state. */
export function navLinkClassName(active: boolean): string {
  return active
    ? "text-foreground text-sm font-medium"
    : "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors";
}

export interface NavBarProps extends React.HTMLAttributes<HTMLElement> {
  items: readonly NavItem[];
  /** Current path used to compute the active item. */
  pathname: string;
  /**
   * Renders a single link. Kept as a render prop so the shell stays
   * framework-agnostic (e.g. Next.js <Link> is supplied by the app).
   */
  renderLink: (item: NavItem, active: boolean, className: string) => React.ReactNode;
  /** Optional trailing slot (e.g. a sign-out button) pinned to the right. */
  action?: React.ReactNode;
  "aria-label"?: string;
}

export const NavBar = React.forwardRef<HTMLElement, NavBarProps>(
  ({ className, items, pathname, renderLink, action, children, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(
        "mb-6 flex flex-wrap items-center gap-4 border-b border-border pb-4",
        className
      )}
      {...props}
    >
      {items.map((item) => {
        const active = isNavItemActive(item.href, pathname);
        return (
          <React.Fragment key={item.href}>
            {renderLink(item, active, navLinkClassName(active))}
          </React.Fragment>
        );
      })}
      {action ? <div className="ml-auto flex flex-wrap items-center gap-4">{action}</div> : null}
      {children}
    </nav>
  )
);
NavBar.displayName = "NavBar";
