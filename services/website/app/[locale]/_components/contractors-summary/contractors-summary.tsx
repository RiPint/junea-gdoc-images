type VendorStatus = "waiting_quote" | "contract_to_sign" | "follow_up_needed";

type Vendor = {
  name: string;
  status: VendorStatus;
};

const statusConfig: Record<
  VendorStatus,
  { label: string; bgColor: string; textColor: string }
> = {
  waiting_quote: {
    label: "En attente de devis",
    bgColor: "#F6F2E9",
    textColor: "#58544C",
  },
  contract_to_sign: {
    label: "Contrat à signer",
    bgColor: "#FFF8E1",
    textColor: "#FF9F43",
  },
  follow_up_needed: {
    label: "Relance nécessaire",
    bgColor: "#FFE0E1",
    textColor: "#FF696C",
  },
};

const mockVendors: Vendor[] = [
  { name: "Traiteur Le Gourmet", status: "waiting_quote" },
  { name: "Photographe Studio Pro", status: "contract_to_sign" },
  { name: "Fleuriste Les Roses", status: "follow_up_needed" },
];

function VendorListItem({ vendor }: { vendor: Vendor }) {
  const config = statusConfig[vendor.status];

  return (
    <div className="flex items-center justify-between rounded-xl border border-[#E5DFD1] bg-white px-4 py-3">
      <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
        {vendor.name}
      </span>
      <span
        className="rounded-full px-3 py-1 text-xs font-medium tracking-[-0.02em]"
        style={{ backgroundColor: config.bgColor, color: config.textColor }}
      >
        {config.label}
      </span>
    </div>
  );
}

export function ContractorsSummary() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
        Prestataires bloqués
      </h6>
      <div className="flex flex-col gap-2">
        {mockVendors.map((vendor) => (
          <VendorListItem key={vendor.name} vendor={vendor} />
        ))}
      </div>
    </div>
  );
}
