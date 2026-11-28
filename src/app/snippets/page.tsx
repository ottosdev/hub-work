import type { Metadata } from "next";
import { SnippetsView } from "@/features/snippets/SnippetsView";

export const metadata: Metadata = { title: "Snippets & Comandos" };
export default function Page() {
  return <SnippetsView />;
}
