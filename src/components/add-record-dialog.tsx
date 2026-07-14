import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type FieldType = "text" | "email" | "tel" | "date" | "number" | "select" | "textarea";
export type Field = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  colSpan?: 1 | 2;
};

export function AddRecordDialog({
  table,
  title,
  description,
  fields,
  schoolId,
  extra,
  triggerLabel = "Add",
  invalidateKey,
}: {
  table: "students" | "staff" | "classes" | "subjects";
  title: string;
  description?: string;
  fields: Field[];
  schoolId: string | null;
  extra?: Record<string, unknown>;
  triggerLabel?: string;
  invalidateKey: readonly unknown[];
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const qc = useQueryClient();

  function update(key: string, val: string) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!schoolId) {
      toast.error("No school selected");
      return;
    }
    setLoading(true);
    const payload: Record<string, unknown> = { school_id: schoolId, ...extra };
    for (const f of fields) {
      const raw = values[f.key];
      if (raw === undefined || raw === "") {
        if (f.required) {
          setLoading(false);
          return toast.error(`${f.label} is required`);
        }
        continue;
      }
      payload[f.key] = f.type === "number" ? Number(raw) : raw;
    }
    // Table union means we need to cast — RLS + column-level checks handle real validation.
    const { error } = await (supabase.from(table) as unknown as { insert: (p: unknown) => Promise<{ error: { message: string } | null }> }).insert(payload);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(`${title} added`);
    setValues({});
    setOpen(false);
    qc.invalidateQueries({ queryKey: invalidateKey });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-1.5 h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-4">
          {fields.map((f) => (
            <div
              key={f.key}
              className={"space-y-2 " + ((f.colSpan ?? 1) === 2 ? "col-span-2" : "")}
            >
              <Label htmlFor={f.key}>
                {f.label}
                {f.required && <span className="text-destructive"> *</span>}
              </Label>
              {f.type === "select" ? (
                <select
                  id={f.key}
                  required={f.required}
                  value={values[f.key] ?? ""}
                  onChange={(e) => update(f.key, e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="">Select…</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea
                  id={f.key}
                  required={f.required}
                  placeholder={f.placeholder}
                  value={values[f.key] ?? ""}
                  onChange={(e) => update(f.key, e.target.value)}
                  className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              ) : (
                <Input
                  id={f.key}
                  type={f.type ?? "text"}
                  required={f.required}
                  placeholder={f.placeholder}
                  value={values[f.key] ?? ""}
                  onChange={(e) => update(f.key, e.target.value)}
                />
              )}
            </div>
          ))}
          <DialogFooter className="col-span-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
