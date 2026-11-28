import type { Metadata } from "next";
import { TodayView } from "@/features/today/TodayView";

export const metadata: Metadata = { title: "Hoje" };
export default function Page() {
  return <TodayView />;
}
