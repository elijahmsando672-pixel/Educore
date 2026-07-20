import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCog,
  BookOpen,
  School as SchoolIcon,
  Settings,
  LogOut,
  ChevronDown,
  Calendar,
  Building2,
  ClipboardCheck,
  Receipt,
  CreditCard,
  Wallet,
  Bell,
  Megaphone,
  Mail,
  Library,
  Bus,
  Home,
  BarChart3,
} from "lucide-react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard };
type NavSection = { title: string; items: NavItem[] };

const navSections: NavSection[] = [
  {
    title: "",
    items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Academic Management",
    items: [
      { to: "/students", label: "Students", icon: Users },
      { to: "/staff", label: "Staff", icon: UserCog },
      { to: "/classes", label: "Classes", icon: SchoolIcon },
      { to: "/subjects", label: "Subjects", icon: BookOpen },
      { to: "/departments", label: "Departments", icon: Building2 },
      { to: "/terms", label: "Terms", icon: Calendar },
      { to: "/exams", label: "Exams", icon: ClipboardCheck },
      { to: "/attendance", label: "Attendance", icon: Receipt },
    ],
  },
  {
    title: "Finance",
    items: [
      { to: "/fees", label: "Fees", icon: CreditCard },
      { to: "/payments", label: "Payments", icon: Wallet },
      { to: "/expenses", label: "Expenses", icon: Receipt },
    ],
  },
  {
    title: "Facilities & Services",
    items: [
      { to: "/library", label: "Library", icon: Library },
      { to: "/transport", label: "Transport", icon: Bus },
      { to: "/hostel", label: "Hostel", icon: Home },
    ],
  },
  {
    title: "Communication",
    items: [
      { to: "/announcements", label: "Announcements", icon: Megaphone },
      { to: "/messages", label: "Messages", icon: Mail },
      { to: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    title: "Analytics",
    items: [{ to: "/reports", label: "Reports", icon: BarChart3 }],
  },
  {
    title: "Administration",
    items: [{ to: "/settings", label: "Settings", icon: Settings }],
  },
];

export function AppShell({ children, title, description, actions }: {
  children: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { school, schools, setSchool, isLoading } = useCurrentSchool();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg gradient-brand">
            <GraduationCap className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-bold tracking-tight">EduCore</span>
        </div>
        <div className="border-b border-sidebar-border px-4 py-4">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center justify-between rounded-lg bg-sidebar-accent px-3 py-2 text-left text-sm transition hover:bg-sidebar-accent/80">
              <div className="min-w-0">
                <p className="truncate text-xs uppercase tracking-wider text-sidebar-foreground/60">School</p>
                <p className="truncate font-semibold">
                  {isLoading ? "Loading…" : school?.name ?? "No school"}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Your schools</DropdownMenuLabel>
              {schools.map((s) => (
                <DropdownMenuItem key={s.id} onClick={() => setSchool(s.id)}>
                  {s.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/onboarding" })}>
                + New school
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navSections.map((section, si) => (
            <div key={si} className={si > 0 ? "mt-4" : ""}>
              {section.title && (
                <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = path === item.to || path.startsWith(item.to + "/");
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition " +
                        (active
                          ? "bg-sidebar-accent text-sidebar-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground")
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/85 px-6 backdrop-blur">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight">{title}</h1>
            {description ? (
              <p className="truncate text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {actions}
          </div>
        </header>
        <main className="px-6 py-8">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-64" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
