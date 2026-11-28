import type { Metadata } from "next";
import { StandupView } from "@/features/standup/StandupView";

export const metadata: Metadata = { title: "Stand-up Log" };
export default function Page() {
  return <StandupView />;
}
