import { redirect, notFound } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BeatForm } from "@/components/admin/BeatForm";

interface EditBeatPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBeatPage({ params }: EditBeatPageProps) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const { id } = await params;
  const beat = await prisma.beat.findUnique({
    where: { id },
    include: { licenses: { orderBy: { price: "asc" } } },
  });

  if (!beat) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black mb-2">Edit Beat</h1>
      <p className="text-[#555555] text-sm mb-8">{beat.slug}</p>
      <BeatForm beat={beat} />
    </div>
  );
}
