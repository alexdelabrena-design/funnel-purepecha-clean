"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, Plus, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import { FunnelChart, Funnel, Tooltip, LabelList, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

/*********************************
 * Minimal UI kit (no shadcn/ui)
 *********************************/
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

function Card({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={cx("rounded-2xl border bg-white", className)}>{children}</div>;
}
function CardHeader({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={cx("p-4 border-b", className)}>{children}</div>;
}
function CardTitle({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <h3 className={cx("font-semibold", className)}>{children}</h3>;
}
function CardContent({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={cx("p-4", className)}>{children}</div>;
}

function Button(
  { className, children, variant = "default", size = "default", ...props }:
  React.PropsWithChildren<{ className?: string; variant?: "default" | "secondary" | "outline" | "destructive"; size?: "default" | "icon" } & React.ButtonHTMLAttributes<HTMLButtonElement>>
) {
  const base = "inline-flex items-center justify-center rounded-2xl text-sm font-medium transition active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: Record<string, string> = {
    default: "bg-gray-900 text-white hover:bg-gray-800",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
    outline: "border bg-transparent hover:bg-gray-50",
    destructive: "bg-red-600 text-white hover:bg-red-700",
  };
  const sizes: Record<string, string> = {
    default: "h-10 px-4",
    icon: "h-10 w-10",
  };
  return (
    <button className={cx(base, variants[variant], sizes[size], className)} {...props}>{children}</button>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx("h-10 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 ring-gray-300", props.className)} />;
}
function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx("w-full rounded-xl border p-3 text-sm outline-none focus:ring-2 ring-gray-300 min-h-[80px]", props.className)} />;
}
function Label({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <label className={cx("text-sm font-medium text-gray-800", className)}>{children}</label>;
}
function Switch({ checked, onCheckedChange }: { checked?: boolean; onCheckedChange?: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange?.(!checked)}
      className={cx(
        "relative inline-flex h-6 w-10 items-center rounded-full transition",
        checked ? "bg-gray-900" : "bg-gray-300"
      )}
      aria-pressed={!!checked}
    >
      <span
        className={cx(
          "inline-block h-5 w-5 transform rounded-full bg-white transition",
          checked ? "translate-x-5" : "translate-x-1"
        )}
      />
    </button>
  );
}

function Badge({ children, variant = "secondary", className = "" }: React.PropsWithChildren<{ variant?: "secondary" | "outline" | "destructive"; className?: string }>) {
  const variants: Record<string, string> = {
    secondary: "bg-gray-100 text-gray-800",
    outline: "border border-gray-300 text-gray-700",
    destructive: "bg-red-100 text-red-700",
  };
  return <span className={cx("px-2 py-1 text-xs font-semibold rounded", variants[variant], className)}>{children}</span>;
}

/** Tabs (compound components) */
const TabsCtx = createContext<{ value: string; set: (v: string) => void } | null>(null);
function Tabs({ defaultValue, className, children }: React.PropsWithChildren<{ defaultValue: string; className?: string }>) {
  const [value, setValue] = useState(defaultValue);
  return (
    <TabsCtx.Provider value={{ value, set: setValue }}>
      <div className={className}>{children}</div>
    </TabsCtx.Provider>
  );
}
function TabsList({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={cx("inline-grid gap-2 rounded-2xl border p-1", className)}>{children}</div>;
}
function TabsTrigger({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useContext(TabsCtx)!;
  const active = ctx.value === value;
  return (
    <button
      type="button"
      onClick={() => ctx.set(value)}
      className={cx(
        "px-4 py-2 text-sm rounded-xl",
        active ? "bg-gray-900 text-white" : "hover:bg-gray-100 text-gray-800"
      )}
    >
      {children}
    </button>
  );
}
function TabsContent({ value, className, children }: React.PropsWithChildren<{ value: string; className?: string }>) {
  const ctx = useContext(TabsCtx)!;
  if (ctx.value !== value) return null;
  return <div className={className}>{children}</div>;
}

/*********************************
 * App logic
 *********************************/

const uuid = () =>
  typeof crypto !== "undefined" && (crypto as any).randomUUID
    ? (crypto as any).randomUUID()
    : `id_${Math.random().toString(36).slice(2)}`;

const DEFAULT_TEMPLATE = () => ([
  { id: uuid(), name: "Lead", owner: "SDR/Hunter", entryCriteria: "Contacto obtenido (web, feria, referral). Datos mínimos: empresa, contacto, correo/teléfono.", exitCriteria: "Contacto validado y agendado primer acercamiento.", slaDays: 2, targetConv: 0.35, notes: "Listas de prospectos por industria: lácteos, food service, panificación, export." },
  { id: uuid(), name: "Discovery / Calificado", owner: "SDR → AE (Closer)", entryCriteria: "Reunión de calificación realizada (BANT/NEAT)", exitCriteria: "Necesidad explícita + fit técnico/logístico.", slaDays: 5, targetConv: 0.6, notes: "Validar specs: fruta, formato, inocuidad, volumen, lead time." },
  { id: uuid(), name: "Cotización / Muestra", owner: "Soporte Comercial + Calidad", entryCriteria: "Ficha técnica enviada / muestra enviada", exitCriteria: "Feedback técnico y de precio recibido", slaDays: 7, targetConv: 0.5, notes: "Usar lista de precios y costos actualizados; condiciones de entrega." },
  { id: uuid(), name: "Negociación", owner: "AE (Closer)", entryCriteria: "POC o términos avanzados de precio/plazo", exitCriteria: "Orden de compra / contrato marco", slaDays: 10, targetConv: 0.55, notes: "Definir plazos de pago, mínimos, programaciones." },
  { id: uuid(), name: "Piloto / 1er Pedido", owner: "Operaciones + AE", entryCriteria: "OC emitida y programación de producción", exitCriteria: "Entrega y aceptación", slaDays: 14, targetConv: 0.9, notes: "Asegurar specs, QA y logística; feedback post-entrega." },
  { id: uuid(), name: "Cliente Activo", owner: "Account Manager", entryCriteria: "2+ pedidos en 90 días", exitCriteria: "N/A", slaDays: 0, targetConv: 1, notes: "Plan de crecimiento, forecast trimestral y plan de surtido." },
  { id: uuid(), name: "Reorden / Expansión", owner: "Account Manager", entryCriteria: "Pedidos recurrentes", exitCriteria: "Upsell/cross-sell logrado", slaDays: 0, targetConv: 0.7, notes: "Nuevas líneas (bases yogurt, IQF, mermeladas), sectores y SKUs." }
]);

const ROLES = ["SDR/Hunter", "AE (Closer)", "Account Manager", "Soporte Comercial", "Calidad", "Operaciones"];

const currency = (n: any) => (Number.isFinite(Number(n)) ? Number(n).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }) : "—");
const percent = (p: any) => (Number.isFinite(Number(p)) ? `${(Number(p) * 100).toFixed(1)}%` : "—");
const STORAGE_KEY = "gp_funnel_designer_v1";

export default function Page() {
  const [name, setName] = useState("Funnel Comercial B2B – Grupo Purépecha");
  const [desc, setDesc] = useState("Diseña y analiza el proceso comercial. Define etapas, responsables y métricas para blindar la cartera.");
  const [stages, setStages] = useState(DEFAULT_TEMPLATE());
  const [data, setData] = useState({ timeframe: "Últimos 90 días", stageCounts: {} as Record<string, number>, avgDealSize: 85000, stageProb: {} as Record<string, number>, cycleDays: 45, includeWeighted: true });

  // Cargar de localStorage (solo cliente)
  useEffect(() => {
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setName(parsed.name ?? name);
        setDesc(parsed.desc ?? desc);
        setStages(parsed.stages?.length ? parsed.stages : stages);
        setData((d) => ({ ...d, ...(parsed.data || {}) }));
      } catch (e) {
        console.warn("Failed to parse saved funnel", e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, desc, stages, data }));
  }, [name, desc, stages, data]);

  const metrics = useMemo(() => {
    const rows = stages.map((s: any, idx: number) => {
      const count = Number((data.stageCounts as any)[s.id] ?? 0);
      const prev = stages[idx - 1];
      const prevCount = prev ? Number((data.stageCounts as any)[prev.id] ?? 0) : count;
      const conv = prev ? (prevCount ? count / prevCount : 0) : 1;
      const prob = (data.stageProb as any)[s.id] ?? s.targetConv ?? 0.5;
      const weighted = (count || 0) * (data.avgDealSize || 0) * (prob || 0);
      return { s, idx, count, conv, weighted, prob };
    });
    const totalLeads = rows.length ? rows[0].count : 0;
    const last = rows.length ? rows[rows.length - 1] : undefined;
    const totalDeals = last ? last.count : 0;
    const overallConv = totalLeads ? totalDeals / totalLeads : 0;
    const pipelineWeighted = rows.reduce((acc: number, r: any) => acc + (r.weighted || 0), 0);
    return { rows, totalLeads, totalDeals, overallConv, pipelineWeighted };
  }, [stages, data.stageCounts, data.avgDealSize, data.stageProb]);

  const addStage = () => setStages((prev: any[]) => [...prev, { id: uuid(), name: `Nueva etapa ${prev.length + 1}`, owner: "SDR/Hunter", entryCriteria: "", exitCriteria: "", slaDays: 3, targetConv: 0.5, notes: "" }]);
  const removeStage = (id: string) => setStages(stages.filter((s: any) => s.id !== id));
  const moveStage = (index: number, dir: number) => {
    const target = index + dir;
    if (target < 0 || target >= stages.length) return;
    const next = [...stages];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setStages(next as any);
  };
  const resetTemplate = () => setStages(DEFAULT_TEMPLATE());

  const exportJSON = () => {
    const payload = { name, desc, stages, data, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `funnel_purepecha_${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const exportCSV = () => {
    const headers = ["index","stage","owner","count","conv_from_prev","probability","weighted_value_MXN"];
    const lines = [headers.join(",")];
    (metrics.rows as any[]).forEach((r: any) => {
      lines.push([r.idx, `"${r.s.name}"`, `"${r.s.owner}"`, r.count, r.conv.toFixed(4), (r.prob ?? 0).toFixed(4), Math.round(r.weighted || 0)].join(","));
    });
    lines.push(["","TOTAL","",metrics.totalDeals,"overall",metrics.overallConv.toFixed(4),Math.round(metrics.pipelineWeighted)].join(","));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `funnel_purepecha_${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const fileRef = useRef<HTMLInputElement | null>(null);
  const importJSON = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String((e.target as any).result));
        if (parsed.name) setName(parsed.name);
        if (parsed.desc) setDesc(parsed.desc);
        if (Array.isArray(parsed.stages)) setStages(parsed.stages);
        if (parsed.data) setData((d) => ({ ...d, ...parsed.data }));
      } catch {
        alert("Archivo inválido");
      }
    };
    reader.readAsText(file);
  };

  const setStageField = (id: string, key: string, value: any) => setStages((prev: any[]) => prev.map((s) => (s.id === id ? { ...s, [key]: value } : s)));
  const setCount = (id: string, value: number) => setData((d) => ({ ...d, stageCounts: { ...(d.stageCounts as any), [id]: value } }));
  const setProb = (id: string, value: number) => setData((d) => ({ ...d, stageProb: { ...(d.stageProb as any), [id]: value } }));

  const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#8dd1e1", "#d0ed57", "#a4de6c", "#d885a3"];

  // -------- Tests (sanity) --------
  function computeMetricsLocal(stagesL: any[], dataL: any) {
    const rows = stagesL.map((s, idx) => {
      const count = Number(dataL.stageCounts[s.id] ?? 0);
      const prev = stagesL[idx - 1];
      const prevCount = prev ? Number(dataL.stageCounts[prev.id] ?? 0) : count;
      const conv = prev ? (prevCount ? count / prevCount : 0) : 1;
      const prob = dataL.stageProb[s.id] ?? s.targetConv ?? 0.5;
      const weighted = count * (dataL.avgDealSize || 0) * prob;
      return { s, idx, count, conv, prob, weighted };
    });
    const totalLeads = rows.length ? rows[0].count : 0;
    const totalDeals = rows.length ? rows[rows.length - 1].count : 0;
    const overallConv = totalLeads ? totalDeals / totalLeads : 0;
    const pipelineWeighted = rows.reduce((a: number, r: any) => a + r.weighted, 0);
    return { rows, totalLeads, totalDeals, overallConv, pipelineWeighted };
  }
  const testResults = useMemo(() => {
    const s1 = { id: "A", name: "S1", targetConv: 0.3 }, s2 = { id: "B", name: "S2", targetConv: 0.5 }, s3 = { id: "C", name: "S3", targetConv: 1 };
    const stagesT = [s1, s2, s3];
    const dataT = { stageCounts: { A: 100, B: 60, C: 30 }, stageProb: { A: 0.3, B: 0.5, C: 1 }, avgDealSize: 100 };
    const m = computeMetricsLocal(stagesT, dataT);
    const approx = (a: number, b: number) => Math.abs(a - b) < 1e-9;
    return [
      { name: "Stage 0 conversion is 1", pass: approx(m.rows[0].conv, 1), details: `got=${m.rows[0].conv}` },
      { name: "Stage 1 conversion = 60/100", pass: approx(m.rows[1].conv, 0.6), details: `got=${m.rows[1].conv}` },
      { name: "Stage 2 conversion = 30/60", pass: approx(m.rows[2].conv, 0.5), details: `got=${m.rows[2].conv}` },
      { name: "Overall conversion = 30/100", pass: approx(m.overallConv, 0.3), details: `got=${m.overallConv}` },
      { name: "Weighted pipeline = Σ(count*ticket*prob)", pass: approx(m.pipelineWeighted, 9000), details: `got=${m.pipelineWeighted}` },
    ];
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{name}</h1>
            <p className="text-sm text-gray-600">{desc}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="secondary" onClick={resetTemplate} title="Cargar plantilla B2B">
              <RefreshCw className="w-4 h-4 mr-2" /> Plantilla B2B
            </Button>
            <Button variant="secondary" onClick={exportCSV} title="Exportar CSV">
              <Download className="w-4 h-4 mr-2" /> CSV
            </Button>
            <Button variant="secondary" onClick={exportJSON} title="Exportar JSON">
              <Save className="w-4 h-4 mr-2" /> JSON
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} title="Importar JSON">
              <Upload className="w-4 h-4 mr-2" /> Importar
            </Button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => importJSON(e.target.files?.[0] || null)} />
          </div>
        </header>

        {/* Settings */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Configuración general</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Timeframe</Label>
              <Input value={data.timeframe} onChange={(e) => setData({ ...data, timeframe: (e.target as any).value })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Descripción</Label>
              <Textarea value={desc} onChange={(e) => setDesc((e.target as any).value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ticket promedio (MXN)</Label>
                <Input type="number" value={data.avgDealSize} onChange={(e) => setData({ ...data, avgDealSize: Number((e.target as any).value) })} />
              </div>
              <div className="space-y-2 flex items-end gap-3">
                <div className="space-y-2 w-full">
                  <Label>Ciclo de venta (días)</Label>
                  <Input type="number" value={data.cycleDays} onChange={(e) => setData({ ...data, cycleDays: Number((e.target as any).value) })} />
                </div>
                <div className="flex items-center gap-2 pb-1">
                  <Switch checked={data.includeWeighted} onCheckedChange={(v) => setData({ ...data, includeWeighted: v })} />
                  <span className="text-sm text-gray-700">Usar valor ponderado</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="stages" className="w-full">
          <TabsList className="grid grid-cols-5 md:w-[800px]">
            <TabsTrigger value="stages">Etapas</TabsTrigger>
            <TabsTrigger value="numbers">Números</TabsTrigger>
            <TabsTrigger value="visuals">Visualizaciones</TabsTrigger>
            <TabsTrigger value="roles">Roles & Controles</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
          </TabsList>

          {/* Stage Designer */}
          <TabsContent value="stages" className="mt-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-semibold">Diseño de etapas</h2>
              <Button onClick={addStage}><Plus className="w-4 h-4 mr-2"/>Añadir etapa</Button>
            </div>
            <div className="grid gap-4">
              {stages.map((s: any, idx: number) => (
                <Card key={s.id} className="shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Badge variant="secondary">{idx + 1}</Badge>
                      {s.name}
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => moveStage(idx, -1)} title="Subir">
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => moveStage(idx, +1)} title="Bajar">
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => removeStage(s.id)} title="Eliminar">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label>Nombre</Label>
                      <Input value={s.name} onChange={(e) => setStageField(s.id, "name", (e.target as any).value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Responsable (rol)</Label>
                      <select className="w-full border rounded-xl h-10 px-3" value={s.owner} onChange={(e) => setStageField(s.id, "owner", (e.target as any).value)}>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>SLA (días)</Label>
                      <Input type="number" value={s.slaDays} onChange={(e) => setStageField(s.id, "slaDays", Number((e.target as any).value))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Meta de conversión</Label>
                      <Input type="number" step="0.01" value={s.targetConv} onChange={(e) => setStageField(s.id, "targetConv", Number((e.target as any).value))} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Criterio de entrada</Label>
                      <Textarea value={s.entryCriteria} onChange={(e) => setStageField(s.id, "entryCriteria", (e.target as any).value)} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Criterio de salida</Label>
                      <Textarea value={s.exitCriteria} onChange={(e) => setStageField(s.id, "exitCriteria", (e.target as any).value)} />
                    </div>
                    <div className="space-y-2 md:col-span-4">
                      <Label>Notas</Label>
                      <Textarea value={s.notes} onChange={(e) => setStageField(s.id, "notes", (e.target as any).value)} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Numbers */}
          <TabsContent value="numbers" className="mt-4">
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="shadow-sm md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Ingresar números por etapa</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {stages.map((s: any, idx: number) => (
                    <div key={s.id} className="grid grid-cols-2 md:grid-cols-6 items-end gap-3 border-b pb-4">
                      <div className="md:col-span-2">
                        <Label>Etapa {idx + 1}</Label>
                        <div className="text-sm font-medium">{s.name}</div>
                        <div className="text-xs text-gray-500">{s.owner}</div>
                      </div>
                      <div>
                        <Label>Cantidad</Label>
                        <Input type="number" value={(data.stageCounts as any)[s.id] ?? ""} onChange={(e) => setCount(s.id, Number((e.target as any).value))} placeholder="0" />
                      </div>
                      <div>
                        <Label>Probabilidad</Label>
                        <Input type="number" step="0.01" value={(data.stageProb as any)[s.id] ?? s.targetConv ?? ""} onChange={(e) => setProb(s.id, Number((e.target as any).value))} />
                        <p className="text-xs text-gray-500 mt-1">Meta {percent(s.targetConv)}</p>
                      </div>
                      <div className="md:col-span-2">
                        <div className="text-xs text-gray-500">Ponderado</div>
                        <div className="text-base font-semibold">{currency(((data.stageCounts as any)[s.id] || 0) * (data.avgDealSize || 0) * ((data.stageProb as any)[s.id] ?? s.targetConv ?? 0))}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Resumen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between"><span>Leads iniciales</span><strong>{(metrics as any).totalLeads}</strong></div>
                  <div className="flex items-center justify-between"><span>Oportunidades ganadas</span><strong>{(metrics as any).totalDeals}</strong></div>
                  <div className="flex items-center justify-between"><span>Conversión total</span><strong>{percent((metrics as any).overallConv)}</strong></div>
                  <div className="flex items-center justify-between"><span>Pipeline ponderado</span><strong>{currency((metrics as any).pipelineWeighted)}</strong></div>
                  <div className="flex items-center justify-between"><span>Ciclo promedio (días)</span><strong>{data.cycleDays}</strong></div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Visuals */}
          <TabsContent value="visuals" className="mt-4">
            <div className="grid lg:grid-cols-2 gap-4">
              <Card className="shadow-sm h-[420px]">
                <CardHeader>
                  <CardTitle className="text-lg">Funnel</CardTitle>
                </CardHeader>
                <CardContent className="h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <FunnelChart>
                      <Tooltip formatter={(v: any) => Math.round(Number(v))} />
                      <Funnel dataKey="count" data={(metrics as any).rows.map((r: any, i: number) => ({ name: r.s.name, count: r.count, fill: COLORS[i % COLORS.length] }))}>
                        <LabelList position="right" fill="#111827" stroke="none" dataKey="name" />
                        <LabelList position="inside" fill="#fff" stroke="none" dataKey="count" />
                      </Funnel>
                    </FunnelChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-sm h-[420px]">
                <CardHeader>
                  <CardTitle className="text-lg">Distribución por rol</CardTitle>
                </CardHeader>
                <CardContent className="h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie dataKey="value" nameKey="name" data={ROLES.map((r) => ({ name: r, value: (stages as any).filter((s: any) => s.owner === r).length }))}>
                        {ROLES.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-sm lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Tabla de conversión</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left border-b">
                          <th className="py-2 pr-3">#</th>
                          <th className="py-2 pr-3">Etapa</th>
                          <th className="py-2 pr-3">Responsable</th>
                          <th className="py-2 pr-3">Cantidad</th>
                          <th className="py-2 pr-3">Conv. desde previa</th>
                          <th className="py-2 pr-3">Probabilidad</th>
                          <th className="py-2 pr-3">Ponderado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(metrics as any).rows.map((r: any) => (
                          <tr key={r.s.id} className="border-b">
                            <td className="py-2 pr-3">{r.idx + 1}</td>
                            <td className="py-2 pr-3 font-medium">{r.s.name}</td>
                            <td className="py-2 pr-3">{r.s.owner}</td>
                            <td className="py-2 pr-3">{r.count}</td>
                            <td className="py-2 pr-3">{percent(r.conv)}</td>
                            <td className="py-2 pr-3">{percent(r.prob)}</td>
                            <td className="py-2 pr-3">{currency(r.weighted)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td colSpan={3} className="py-2 pr-3 text-right font-semibold">Totales</td>
                          <td className="py-2 pr-3 font-semibold">{(metrics as any).totalDeals}</td>
                          <td className="py-2 pr-3 font-semibold">{percent((metrics as any).overallConv)}</td>
                          <td className="py-2 pr-3">—</td>
                          <td className="py-2 pr-3 font-semibold">{currency((metrics as any).pipelineWeighted)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Roles & Controls */}
          <TabsContent value="roles" className="mt-4">
            <div className="grid lg:grid-cols-2 gap-4">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Mapa de roles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left border-b">
                          <th className="py-2 pr-3">Rol</th>
                          <th className="py-2 pr-3"># Etapas</th>
                          <th className="py-2 pr-3">Etapas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ROLES.map((r) => {
                          const owned = (stages as any).map((s: any, idx: number) => ({ idx, s })).filter((x: any) => x.s.owner === r);
                          return (
                            <tr key={r} className="border-b">
                              <td className="py-2 pr-3 font-medium">{r}</td>
                              <td className="py-2 pr-3">{owned.length}</td>
                              <td className="py-2 pr-3">{owned.map((x: any) => `${x.idx + 1}. ${x.s.name}`).join(" • ") || "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Controles para blindar cartera</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">1</Badge>
                    <p><strong>Separación de funciones:</strong> SDR/Hunter (prospecta), AE (cierra), AM (postventa). El acceso a datos de clientes se limita por rol.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">2</Badge>
                    <p><strong>CRM obligatorio:</strong> oportunidades con campos mínimos (contacto, etapa, próximo paso, fecha compromiso). Reportes semanales.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">3</Badge>
                    <p><strong>Gate de aprobación:</strong> descuentos &gt; 5% y plazos &gt; 30 días requieren autorización de Dirección/Finanzas.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">4</Badge>
                    <p><strong>Asignación por cuentas:</strong> key accounts bajo AM; rotación planificada y registros compartidos para evitar concentración.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">5</Badge>
                    <p><strong>Checklist de traspaso:</strong> al mover de etapa, validación de entry/exit criteria para mantener calidad del pipeline.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Checklist de datos para el modelo financiero</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Precio por SKU y lista de costos (materia prima, empaque, logística).</li>
                    <li>Plazos y condiciones por proveedor (cuestionario de proveedores).</li>
                    <li>Volúmenes mensuales por cliente y forecast trimestral.</li>
                    <li>Gastos comerciales: sueldos, comisiones, viáticos, ferias.</li>
                    <li>Ciclo de conversión de efectivo: DSO, DPO, inventario (días).</li>
                    <li>Supuestos de crecimiento por sector (lácteos, food service, panificación, export).</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tests */}
          <TabsContent value="tests" className="mt-4">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Pruebas unitarias básicas del embudo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>Estos tests verifican la lógica de conversión y el cálculo del pipeline ponderado con datos sintéticos.</p>
                <div className="overflow-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left border-b">
                        <th className="py-2 pr-3">Caso</th>
                        <th className="py-2 pr-3">Resultado</th>
                        <th className="py-2 pr-3">Detalles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testResults.map((t: any, i: number) => (
                        <tr key={i} className="border-b">
                          <td className="py-2 pr-3">{t.name}</td>
                          <td className="py-2 pr-3">{t.pass ? (<Badge>OK</Badge>) : (<Badge variant="destructive">Falla</Badge>)}</td>
                          <td className="py-2 pr-3">{t.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-xs text-gray-500 pt-4">
          <p>Tip: puedes exportar JSON para compartir el diseño y re-importarlo en otra sesión.</p>
        </div>
      </div>
    </div>
  );
}
