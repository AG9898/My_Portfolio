import type { ReactNode } from "react";
import { getProjectMetadata } from "@/app/siteMetadata";

export const metadata = getProjectMetadata("cloo");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
