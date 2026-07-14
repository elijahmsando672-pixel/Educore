import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — EduCore" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { school } = useCurrentSchool();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: "", code: "", school_type: "", country: "", address: "", phone: "", email: "", motto: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (school) {
      setForm({
        name: school.name ?? "",
        code: school.code ?? "",
        school_type: school.school_type ?? "",
        country: school.country ?? "",
        address: school.address ?? "",
        phone: school.phone ?? "",
        email: school.email ?? "",
        motto: school.motto ?? "",
      });
    }
  }, [school]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!school) return;
    setSaving(true);
    const { error } = await supabase.from("schools").update(form).eq("id", school.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("School updated");
    qc.invalidateQueries({ queryKey: ["my-schools"] });
  }

  return (
    <AppShell title="Settings" description="Update your school details.">
      <form onSubmit={save} className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-6 shadow-soft">
        {[
          { key: "name", label: "School name", required: true },
          { key: "code", label: "School code" },
          { key: "school_type", label: "Type" },
          { key: "country", label: "Country" },
          { key: "phone", label: "Phone" },
          { key: "email", label: "Email" },
          { key: "motto", label: "Motto" },
          { key: "address", label: "Address" },
        ].map((f) => (
          <div key={f.key} className="space-y-2">
            <Label htmlFor={f.key}>{f.label}</Label>
            <Input
              id={f.key}
              required={f.required}
              value={form[f.key as keyof typeof form]}
              onChange={(e) => setForm((v) => ({ ...v, [f.key]: e.target.value }))}
            />
          </div>
        ))}
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save changes
        </Button>
      </form>
    </AppShell>
  );
}
