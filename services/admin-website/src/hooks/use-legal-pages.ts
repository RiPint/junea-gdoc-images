import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const legalPageKeys = {
  all: ["legal-pages"] as const,
  list: () => [...legalPageKeys.all, "list"] as const,
  detail: (slug: string, locale: string) => [...legalPageKeys.all, "detail", slug, locale] as const,
};

async function fetchLegalPagesList() {
  const response = await fetch("/api/admin/legal-pages");
  if (!response.ok) throw new Error("Failed to fetch legal pages");
  return response.json();
}

async function fetchLegalPage(slug: string, locale: string) {
  const response = await fetch(`/api/admin/legal-pages/${slug}?locale=${locale}`);
  if (!response.ok) throw new Error("Failed to fetch legal page");
  return response.json();
}

async function updateLegalPage(slug: string, data: { locale: string; title: string; content: string }) {
  const response = await fetch(`/api/admin/legal-pages/${slug}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update legal page");
  return response.json();
}

export function useLegalPagesList() {
  return useQuery({
    queryKey: legalPageKeys.list(),
    queryFn: fetchLegalPagesList,
  });
}

export function useLegalPage(slug: string, locale: string) {
  return useQuery({
    queryKey: legalPageKeys.detail(slug, locale),
    queryFn: () => fetchLegalPage(slug, locale),
    enabled: !!slug && !!locale,
  });
}

export function useUpdateLegalPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, ...data }: { slug: string; locale: string; title: string; content: string }) =>
      updateLegalPage(slug, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: legalPageKeys.all });
    },
  });
}
