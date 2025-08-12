import * as React from "react";
type Variant = "secondary" | "outline" | "destructive" | "default";
export function Badge({ children, variant = "secondary", className = "" }:{
  children: React.ReactNode; variant?: Variant; className?: string;
}) {
  const styles: Record<Variant, string> = {
    default: "bg-black text-white",
    secondary: "bg-gray-100 text-gray-800",
    outline: "border border-gray-300 text-gray-700",
    destructive: "bg-red-100 text-red-700",
  };
  return <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded ${styles[variant]} ${className}`}>{children}</span>;
}
