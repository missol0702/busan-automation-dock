import { notFound } from "next/navigation";
import { workspaceRequest } from "@/lib/workspaces";
import { AgentBoard } from "@/components/agent-board";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const [project] = await workspaceRequest("select=id,name,description,created_at&id=eq." + id);
  if (!project) notFound();
  return <AgentBoard project={project} />;
}
