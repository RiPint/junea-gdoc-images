type ResponseCategory = {
  label: string;
  value: number;
  color: string;
};

const responseData: ResponseCategory[] = [
  { label: "OUI", value: 52.1, color: "#FFDC8E" },
  { label: "NON", value: 22.8, color: "#FF696C" },
  { label: "EN ATTENTE", value: 22.8, color: "#FFE0E1" },
  { label: "AUTRE", value: 22.8, color: "#F6F2E9" },
];

type TopResponse = {
  label: string;
  count: string;
  color: string;
};

const topResponses: TopResponse[] = [
  { label: "Amies de la mariée", count: "12/12", color: "#CDEDFF" },
  { label: "Famille du marié", count: "5/25", color: "#FFDC8E" },
  { label: "Famille de la mariée", count: "18/20", color: "#FF696C" },
  { label: "Amis du marié", count: "25/35", color: "#FFE0E1" },
];

function DonutChart({ data }: { data: ResponseCategory[] }) {
  // Calculate angles for each segment
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = -90; // Start from top

  const segments = data.map((item) => {
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    currentAngle += angle;
    return {
      ...item,
      startAngle,
      endAngle: currentAngle,
    };
  });

  function polarToCartesian(
    cx: number,
    cy: number,
    r: number,
    angle: number
  ): { x: number; y: number } {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeArc(
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number
  ): string {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  }

  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      {segments.map((segment, index) => (
        <path
          key={index}
          d={describeArc(60, 60, 45, segment.startAngle, segment.endAngle)}
          fill="none"
          stroke={segment.color}
          strokeWidth="20"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

function LegendItem({ item }: { item: ResponseCategory }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 rounded-lg px-1 py-0.5">
        <div
          className="h-4 w-4 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
          {item.label}
        </span>
      </div>
      <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
        {item.value}%
      </span>
    </div>
  );
}

function TopResponseItem({ item }: { item: TopResponse }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 rounded-lg px-1 py-0.5">
        <div
          className="h-4 w-4 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
          {item.label}
        </span>
      </div>
      <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
        {item.count}
      </span>
    </div>
  );
}

export function ResponseSummary() {
  return (
    <div className="flex flex-1 gap-8">
      {/* Donut Chart Section */}
      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Récapitulatif des réponses
        </h6>
        <div className="flex items-center gap-10 px-5">
          <DonutChart data={responseData} />
          <div className="flex flex-col gap-3">
            {responseData.map((item) => (
              <LegendItem key={item.label} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Vertical Divider */}
      <div className="w-px bg-[#E5DFD1]" />

      {/* Top Responses Section */}
      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Top réponses
        </h6>
        <div className="flex flex-col gap-3">
          {topResponses.map((item) => (
            <TopResponseItem key={item.label} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

