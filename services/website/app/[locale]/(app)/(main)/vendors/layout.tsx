import { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
};

export default function VendorsLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
