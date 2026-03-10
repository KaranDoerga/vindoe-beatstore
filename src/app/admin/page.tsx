import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Music, ShoppingBag, TrendingUp, Plus } from "lucide-react";

export default async function AdminDashboardPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const [totalBeats, publishedBeats, totalOrders, completedOrders] =
    await Promise.all([
      prisma.beat.count(),
      prisma.beat.count({ where: { isPublished: true } }),
      prisma.order.count(),
      prisma.order.findMany({
        where: { status: "COMPLETED" },
        select: { amount: true },
      }),
    ]);

  const revenue = completedOrders.reduce((sum: number, o: { amount: number }) => sum + o.amount, 0);

  const recentOrders = await prisma.order.findMany({
    include: { beat: { select: { title: true } }, license: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const stats = [
    { label: "Total Beats", value: String(totalBeats), icon: Music, sub: `${publishedBeats} published` },
    { label: "Total Orders", value: String(totalOrders), icon: ShoppingBag, sub: `${completedOrders.length} completed` },
    { label: "Revenue", value: formatPrice(revenue), icon: TrendingUp, sub: "all time" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black">Dashboard</h1>
          <p className="text-[#555555] mt-1 text-sm">Vindoe Beat Store Overview</p>
        </div>
        <Link
          href="/admin/beats/new"
          className="inline-flex items-center gap-2 bg-[#e63946] hover:bg-[#c1121f] text-white text-sm font-semibold px-4 py-2.5 rounded transition-colors"
        >
          <Plus size={16} /> Add Beat
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {stats.map(({ label, value, icon: Icon, sub }) => (
          <div
            key={label}
            className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-[#a0a0a0]">{label}</p>
              <Icon size={18} className="text-[#e63946]" />
            </div>
            <p className="text-3xl font-black text-white">{value}</p>
            <p className="text-xs text-[#555555] mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div>
        <h2 className="text-lg font-bold mb-4">Recent Orders</h2>
        {recentOrders.length === 0 ? (
          <p className="text-[#555555] text-sm">No orders yet.</p>
        ) : (
          <div className="bg-[#111111] border border-[#1a1a1a] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1a1a1a] text-[#555555]">
                  <th className="text-left px-5 py-3 font-medium">Beat</th>
                  <th className="text-left px-5 py-3 font-medium">License</th>
                  <th className="text-left px-5 py-3 font-medium">Email</th>
                  <th className="text-left px-5 py-3 font-medium">Amount</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#1a1a1a] last:border-0"
                  >
                    <td className="px-5 py-3 text-white">{order.beat.title}</td>
                    <td className="px-5 py-3 text-[#a0a0a0]">{order.license.name}</td>
                    <td className="px-5 py-3 text-[#a0a0a0] truncate max-w-[180px]">
                      {order.customerEmail}
                    </td>
                    <td className="px-5 py-3 text-white font-semibold">
                      {formatPrice(order.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          order.status === "COMPLETED"
                            ? "bg-green-900/40 text-green-400"
                            : order.status === "FAILED"
                              ? "bg-red-900/40 text-red-400"
                              : "bg-yellow-900/40 text-yellow-400"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
