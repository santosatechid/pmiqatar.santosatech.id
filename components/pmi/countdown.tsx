"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

export function Countdown({ deadline }: { deadline: string }) {
  const [left, setLeft] = useState(() => parts(new Date(deadline).getTime() - Date.now()));

  useEffect(() => {
    const id = setInterval(() => {
      setLeft(parts(new Date(deadline).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  const units = [
    { label: "HARI", value: pad(left.days) },
    { label: "JAM", value: pad(left.hours) },
    { label: "MENIT", value: pad(left.minutes) },
    { label: "DETIK", value: pad(left.seconds) },
  ];

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-semibold tracking-[1.4px] text-white/60">
        {new Date(deadline).getTime() > Date.now()
          ? "PENDAFTARAN DITUTUP DALAM"
          : "PENDAFTARAN SUDAH DITUTUP"}
      </p>
      <div className="flex items-end gap-4">
        {units.map((unit) => (
          <div key={unit.label} className="flex flex-col gap-0.5">
            <span className="font-display text-[28px] leading-none text-white sm:text-[34px]">
              {unit.value}
            </span>
            <span className="text-[9px] font-semibold tracking-[1px] text-white/55">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
