import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding";

export const metadata: Metadata = { title: "처음 사용하는 방법 | Agent Dock" };

export default async function OnboardingPage({searchParams}:{searchParams:Promise<{project?:string}>}) {
  const {project}=await searchParams;
  const id=typeof project==="string"&&/^[0-9a-f-]{36}$/i.test(project)?project:undefined;
  return <Onboarding projectId={id}/>;
}
