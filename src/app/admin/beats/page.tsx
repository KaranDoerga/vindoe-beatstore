import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Plus, Edit } from "lucide-react";

export default async function AdminBeatsPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const beats = await prisma.beat.findMany({
    include: {
      licenses: { orderBy: { price: "asc" }, take: 1 },
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black">Beats</h1>
        <Link
          href="/admin/beats/new"
          className="inline-flex items-center gap-2 bg-[#e63946] hover:bg-[#c1121f] text-white text-sm font-semibold px-4 py-2.5 rounded transition-colors"
        >
          <Plus size={16} /> Add Beat
        </Link>
      </div>

      <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1a1a1a] text-[#555555]">
              <th className="text-left px-5 py-3 font-medium">Title</th>
              <th className="text-left px-5 py-3 font-medium">Genre</th>
              <th className="text-left px-5 py-3 font-medium">BPM</th>
              <th className="text-left px-5 py-3 font-medium">From</th>
              <th className="text-left px-5 py-3 font-medium">Sales</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {beats.map((beat) => (
              <tr key={beat.id} className="border-b border-[#1a1a1a] last:border-0 hover:bg-[#1a1a1a]/50 transition-colors">
                <td className="px-5 py-3">
                  <div className="font-semibold text-white">{beat.title}</div>
                  <div className="text-xs text-[#555555]">{beat.slug}</div>
                </td>
                <td className="px-5 py-3 text-[#a0a0a0]">{beat.genres.join(", ")}</td>
                <td className="px-5 py-3 text-[#a0a0a0]">{beat.bpm}</td>
                <td className="px-5 py-3 text-white">
                  {beat.licenses[0] ? formatPrice(beat.licenses[0].price) : "—"}
                </td>
                <td className="px-5 py-3 text-[#a0a0a0]">{beat._count.orders}</td>
                <td className="px-5 py-3">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      beat.isPublished
                        ? "bg-green-900/40 text-green-400"
                        : "bg-yellow-900/40 text-yellow-400"
                    }`}
                  >
                    {beat.isPublished ? "Live" : "Draft"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <Link
                    href={`/admin/beats/${beat.id}`}
                    className="inline-flex items-center gap-1.5 text-xs text-[#a0a0a0] hover:text-white transition-colors"
                  >
                    <Edit size={13} /> Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {beats.length === 0 && (
          <div className="px-5 py-10 text-center text-[#555555]">
            No beats yet.{" "}
            <Link href="/admin/beats/new" className="text-[#e63946] hover:underline">
              Add your first beat.
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
