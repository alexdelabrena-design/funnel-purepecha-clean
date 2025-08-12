import * as React from "react";
export function Switch({ checked, onCheckedChange, className = "" }: {
  checked?: boolean; onCheckedChange?: (v: boolean) => void; className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={!!checked}
      onClick={() => onCheckedChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? "bg-black" : "bg-gray-300"} ${className}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-1"}`} />
    </button>
  );
}
