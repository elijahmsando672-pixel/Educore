import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import type { Database } from "@/types";

export type AppRole = Database["public"]["Enums"]["app_role"];

export function useUserRole() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  return useQuery({
    queryKey: ["user-role", schoolId],
    enabled: !!schoolId,
    queryFn: async (): Promise<AppRole | null> => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return null;

      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("school_id", schoolId!)
        .eq("user_id", user.user.id)
        .limit(1)
        .single();

      return data?.role ?? null;
    },
  });
}

export function isPortalRole(role: AppRole | null | undefined): role is AppRole {
  return role != null;
}
