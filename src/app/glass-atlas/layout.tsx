import type { ReactNode } from "react";
import { getProjectMetadata } from "@/app/siteMetadata";

export const metadata = getProjectMetadata("glass-atlas");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
