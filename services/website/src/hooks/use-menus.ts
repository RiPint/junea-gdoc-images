import { useQuery } from "@tanstack/react-query";

export type Menu = {
  id: string;
  name: string;
};

type MenusResponse = {
  data: Menu[];
  total: number;
};

export const menuKeys = {
  all: ["menus"] as const,
  list: () => [...menuKeys.all, "list"] as const,
};

async function fetchMenus(): Promise<Menu[]> {
  const response = await fetch("/api/menus");
  if (!response.ok) throw new Error("fetch_failed");
  const data: MenusResponse = await response.json();
  return data.data || [];
}

export function useMenus() {
  return useQuery({
    queryKey: menuKeys.list(),
    queryFn: fetchMenus,
  });
}
