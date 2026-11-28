import type { Metadata } from "next";
import { VaultView } from "@/features/vault/VaultView";

export const metadata: Metadata = { title: "Cofre" };
export default function Page() {
  return <VaultView />;
}
