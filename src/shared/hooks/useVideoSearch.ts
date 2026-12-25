import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "./useDebouncedValue";
export function useVideoSearch(query: string) {
  const debounced = useDebouncedValue(query, 300);
  return useQuery({
    queryKey: ["videos", debounced],
    queryFn: async () => {
      const res = await fetch(`/api/videos?q=${encodeURIComponent(debounced)}`);
      if (!res.ok) throw new Error("Pencarian gagal");
      return res.json() as Promise<{ videos: unknown[] }>;
    },
    enabled: debounced.trim().length > 0,
  });
}
