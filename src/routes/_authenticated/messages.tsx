import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "./students";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Mail, Send, Inbox } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/messages")({
  head: () => ({ meta: [{ title: "Messages — EduCore" }] }),
  component: MessagesPage,
});

type Message = {
  id: string;
  subject: string | null;
  body: string;
  is_read: boolean;
  created_at: string;
  sender_id: string;
  receiver_id: string;
  sender_profile: { full_name: string | null; email: string | null } | null;
  receiver_profile: { full_name: string | null; email: string | null } | null;
};

function MessagesPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [receiverEmail, setReceiverEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState<"inbox" | "sent">("inbox");

  const { data: staffList = [] } = useQuery({
    queryKey: ["staff", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("id, first_name, last_name, email")
        .eq("school_id", schoolId!)
        .order("first_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages", schoolId, tab],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const userId = user.user?.id ?? "";
      const query = supabase
        .from("messages")
        .select("id, subject, body, is_read, created_at, sender_id, receiver_id")
        .eq("school_id", schoolId!);

      const result = tab === "inbox"
        ? await query.eq("receiver_id", userId).order("created_at", { ascending: false })
        : await query.eq("sender_id", userId).order("created_at", { ascending: false });

      if (result.error) throw result.error;

      const enriched = await Promise.all(
        (result.data ?? []).map(async (msg) => {
          const [sender, receiver] = await Promise.all([
            supabase.from("profiles").select("full_name, email").eq("id", msg.sender_id).single(),
            supabase.from("profiles").select("full_name, email").eq("id", msg.receiver_id).single(),
          ]);
          return {
            ...msg,
            sender_profile: sender.data,
            receiver_profile: receiver.data,
          };
        })
      );
      return enriched as unknown as Message[];
    },
  });

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolId) return;
    setSending(true);

    const { data: user } = await supabase.auth.getUser();
    const senderId = user.user?.id;

    const { data: staff } = await supabase
      .from("staff")
      .select("user_id")
      .eq("school_id", schoolId)
      .eq("email", receiverEmail)
      .single();

    if (!staff?.user_id) {
      toast.error("No staff member found with that email");
      setSending(false);
      return;
    }

    const { error } = await supabase.from("messages").insert({
      school_id: schoolId,
      sender_id: senderId!,
      receiver_id: staff.user_id,
      subject: subject || null,
      body,
    });

    setSending(false);
    if (error) return toast.error(error.message);
    toast.success("Message sent");
    setOpen(false);
    setSubject("");
    setBody("");
    setReceiverEmail("");
    qc.invalidateQueries({ queryKey: ["messages", schoolId, tab] });
  };

  return (
    <AppShell
      title="Messages"
      description="Internal messaging system."
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Send className="mr-1.5 h-4 w-4" />
              Compose
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>New message</DialogTitle>
              <DialogDescription>Send a message to a staff member.</DialogDescription>
            </DialogHeader>
            <form onSubmit={sendMessage} className="space-y-4">
              <div className="space-y-2">
                <Label>To (email)</Label>
                <select
                  required
                  value={receiverEmail}
                  onChange={(e) => setReceiverEmail(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="">Select recipient…</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.email ?? ""}>
                      {s.first_name} {s.last_name} {s.email ? `(${s.email})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input placeholder="Optional" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <textarea
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Type your message…"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={sending}>
                  {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Send
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="mb-4 flex gap-2">
        <Button variant={tab === "inbox" ? "default" : "outline"} size="sm" onClick={() => setTab("inbox")}>
          <Inbox className="mr-1.5 h-4 w-4" /> Inbox
        </Button>
        <Button variant={tab === "sent" ? "default" : "outline"} size="sm" onClick={() => setTab("sent")}>
          <Send className="mr-1.5 h-4 w-4" /> Sent
        </Button>
      </div>

      {messages.length === 0 && !isLoading ? (
        <EmptyState
          icon={Mail}
          title={tab === "inbox" ? "No messages received" : "No messages sent"}
          description="Your messages will appear here."
        />
      ) : (
        <div className="space-y-2">
          {messages.map((m) => {
            const other = tab === "inbox" ? m.sender_profile : m.receiver_profile;
            return (
              <div
                key={m.id}
                className={`rounded-xl border border-border bg-card p-4 shadow-soft ${
                  !m.is_read && tab === "inbox" ? "border-l-4 border-l-primary" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">{m.subject || "(No subject)"}</h3>
                  {!m.is_read && tab === "inbox" && <span className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tab === "inbox" ? `From: ${other?.full_name ?? "Unknown"}` : `To: ${other?.full_name ?? "Unknown"}`}
                </p>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{m.body}</p>
                <p className="mt-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
