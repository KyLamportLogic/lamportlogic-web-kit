import * as React from "react";
import { cn } from "../lib/utils";

/**
 * PageHeader — shared title/description block for BuildLogic app surfaces.
 *
 * Keeps heading typography and spacing consistent across apps. Pass an
 * optional description and any trailing children (actions, badges).
 */
export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Heading level for the title. Defaults to h1. */
  as?: "h1" | "h2";
}

export const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  ({ className, title, description, as = "h1", children, ...props }, ref) => {
    const Heading = as;
    return (
      <div ref={ref} className={cn("mb-6", className)} {...props}>
        <Heading className="text-2xl font-semibold text-foreground">{title}</Heading>
        {description ? (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        ) : null}
        {children}
      </div>
    );
  }
);
PageHeader.displayName = "PageHeader";
