import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface FaqItem {
  id: string;
  locale: string;
  question: string;
  answer: string;
  position: number;
}

interface PublishStatus {
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
}

export const faqItemKeys = {
  all: ["faq-items"] as const,
  list: (locale: string) => [...faqItemKeys.all, "list", locale] as const,
  publishStatus: () => [...faqItemKeys.all, "publish-status"] as const,
};

async function fetchFaqItems(locale: string): Promise<FaqItem[]> {
  const response = await fetch(`/api/admin/faq-items?locale=${locale}`);
  if (!response.ok) throw new Error("Failed to fetch FAQ items");
  return response.json();
}

export function useFaqItems(locale: string) {
  return useQuery({
    queryKey: faqItemKeys.list(locale),
    queryFn: () => fetchFaqItems(locale),
    enabled: !!locale,
  });
}

export function useCreateFaqItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { locale: string; question: string; answer: string }) => {
      const response = await fetch("/api/admin/faq-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create FAQ item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: faqItemKeys.all });
    },
  });
}

export function useUpdateFaqItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; question: string; answer: string }) => {
      const response = await fetch(`/api/admin/faq-items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update FAQ item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: faqItemKeys.all });
    },
  });
}

export function useDeleteFaqItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/faq-items/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete FAQ item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: faqItemKeys.all });
    },
  });
}

export function useReorderFaqItems() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: { id: string; position: number }[]) => {
      const response = await fetch("/api/admin/faq-items/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) throw new Error("Failed to reorder FAQ items");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: faqItemKeys.all });
    },
  });
}

export function usePublishStatus() {
  return useQuery<PublishStatus>({
    queryKey: faqItemKeys.publishStatus(),
    queryFn: async () => {
      const response = await fetch("/api/admin/faq-items/publish-status");
      if (!response.ok) throw new Error("Failed to fetch publish status");
      return response.json();
    },
  });
}

export function usePublishFaq() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/faq-items/publish", {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to publish FAQ");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: faqItemKeys.publishStatus() });
    },
  });
}
