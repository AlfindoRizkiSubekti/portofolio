import Portfolio from "@/components/Portfolio";
import { getProjects } from "@/lib/projects";

// data proyek dari Supabase di-cache dan diperbarui tiap 60 detik
export const revalidate = 60;

export default async function Home() {
  const projects = await getProjects();
  return <Portfolio projects={projects} />;
}
