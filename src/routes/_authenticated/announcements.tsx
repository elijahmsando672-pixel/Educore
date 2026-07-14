import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Badge } from "@/components/ui/badge";
import { Megaphone } from "lucide-react";

export const Route = createFileRoute("/_authenticated/announcements")({
  head: () => ({ meta: [{ title: "Announcements — EduCore" }] }),
  component: AnnouncementsPage,
});

type Announcement = {
  id: string;
  title: string;
  content: string;
  audience: "all" | "students" | "staff" | "parents";
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

function AnnouncementsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ["announcements", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, content, audience, is_published, published_at, created_at")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Announcement[];
    },
  });

  return (
    <AppShell
      title="Announcements"
      description="Create and manage school announcements."
      actions={
        <AddRecordDialog
          table={"announcements" as never}
          title="Add announcement"
          schoolId={schoolId}
          invalidateKey={["announcements", schoolId]}
          triggerLabel="New announcement"
          fields={[
            { key: "title", label: "Title", required: true, placeholder: "e.g. Holiday Notice", colSpan: 2 },
            { key: "content", label: "Content", type: "textarea", required: true, colSpan: 2 },
            {
              key: "audience",
              label: "Audience",
              type: "select",
              options: [
                { value: "all", label: "Everyone" },
                { value: "students", label: "Students" },
                { value: "staff", label: "Staff" },
                { value: "parents", label: "Parents" },
              ],
            },
            {
              key: "is_published",
              label: "Status",
              type: "select",
              options: [
                { value: "true", label: "Published" },
                { value: "false", label: "Draft" },
              ],
            },
          ]}
        />
      }
    >
      {announcements.length === 0 && !isLoading ? (
        <EmptyState icon={Megaphone} title="No announcements" description="Create your first announcement." />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="rounded-xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{a.title}</h3>
                <Badge variant={a.is_published ? "default" : "secondary"}>
                  {a.is_published ? "Published" : "Draft"}
                </Badge>
                <Badge variant="outline">{a.audience}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{a.content}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {a.published_at
                  ? `Published ${new Date(a.published_at).toLocaleString()}`
                  : `Created ${new Date(a.created_at).toLocaleString()}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
