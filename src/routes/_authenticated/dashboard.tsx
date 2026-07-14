import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { fetchMySchools } from "@/lib/schools";
import { useUserRole } from "@/hooks/use-user-role";
import { AdminDashboard } from "@/components/dashboards/admin-dashboard";
import { StudentPortal } from "@/components/dashboards/student-portal";
import { ParentPortal } from "@/components/dashboards/parent-portal";
import { PrincipalPortal } from "@/components/dashboards/principal-portal";
import { AccountClerkPortal } from "@/components/dashboards/account-clerk-portal";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: async () => {
    const schools = await fetchMySchools();
    if (schools.length === 0) {
      throw redirect({ to: "/onboarding" });
    }
  },
  head: () => ({ meta: [{ title: "Dashboard — EduCore" }] }),
  component: Dashboard,
});

const portalMeta: Record<string, { title: string; description: string }> = {
  super_admin: { title: "Admin Dashboard", description: "Manage your school's full operations." },
  school_admin: { title: "Admin Dashboard", description: "Manage your school's full operations." },
  teacher: { title: "Staff Dashboard", description: "Your classes and students." },
  student: { title: "Student Portal", description: "Your academic overview." },
  parent: { title: "Parent Portal", description: "Track your children's progress." },
  principal: { title: "Principal's Dashboard", description: "School-wide overview and performance." },
  accountant: { title: "Finance Dashboard", description: "Fees, payments and expenses." },
};

function Dashboard() {
  const { data: role, isLoading: roleLoading } = useUserRole();

  if (roleLoading) {
    return (
      <AppShell title="Dashboard" description="Loading…">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
          <Skeleton className="h-48" />
        </div>
      </AppShell>
    );
  }

  const meta = portalMeta[role ?? ""] ?? { title: "Dashboard", description: "Overview of your school." };

  return (
    <AppShell title={meta.title} description={meta.description}>
      <RoleBasedContent role={role} />
    </AppShell>
  );
}

function RoleBasedContent({ role }: { role: string | null | undefined }) {
  switch (role) {
    case "student":
      return <StudentPortal />;
    case "parent":
      return <ParentPortal />;
    case "principal":
      return <PrincipalPortal />;
    case "accountant":
      return <AccountClerkPortal />;
    default:
      return <AdminDashboard />;
  }
}
