import { supabase } from "@/integrations/supabase/client";

export type School = {
  id: string;
  name: string;
  code: string | null;
  school_type: string | null;
  country: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  motto: string | null;
  logo_url: string | null;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
};

export async function fetchMySchools(): Promise<School[]> {
  const { data, error } = await supabase
    .from("schools")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as School[];
}

const CURRENT_SCHOOL_KEY = "educore.currentSchoolId";

export function getCurrentSchoolId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CURRENT_SCHOOL_KEY);
}
export function setCurrentSchoolId(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_SCHOOL_KEY, id);
}
