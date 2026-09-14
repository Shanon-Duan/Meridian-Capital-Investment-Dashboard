import { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Database,
  FileClock,
  Info,
  LockKeyhole,
  Radio,
  RefreshCw,
  ServerCog,
  ShieldCheck,
  TicketPlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type MonitorState = "live" | "degraded" | "critical";
type NodeId = "reference" | "stream" | "validation" | "engine";

type LineageNode = {
  id: NodeId;
  title: string;
  shortTitle: string;
  owner: string;
  classification: string;
  schema: string;
  nodeId: string;
  description: string;
  fields: string[];
};

const nodes: LineageNode[] = [
  {
    id: "reference",
    title: "Golden Patient Reference",
    shortTitle: "Reference Data",
    owner: "Enterprise Data Stewardship",
    classification: "Restricted · PHI",
    schema: "patient-ref v12.4",
    nodeId: "SRC-GPR-01",
    description: "Curated identity, medication, encounter, and care-team reference snapshot.",
    fields: ["patient_id: uuid", "medication_code: string", "effective_at: timestamp"],
  },
  {
    id: "stream",
    title: "Kafka Clinical Event Stream",
    shortTitle: "Kafka Ingestion",
    owner: "Clinical Platform SRE",
    classification: "Restricted · Encrypted",
    schema: "clinical-event v3.1",
    nodeId: "STR-CTPD-07",
    description: "Partitioned event stream carrying observations, medication updates, and symptoms.",
    fields: ["event_id: uuid", "event_type: enum", "observed_at: timestamp"],
  },
  {
    id: "validation",
    title: "Schema & Quality Gate",
    shortTitle: "Quality Gate",
    owner: "Data Reliability Engineering",
    classification: "Internal Control",
    schema: "contract v3.1",
    nodeId: "VAL-SCHEMA-03",
    description: "Validates schema compatibility, required fields, lineage signatures, and null thresholds.",
    fields: ["schema_hash: sha256", "null_rate: decimal", "validation_status: enum"],
  },
  {
    id: "engine",
    title: "Care Risk Engine v4",
    shortTitle: "Risk Engine",
    owner: "Clinical Risk Analytics",
    classification: "Restricted · Derived",
    schema: "risk-input v4.8",
    nodeId: "ENG-RISK-04",
    description: "Consumes validated patient events for risk scoring and longitudinal baseline comparison.",
    fields: ["risk_score: decimal", "baseline_delta: decimal", "model_version: string"],
  },
];

const stateConfig = {
  live: {
    label: "Live",
    detail: "Stream healthy",
    Icon: CheckCircle2,
    tone: "text-success",
    surface: "border-success/40 bg-success/10",
    latencyBase: 42,
  },
  degraded: {
    label: "Degraded",
    detail: "Cached fallback active",
    Icon: AlertTriangle,
    tone: "text-warning",
    surface: "border-warning/45 bg-warning/10",
    latencyBase: 2840,
  },
  critical: {
    label: "Critical",
    detail: "Schema mismatch",
    Icon: AlertOctagon,
    tone: "text-destructive",
    surface: "border-destructive/50 bg-destructive/10",
    latencyBase: 0,
  },
} as const;

function latencyLabel(state: MonitorState, latency: number) {
  if (state === "critical") return "Unavailable";
  return latency >= 1000 ? `${(latency / 1000).toFixed(2)}s` : `${latency}ms`;
}

export function DataFreshnessMonitor() {
  const [state, setState] = useState<MonitorState>("live");
  const [latency, setLatency] = useState(42);
  const [selectedNode, setSelectedNode] = useState<LineageNode>(nodes[1]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const config = stateConfig[state];

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (state === "critical") return;
      const variance = state === "live" ? 7 : 260;
      setLatency(Math.max(1, stateConfig[state].latencyBase + Math.floor(Math.random() * variance * 2) - variance));
    }, 2200);
    return () => window.clearInterval(interval);
  }, [state]);

  const timestamp = useMemo(() => new Date().toISOString().slice(11, 19), [state, ticketId, refreshing]);

  const changeState = (next: MonitorState) => {
    setState(next);
    setLatency(stateConfig[next].latencyBase);
    setTicketId(null);
  };

  const openNode = (node: LineageNode) => {
    setSelectedNode(node);
    setDrawerOpen(true);
  };

  const forceRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      changeState("live");
      setLatency(36);
      setRefreshing(false);
    }, 900);
  };

  const createIncident = () => {
    setTicketId(`DIN-${new Date().getUTCFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`);
  };

  return (
    <section aria-labelledby="freshness-monitor-title" className="mb-8 overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <div className={`border-b px-4 py-3 sm:px-5 ${config.surface}`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <config.Icon className={`h-5 w-5 shrink-0 ${config.tone}`} aria-hidden="true" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={`text-xs font-bold uppercase ${config.tone}`}>{config.label} feed</span>
                <span className="text-xs text-muted-foreground">Clinical Trade & Position Data</span>
              </div>
              <p id="freshness-monitor-title" className="truncate text-sm font-semibold text-foreground">Streaming Data Lineage & Freshness Monitor</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-muted-foreground" aria-live="polite" aria-atomic="true">
            <span className="font-mono">Latency: <strong className={config.tone}>{latencyLabel(state, latency)}</strong></span>
            <span className="font-mono">Schema: <strong className="text-foreground">v3.1</strong></span>
            <span className="inline-flex items-center gap-1.5"><CircleDot className={`h-3.5 w-3.5 ${config.tone}`} />{config.detail}</span>
            <Button variant="ghost" size="icon" onClick={() => setDrawerOpen(true)} className="min-h-12 min-w-12" aria-label="Inspect full data lineage">
              <Info />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid border-b border-border md:grid-cols-[1fr_auto]">
        <dl className="grid gap-3 px-4 py-3 text-[11px] sm:grid-cols-3 sm:px-5">
          <div><dt className="text-muted-foreground">Source</dt><dd className="mt-0.5 font-mono font-medium text-foreground">Kafka-Cluster-US-East</dd></div>
          <div><dt className="text-muted-foreground">Audit trail</dt><dd className="mt-0.5 font-mono font-medium text-foreground">#884920-F</dd></div>
          <div><dt className="text-muted-foreground">Last verified</dt><dd className="mt-0.5 font-mono font-medium text-foreground">{timestamp} UTC</dd></div>
        </dl>
        <div className="flex border-t border-border p-2 md:border-l md:border-t-0" aria-label="Preview monitor state">
          {(["live", "degraded", "critical"] as MonitorState[]).map((item) => (
            <Button
              key={item}
              type="button"
              variant={state === item ? "secondary" : "ghost"}
              onClick={() => changeState(item)}
              aria-pressed={state === item}
              className="min-h-12 flex-1 px-3 text-xs capitalize md:flex-none"
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Upstream data pipeline lineage</h2>
          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">4 nodes · prod-us-east-1</span>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
          {nodes.map((node, index) => {
            const Icon = node.id === "reference" ? Database : node.id === "stream" ? Radio : node.id === "validation" ? ShieldCheck : ServerCog;
            const nodeCritical = state === "critical" && node.id === "validation";
            const nodeDegraded = state === "degraded" && node.id === "stream";
            const statusText = nodeCritical ? "Mismatch" : nodeDegraded ? "Delayed" : node.id === "engine" ? "Processing" : node.id === "reference" ? "Refreshed 2m ago" : "Verified";
            return (
              <div key={node.id} className="contents">
                <button
                  type="button"
                  onClick={() => openNode(node)}
                  className={`min-h-24 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${nodeCritical ? "border-destructive/60 bg-destructive/10" : nodeDegraded ? "border-warning/60 bg-warning/10" : "border-border bg-background hover:border-ring/60"}`}
                  aria-label={`Inspect ${node.title}, status ${statusText}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <Icon className={`h-4 w-4 ${nodeCritical ? "text-destructive" : nodeDegraded ? "text-warning" : "text-primary"}`} aria-hidden="true" />
                    <Info className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </span>
                  <span className="mt-3 block text-xs font-semibold text-foreground">{node.shortTitle}</span>
                  <span className={`mt-1 block text-[11px] font-medium ${nodeCritical ? "text-destructive" : nodeDegraded ? "text-warning" : "text-muted-foreground"}`}>{statusText}</span>
                </button>
                {index < nodes.length - 1 && (
                  <div className="grid place-items-center text-muted-foreground" aria-hidden="true">
                    <ArrowDown className="h-4 w-4 lg:hidden" />
                    <ArrowRight className="hidden h-4 w-4 lg:block" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {state !== "live" && (
        <div className={`border-t px-4 py-4 sm:px-5 ${config.surface}`} aria-live={state === "critical" ? "assertive" : "polite"}>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3">
              <config.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.tone}`} aria-hidden="true" />
              <div>
                <p className={`text-xs font-bold uppercase ${config.tone}`}>{state === "critical" ? "Processing blocked" : "Data quality notice"}</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground">
                  {state === "critical"
                    ? "Incoming clinical-event v3.2 does not match the approved v3.1 contract. Downstream calculations are locked."
                    : "Batch reference sync is delayed by 4 minutes. Calculations are using cached snapshot [18:00:00 UTC]."}
                </p>
                {ticketId && <p className="mt-2 font-mono text-[11px] font-semibold text-foreground" role="status">Incident created: {ticketId}</p>}
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" onClick={() => openNode(state === "critical" ? nodes[2] : nodes[1])} className="min-h-12 text-xs">
                <FileClock /> View ingestion log
              </Button>
              <Button variant="outline" onClick={forceRefresh} disabled={refreshing || state === "critical"} className="min-h-12 text-xs">
                <RefreshCw className={refreshing ? "animate-spin" : ""} /> {refreshing ? "Refreshing" : "Force refresh"}
              </Button>
              <Button variant="secondary" onClick={createIncident} className="min-h-12 text-xs">
                <TicketPlus /> Create incident
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-border bg-background/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-[11px] text-muted-foreground">DataFreshnessMonitor-v1.8 · Passive telemetry · Updated every 2.2s</p>
        <Button disabled={state === "critical"} className="min-h-12 text-xs">
          {state === "critical" ? <LockKeyhole /> : <ShieldCheck />}
          {state === "critical" ? "Calculation locked" : "Run risk calculation"}
        </Button>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-full overflow-y-auto bg-sidebar p-0 sm:max-w-xl [&>button]:right-3 [&>button]:top-3 [&>button]:grid [&>button]:h-12 [&>button]:w-12 [&>button]:place-items-center">
          <SheetHeader className="border-b border-sidebar-border px-6 py-6 pr-16 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Lineage inspector</p>
            <SheetTitle className="text-xl text-sidebar-foreground">{selectedNode.title}</SheetTitle>
            <SheetDescription>{selectedNode.description}</SheetDescription>
          </SheetHeader>

          <div className="px-6 py-6">
            <div className="mb-6 grid grid-cols-4 gap-2" aria-label="End-to-end lineage overview">
              {nodes.map((node, index) => (
                <button key={node.id} type="button" onClick={() => setSelectedNode(node)} className={`min-h-16 rounded-md border px-2 py-2 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedNode.id === node.id ? "border-primary bg-primary/15 text-primary" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground"}`}>
                  <span className="block font-mono text-muted-foreground">0{index + 1}</span>
                  {node.shortTitle}
                </button>
              ))}
            </div>

            <dl className="grid gap-px overflow-hidden rounded-md border border-sidebar-border bg-sidebar-border sm:grid-cols-2">
              {[
                ["Node ID", selectedNode.nodeId],
                ["Schema", selectedNode.schema],
                ["Data owner", selectedNode.owner],
                ["Classification", selectedNode.classification],
                ["Environment", "prod-us-east-1"],
                ["Audit trail", "#884920-F"],
              ].map(([term, value]) => (
                <div key={term} className="bg-sidebar p-4">
                  <dt className="text-[11px] text-muted-foreground">{term}</dt>
                  <dd className="mt-1 break-words font-mono text-xs font-medium text-sidebar-foreground">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Schema preview</h3>
              <pre className="mt-3 overflow-x-auto rounded-md border border-sidebar-border bg-background p-4 font-mono text-[11px] leading-6 text-foreground">{`{\n${selectedNode.fields.map((field) => `  ${field}`).join(",\n")}\n}`}</pre>
            </div>

            <div className="mt-6 rounded-md border border-sidebar-border bg-sidebar-accent p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-sidebar-foreground"><Radio className="h-4 w-4 text-primary" /> Raw payload preview</div>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">event_id: evt_884920 · partition: 17 · offset: 92844102 · received_at: {timestamp}Z · payload: [REDACTED]</p>
            </div>

            <Button onClick={createIncident} className="mt-6 min-h-12 w-full">
              <TicketPlus /> Generate data incident ticket
            </Button>
            {ticketId && <p className="mt-3 text-center font-mono text-xs font-semibold text-success" role="status">Created {ticketId}</p>}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}