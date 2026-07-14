import { useQuery } from "@tanstack/react-query";
import { fetchMySchools, getCurrentSchoolId, setCurrentSchoolId, type School } from "@/lib/schools";
import { useEffect, useState } from "react";

export function useMySchools() {
  return useQuery({
    queryKey: ["my-schools"],
    queryFn: fetchMySchools,
    staleTime: 30_000,
  });
}

export function useCurrentSchool(): { school: School | null; schools: School[]; isLoading: boolean; setSchool: (id: string) => void } {
  const { data: schools = [], isLoading } = useMySchools();
  const [currentId, setCurrentId] = useState<string | null>(() => getCurrentSchoolId());

  useEffect(() => {
    if (!currentId && schools.length) {
      setCurrentSchoolId(schools[0].id);
      setCurrentId(schools[0].id);
    }
    if (currentId && schools.length && !schools.find((s) => s.id === currentId)) {
      setCurrentSchoolId(schools[0].id);
      setCurrentId(schools[0].id);
    }
  }, [currentId, schools]);

  const school = schools.find((s) => s.id === currentId) ?? schools[0] ?? null;
  return {
    school,
    schools,
    isLoading,
    setSchool: (id: string) => {
      setCurrentSchoolId(id);
      setCurrentId(id);
    },
  };
}
