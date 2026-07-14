import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "./students";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck, Info, AlertTriangle, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "Notifications — EduCore" }] }),
  component: NotificationsPage,
});

type Notification = {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "alert" | "success";
  is_read: boolean;
  link: string | null;
  created_at: string;
};

const typeIcon: Record<string, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  alert: AlertCircle,
  success: CheckCircle,
};

const typeVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  info: "default",
  warning: "secondary",
  alert: "destructive",
  success: "outline",
};

function NotificationsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;
  const qc = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, message, type, is_read, link, created_at")
        .eq("school_id", schoolId!)
        .eq("user_id", user.user?.id ?? "")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Notification[];
    },
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications", schoolId] });
    },
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("school_id", schoolId!)
        .eq("user_id", user.user?.id ?? "")
        .eq("is_read", false);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("All notifications marked as read");
      qc.invalidateQueries({ queryKey: ["notifications", schoolId] });
    },
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <AppShell
      title="Notifications"
      description={`${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
      actions={
        unreadCount > 0 ? (
          <Button variant="outline" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
            <CheckCheck className="mr-1.5 h-4 w-4" />
            Mark all read
          </Button>
        ) : undefined
      }
    >
      {notifications.length === 0 && !isLoading ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = typeIcon[n.type] ?? Info;
            return (
              <div
                key={n.id}
                className={`flex items-start gap-4 rounded-xl border border-border bg-card p-4 shadow-soft transition ${
                  !n.is_read ? "border-l-4 border-l-primary" : "opacity-70"
                }`}
              >
                <div className="mt-0.5">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{n.title}</h3>
                    <Badge variant={typeVariant[n.type] ?? "default"} className="text-xs">{n.type}</Badge>
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                {!n.is_read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markRead.mutate(n.id)}
                    disabled={markRead.isPending}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
