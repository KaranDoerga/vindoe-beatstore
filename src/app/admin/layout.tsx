import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = await isAdminAuthenticated();

  // Login page is handled separately — don't redirect from it
  return (
    <div className="min-h-screen bg-[#080808]">
      {isAuth && (
        <div className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#080808]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14">
              <div className="flex items-center gap-6">
                <Link
                  href="/admin"
                  className="text-lg font-black tracking-tight"
                >
                  VIND<span className="text-[#e63946]">OE</span>{" "}
                  <span className="text-[#555555] font-normal text-sm">
                    Admin
                  </span>
                </Link>
                <nav className="flex items-center gap-4">
                  <Link
                    href="/admin/beats"
                    className="text-sm text-[#a0a0a0] hover:text-white transition-colors"
                  >
                    Beats
                  </Link>
                  <Link
                    href="/admin/beats/new"
                    className="text-sm text-[#a0a0a0] hover:text-white transition-colors"
                  >
                    Add Beat
                  </Link>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href="/"
                  className="text-xs text-[#555555] hover:text-white transition-colors"
                >
                  ← View Site
                </Link>
                <LogoutButton />
              </div>
            </div>
          </div>
        </div>
      )}
      <div className={isAuth ? "pt-14" : ""}>{children}</div>
    </div>
  );
}

function LogoutButton() {
  return (
    <form
      action={async () => {
        "use server";
        const { clearAdminCookie } = await import("@/lib/auth");
        const { redirect } = await import("next/navigation");
        await clearAdminCookie();
        redirect("/admin/login");
      }}
    >
      <button
        type="submit"
        className="text-xs text-[#555555] hover:text-[#e63946] transition-colors"
      >
        Logout
      </button>
    </form>
  );
}
