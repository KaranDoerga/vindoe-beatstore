import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { BeatForm } from "@/components/admin/BeatForm";

export default async function NewBeatPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black mb-8">Add New Beat</h1>
      <BeatForm />
    </div>
  );
}
