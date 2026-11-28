import type { Metadata } from "next";
import { ProjectsView } from "@/features/projects/ProjectsView";

export const metadata: Metadata = { title: "Projetos" };
export default function Page() {
  return <ProjectsView />;
}
