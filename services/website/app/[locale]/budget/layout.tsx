import { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
  drawer: ReactNode;
};

export default function BudgetLayout({ children, drawer }: LayoutProps) {
  return (
    <>
      {children}
      {drawer}
    </>
  );
}
