export default function RiskBadge({ level }: { level: string }) {
  const color =
    level === "HIGH"
      ? "bg-red-100 text-red-800 border-red-300"
      : level === "MEDIUM"
      ? "bg-yellow-100 text-yellow-800 border-yellow-300"
      : "bg-green-100 text-green-800 border-green-300";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${color}`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          level === "HIGH"
            ? "bg-red-500"
            : level === "MEDIUM"
            ? "bg-yellow-500"
            : "bg-green-500"
        }`}
      />
      {level} RISK
    </span>
  );
}
