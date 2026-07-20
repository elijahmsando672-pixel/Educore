import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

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

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !school) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB");
      return;
    }
    setUploadingLogo(true);
    const ext = file.name.split(".").pop() ?? "png";
    const path = `logos/${school.id}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, {
      contentType: file.type,
      upsert: true,
    });
    if (error) {
      toast.error(error.message);
      setUploadingLogo(false);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error: updateErr } = await supabase
      .from("schools")
      .update({ logo_url: data.publicUrl })
      .eq("id", school.id);
    setUploadingLogo(false);
    if (updateErr) return toast.error(updateErr.message);
    toast.success("Logo updated");
    qc.invalidateQueries({ queryKey: ["my-schools"] });
  }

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
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="mb-4 font-semibold">School Logo</h2>
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={school?.logo_url ?? undefined} />
              <AvatarFallback className="text-lg font-bold">
                {school?.name?.slice(0, 2).toUpperCase() ?? "??"}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logoInputRef.current?.click()}
                disabled={uploadingLogo}
              >
                {uploadingLogo ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-1.5 h-4 w-4" />
                )}
                Upload logo
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">PNG or JPG, max 2MB.</p>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>
        </div>

        <form onSubmit={save} className="rounded-xl border border-border bg-card p-6 shadow-soft space-y-5">
          <h2 className="font-semibold">School Details</h2>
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
      </div>
    </AppShell>
  );
}
