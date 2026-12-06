import { STATUS, type RegistrationStatus } from "@/lib/pmi";

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS[status as RegistrationStatus] ?? {
    label: status,
    className: "bg-[#F4F4F2] text-[#4A4A52]",
  };
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.6px] ${entry.className}`}
    >
      {entry.label.toUpperCase()}
    </span>
  );
}

export function qatarDate(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    timeZone: "Asia/Qatar",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function qatarDateTime(date: Date): string {
  return date.toLocaleString("id-ID", {
    timeZone: "Asia/Qatar",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
