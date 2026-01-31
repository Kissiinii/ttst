"use client";

export default function StatusBadge({ status }: { status: string }) {
  const s = status?.toUpperCase?.() ?? status;

  let cls = "badge";
  if (s === "PENDING") cls = "badge";
  if (s === "ACCEPTED") cls = "badge";
  if (s === "COMPLETED") cls = "badge";
  if (s === "CANCELED") cls = "badge";

  return <span className={cls}>Status: {s}</span>;
}
