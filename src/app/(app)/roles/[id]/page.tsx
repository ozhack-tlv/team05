import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RoleDetail } from "@/components/role-detail";
import { PageSkeleton } from "@/components/ui";
import { ROLES, getRole } from "@/lib/data/roles";

export function generateStaticParams() {
  return ROLES.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/roles/[id]">): Promise<Metadata> {
  const { id } = await params;
  const role = getRole(id);
  return { title: role ? role.title : "תפקיד לא נמצא" };
}

async function RoleContent({ params }: { params: PageProps<"/roles/[id]">["params"] }) {
  const { id } = await params;
  if (!getRole(id)) notFound();
  return <RoleDetail id={id} />;
}

export default function RolePage({ params }: PageProps<"/roles/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoleContent params={params} />
    </Suspense>
  );
}
