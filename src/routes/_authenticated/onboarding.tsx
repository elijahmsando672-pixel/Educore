import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setCurrentSchoolId } from "@/lib/schools";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Set up your school — EduCore" }] }),
  component: Onboarding,
});

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    school_type: "Secondary",
    country: "",
    address: "",
    phone: "",
    email: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.rpc("create_school", {
      _name: form.name,
      _code: form.code,
      _school_type: form.school_type,
      _country: form.country,
      _address: form.address,
      _phone: form.phone,
      _email: form.email,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    const id = data as string;
    setCurrentSchoolId(id);
    qc.invalidateQueries();
    toast.success("School created");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-lg gradient-brand shadow-soft">
            <GraduationCap className="h-5 w-5 text-primary-foreground" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Set up your school</h1>
            <p className="text-sm text-muted-foreground">
              Just a few details to create your EduCore workspace.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6 shadow-soft space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">School name *</Label>
            <Input id="name" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Riverside Academy" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">School code</Label>
              <Input id="code" value={form.code} onChange={(e) => update("code", e.target.value)} placeholder="Optional internal code" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school_type">Type</Label>
              <select
                id="school_type"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                value={form.school_type}
                onChange={(e) => update("school_type", e.target.value)}
              >
                {["Primary", "Secondary", "College", "TVET", "University", "International"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input id="country" value={form.country} onChange={(e) => update("country", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Contact email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={form.address} onChange={(e) => update("address", e.target.value)} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create workspace
          </Button>
        </form>
      </div>
    </div>
  );
}
