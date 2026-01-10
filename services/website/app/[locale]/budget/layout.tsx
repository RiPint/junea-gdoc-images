import { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
};

export default function BudgetLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
