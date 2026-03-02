"use client";

import { Link } from "@/i18n/routing";
import { useVendors, type Vendor } from "@/hooks/use-vendors";
import type { VendorCategory } from "@junea/database";

const CATEGORY_COLORS: Record<VendorCategory, { bg: string; text: string }> = {
  traiteur: { bg: "#FFF3E0", text: "#E65100" },
  photographe: { bg: "#E3F2FD", text: "#1565C0" },
  videaste: { bg: "#F3E5F5", text: "#7B1FA2" },
  dj: { bg: "#FCE4EC", text: "#C62828" },
  fleuriste: { bg: "#E8F5E9", text: "#2E7D32" },
  lieu: { bg: "#FFF8E1", text: "#F57F17" },
  decoration: { bg: "#FFEBEE", text: "#B71C1C" },
  wedding_planner: { bg: "#E8EAF6", text: "#283593" },
  patissier: { bg: "#FBE9E7", text: "#BF360C" },
  coiffure_maquillage: { bg: "#FCE4EC", text: "#AD1457" },
  animation: { bg: "#E0F7FA", text: "#00695C" },
  transport: { bg: "#ECEFF1", text: "#37474F" },
  papeterie: { bg: "#FFF3E0", text: "#E65100" },
  officiant: { bg: "#F1F8E9", text: "#33691E" },
  autre: { bg: "#F5F5F5", text: "#616161" },
};

function VendorListItem({ vendor }: { vendor: Vendor }) {
  const colors = CATEGORY_COLORS[vendor.category];

  return (
    <div className="flex items-center justify-between rounded-xl border border-[#E5DFD1] bg-white px-4 py-3">
      <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
        {vendor.name}
      </span>
      <span
        className="rounded-full px-3 py-1 text-xs font-medium tracking-[-0.02em]"
        style={{ backgroundColor: colors.bg, color: colors.text }}
      >
        {vendor.category.replace(/_/g, " ")}
      </span>
    </div>
  );
}

export function ContractorsSummary() {
  const { data, isLoading } = useVendors();
  const vendors = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Prestataires
        </h6>
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl border border-[#E5DFD1] bg-cream-50" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
        Prestataires
      </h6>
      {vendors.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-[#E5DFD1] bg-white px-4 py-6 text-center">
          <span className="material-symbols-outlined text-2xl text-neutral-300">
            handshake
          </span>
          <p className="text-xs text-neutral-400">
            Aucun prestataire ajouté
          </p>
          <Link
            href="/vendors"
            className="text-xs font-medium text-neutral-600 underline"
          >
            Ajouter un prestataire
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {vendors.slice(0, 5).map((vendor) => (
            <VendorListItem key={vendor.id} vendor={vendor} />
          ))}
        </div>
      )}
    </div>
  );
}
