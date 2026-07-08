import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#1a1a1a] bg-[#080808]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="text-2xl font-black tracking-tight mb-3">
              PROD<span className="text-[#e63946]">VINDOE</span>
            </div>
            <p className="text-sm text-[#a0a0a0] leading-relaxed max-w-xs">
              Premium instrumentals produced by Vindoe.
              License a beat, own your sound. 
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">
              Navigate
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/beats", label: "Browse Beats" },
                { href: "/licensing", label: "Licensing" },
                { href: "/contact", label: "Work With Me" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a0a0a0] hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">
              Legal
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/licensing"
                  className="text-sm text-[#a0a0a0] hover:text-white transition-colors"
                >
                  License Terms
                </Link>
              </li>
              <li>
                <span className="text-sm text-[#555555]">
                  All beats © Vindoe {new Date().getFullYear()}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#555555]">
            <Link href="/admin/login" className="no-underline">
              ©
            </Link>{" "}
            {new Date().getFullYear()} Vindoe. All rights reserved.
          </p>
          <p className="text-xs text-[#555555]">
            Unauthorized use of these beats without a license is prohibited.
          </p>
        </div>
      </div>
    </footer>
  );
}
