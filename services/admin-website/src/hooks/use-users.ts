import { useQuery } from "@tanstack/react-query";

type User = {
  organizer_id: string;
  email: string | null;
  wedding_count: number;
  first_wedding: string;
};

type UserDetail = {
  organizerId: string;
  email: string | null;
  weddingCount: number;
  firstWedding: string | null;
  weddings: Array<{
    id: string;
    name: string;
    wedding_date: string | null;
    created_at: string;
    guest_count: number;
    budget_total: number;
  }>;
};

async function fetchUsers(): Promise<{ users: User[] }> {
  const response = await fetch("/api/admin/users");
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
}

async function fetchUserDetail(id: string): Promise<UserDetail> {
  const response = await fetch(`/api/admin/users/${id}`);
  if (!response.ok) throw new Error("Failed to fetch user detail");
  return response.json();
}

export const userKeys = {
  all: ["users"] as const,
  list: () => [...userKeys.all, "list"] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

export function useUsersList() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: fetchUsers,
  });
}

export function useUserDetail(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => fetchUserDetail(id),
    enabled: !!id,
  });
}
