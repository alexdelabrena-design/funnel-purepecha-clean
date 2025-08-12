import * as React from "react";
type Ctx = { value: string; set: (v: string) => void };
const TabsCtx = React.createContext<Ctx | null>(null);
export function Tabs({ defaultValue, value, onValueChange, className = "", children }:{
  defaultValue?: string; value?: string; onValueChange?: (v: string) => void; className?: string; children: React.ReactNode;
}) {
  const [internal, setInternal] = React.useState(defaultValue || "");
  const val = value ?? internal;
  const set = (v: string) => (onValueChange ? onValueChange(v) : setInternal(v));
  return <TabsCtx.Provider value={{ value: val, set }}><div className={className}>{children}</div></TabsCtx.Provider>;
}
export function TabsList({ children, className = "" }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={`inline-grid gap-2 rounded-md border p-1 ${className}`}>{children}</div>;
}
export function TabsTrigger({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = React.useContext(TabsCtx)!; const active = ctx.value === value || (!ctx.value && value);
  return (
    <button
      type="button"
      onClick={() => ctx.set(value)}
      className={`px-3 py-1 text-sm rounded-md ${active ? "bg-black text-white" : "bg-transparent text-gray-700 hover:bg-gray-100"}`}
    >
      {children}
    </button>
  );
}
export function TabsContent({ value, children, className = "" }: React.PropsWithChildren<{ value: string; className?: string }>) {
  const ctx = React.useContext(TabsCtx)!; if (ctx.value !== value && !(ctx.value === "" && value)) return null;
  return <div className={className}>{children}</div>;
}
