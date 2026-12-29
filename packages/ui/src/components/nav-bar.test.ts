import { isNavItemActive, navLinkClassName } from "./nav-bar";

describe("isNavItemActive", () => {
  it("matches root only on exact '/'", () => {
    expect(isNavItemActive("/", "/")).toBe(true);
    expect(isNavItemActive("/", "/life")).toBe(false);
  });

  it("matches non-root on exact path", () => {
    expect(isNavItemActive("/life", "/life")).toBe(true);
  });

  it("matches non-root as a path prefix", () => {
    expect(isNavItemActive("/life", "/life/details")).toBe(true);
  });

  it("does not match unrelated paths or partial segment collisions", () => {
    expect(isNavItemActive("/life", "/leads")).toBe(false);
    expect(isNavItemActive("/life", "/lifestyle")).toBe(false);
  });
});

describe("navLinkClassName", () => {
  it("uses foreground token for the active link", () => {
    const cls = navLinkClassName(true);
    expect(cls).toContain("text-foreground");
    expect(cls).toContain("font-medium");
    expect(cls).not.toContain("text-muted-foreground");
  });

  it("uses muted token with hover transition for inactive links", () => {
    const cls = navLinkClassName(false);
    expect(cls).toContain("text-muted-foreground");
    expect(cls).toContain("hover:text-foreground");
    expect(cls).toContain("transition-colors");
  });
});
