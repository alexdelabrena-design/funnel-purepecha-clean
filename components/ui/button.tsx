import * as React from "react";
type Variant = "default" | "secondary" | "outline" | "destructive";
type Size = "default" | "icon";
export function Button({
  children, className = "", variant = "default", size = "default", ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors";
  const variants: Record<Variant, string> = {
    default: "bg-black text-white hover:opacity-90",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
    outline: "border border-gray-300 hover:bg-gray-50",
    destructive: "bg-red-600 text-white hover:bg-red-700",
  };
  const sizes: Record<Size, string> = { default: "h-9 px-3", icon: "h-9 w-9 p-0" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
}
