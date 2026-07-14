import { createFileRoute, Link } from "@tanstack/react-router";
import {
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck,
  Wallet,
  MessageSquare,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  Check,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const modules = [
  { icon: Users, title: "Students & Parents", desc: "Admissions, profiles, promotions, transfers and alumni." },
  { icon: GraduationCap, title: "Staff & Teachers", desc: "HR records, roles, payroll and leave management." },
  { icon: BookOpen, title: "Academics", desc: "Classes, subjects, timetables and curriculum planning." },
  { icon: CalendarCheck, title: "Attendance", desc: "Daily, biometric and QR-based attendance with SMS alerts." },
  { icon: BarChart3, title: "Exams & Reports", desc: "Marks entry, grading, GPA, ranking and transcripts." },
  { icon: Wallet, title: "Finance & Fees", desc: "Fee structures, M-Pesa, invoicing, receipts and budgeting." },
  { icon: MessageSquare, title: "Communication", desc: "SMS, email, push and parent messaging in one hub." },
  { icon: ShieldCheck, title: "Security & Compliance", desc: "RBAC, MFA, encryption and full audit trails." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg gradient-brand shadow-soft">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </span>
            <span className="text-lg font-bold tracking-tight">EduCore</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#modules" className="text-sm text-muted-foreground hover:text-foreground">Modules</a>
            <a href="#why" className="text-sm text-muted-foreground hover:text-foreground">Why EduCore</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/auth"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90"
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-[0.08]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 md:pt-28 md:pb-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Cloud-based · Multi-school · Enterprise-grade
            </span>
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight md:text-6xl">
              Run your entire school on one{" "}
              <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                modern platform
              </span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl">
              EduCore digitizes admissions, academics, finance and communication for primary, secondary,
              TVET and higher-education institutions worldwide.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90"
              >
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#modules"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-soft transition hover:bg-secondary"
              >
                Explore modules
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> 99.9% uptime</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> Role-based access</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> M-Pesa & bank ready</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> Offline sync</span>
            </div>
          </div>
        </div>
      </section>

      {/* Modules grid */}
      <section id="modules" className="border-t border-border/60 bg-card">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Modules</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Everything your school needs
            </h2>
            <p className="mt-3 text-muted-foreground">
              Modular by design. Turn on what you need today, scale to everything tomorrow.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((m) => (
              <div
                key={m.title}
                className="group rounded-xl border border-border bg-background p-6 shadow-soft transition hover:shadow-lift"
              >
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg gradient-brand text-primary-foreground shadow-soft">
                  <m.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{m.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section id="why" className="border-t border-border/60">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Why EduCore</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Built for institutions of every size
            </h2>
            <p className="mt-4 text-muted-foreground">
              From a single school to national deployments, EduCore scales with strict data isolation,
              audit trails and role-based access control.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Multi-tenant by design — each school's data is fully isolated",
                "95% reduction in paperwork with digital records",
                "Real-time dashboards for principals and administrators",
                "Integrates with M-Pesa, Airtel Money, SMS and email gateways",
                "Automated daily backups and disaster recovery",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-lift">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Students", value: "10,000+" },
                  { label: "Uptime", value: "99.9%" },
                  { label: "Modules", value: "12" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg bg-secondary p-4 text-center">
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-lg gradient-brand p-5 text-primary-foreground shadow-soft">
                <p className="text-sm opacity-90">Enterprise ready</p>
                <p className="mt-1 font-semibold">Multi-tenant, RBAC, MFA, audit logs and encryption included by default.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="border-t border-border/60 bg-card">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Bring your school online in minutes
          </h2>
          <p className="mt-3 text-muted-foreground">
            Create your school workspace, invite staff, and start managing students today. Free while in beta.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90"
            >
              Create your school
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-soft transition hover:bg-secondary"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md gradient-brand">
              <GraduationCap className="h-3.5 w-3.5 text-primary-foreground" />
            </span>
            <span className="font-medium text-foreground">EduCore</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div>Built for schools worldwide.</div>
        </div>
      </footer>
    </div>
  );
}
