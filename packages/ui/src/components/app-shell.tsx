import * as React from "react";
import { cn } from "../lib/utils";

/**
 * AppShell — the canonical page container for BuildLogic apps.
 *
 * Applies the shared token-driven surface and centered max-width layout so
 * every app renders the same outer structure instead of re-typing the same
 * utility string on each page.
 */
export type AppShellProps = React.HTMLAttributes<HTMLElement>;

export const AppShell = React.forwardRef<HTMLElement, AppShellProps>(
  ({ className, children, ...props }, ref) => (
    <main
      ref={ref}
      className={cn(
        "bg-background text-foreground mx-auto max-w-5xl px-4 py-8",
        className
      )}
      {...props}
    >
      {children}
    </main>
  )
);
AppShell.displayName = "AppShell";
