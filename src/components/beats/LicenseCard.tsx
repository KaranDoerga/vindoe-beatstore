import { Check } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import type { License } from "@/generated/prisma/client";

interface LicenseCardProps {
  license: License;
  beatId: string;
  isPopular?: boolean;
}

const TIER_LABELS: Record<string, { label: string; color: string }> = {
  BASIC: { label: "Basic", color: "#a0a0a0" },
  PREMIUM: { label: "Premium", color: "#e63946" },
  UNLIMITED: { label: "Unlimited", color: "#f4a261" },
  EXCLUSIVE: { label: "Exclusive", color: "#c77dff" },
};

export function LicenseCard({ license, beatId, isPopular }: LicenseCardProps) {
  const tier = TIER_LABELS[license.type] ?? { label: license.type, color: "#a0a0a0" };

  return (
    <div
      className={`relative flex flex-col bg-[#111111] border rounded-xl p-6 transition-all duration-200 ${
        isPopular
          ? "border-[#e63946] shadow-[0_0_30px_rgba(230,57,70,0.12)]"
          : "border-[#222222] hover:border-[#333333]"
      }`}
    >
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#e63946] text-white text-xs font-bold px-3 py-1 rounded-full tracking-wide">
          MOST POPULAR
        </div>
      )}

      {/* Tier */}
      <div
        className="text-xs font-bold uppercase tracking-widest mb-3"
        style={{ color: tier.color }}
      >
        {tier.label}
      </div>

      {/* Price */}
      <div className="text-3xl font-black text-white mb-1">
        {formatPrice(license.price)}
      </div>
      <p className="text-xs text-[#555555] mb-6">one-time payment</p>

      {/* Features */}
      <ul className="space-y-3 mb-8 flex-1">
        {license.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-[#a0a0a0]">
            <Check
              size={14}
              className="flex-shrink-0 mt-0.5"
              style={{ color: tier.color }}
            />
            {feature}
          </li>
        ))}
      </ul>

      <CheckoutButton
        beatId={beatId}
        licenseId={license.id}
        label={`Get ${tier.label} License`}
        isPrimary={isPopular}
      />
    </div>
  );
}
