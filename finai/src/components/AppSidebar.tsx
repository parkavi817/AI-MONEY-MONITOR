import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Flame,
  Calculator,
  HeartPulse,
  CalendarHeart,
  PieChart,
  Users,
  LogOut,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/fire-planner", label: "FIRE Planner", icon: Flame },
  { to: "/tax-wizard", label: "Tax Wizard", icon: Calculator },
  { to: "/health-score", label: "Health Score", icon: HeartPulse },
  { to: "/life-event", label: "Life Events", icon: CalendarHeart },
  { to: "/portfolio-xray", label: "Portfolio X-Ray", icon: PieChart },
  { to: "/couple-planner", label: "Couple's Planner", icon: Users },
];

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      {/* Mobile header bar */}
      {isMobile && (
        <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-lg">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-base text-foreground">AI Money Mentor</span>
          </div>
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-foreground transition-colors hover:bg-muted"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
      )}

      {/* Overlay */}
      {isMobile && open && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-out ${
          isMobile
            ? open
              ? "translate-x-0"
              : "-translate-x-full"
            : "translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-6 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sidebar-primary shadow-lg shadow-sidebar-primary/20">
            <TrendingUp className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <span className="font-serif text-lg text-sidebar-foreground">AI Money Mentor</span>
          {isMobile && (
            <button
              onClick={() => setOpen(false)}
              className="ml-auto rounded-lg p-1.5 text-sidebar-foreground/50 hover:text-sidebar-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          {links.map((l) => {
            const active = location.pathname === l.to;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
              >
                <l.icon className={`h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110 ${active ? "text-sidebar-primary" : ""}`} />
                {l.label}
              </NavLink>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-sidebar-border px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary/20 text-xs font-bold text-sidebar-primary">
                {(user?.name || "G")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  {user?.name || "Guest"}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/40">
                  {user?.email || ""}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                window.location.href = "/login";
              }}
              title="Sign out"
              className="rounded-lg p-2 text-sidebar-foreground/40 transition-colors hover:bg-destructive/20 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
