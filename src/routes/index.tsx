import { createFileRoute } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LineChart,
  Landmark,
  Wallet,
  ShieldCheck,
  BadgeCheck,
  Users,
  FileBarChart,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  AlertTriangle,
  Info,
  CheckCircle2,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Investment Operations Console — Meridian Capital" },
      {
        name: "description",
        content:
          "Monitor ETF exposure, U.S. Treasury bond positions and live operational alerts in one enterprise console.",
      },
      { property: "og:title", content: "Investment Operations Console — Meridian Capital" },
      {
        property: "og:description",
        content: "Monitor ETF exposure, U.S. Treasury bond positions and live operational alerts in one enterprise console.",
      },
    ],
  }),
  component: Dashboard,
});

const nav = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "ETFs", icon: LineChart },
  { label: "U.S. Bonds", icon: Landmark },
  { label: "Portfolios", icon: Wallet },
  { label: "Risk", icon: ShieldCheck },
  { label: "Clients", icon: Users },
  { label: "Reports", icon: FileBarChart },
  { label: "Settings", icon: Settings },
];

type Metric = {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  sub: string;
  compliance?: {
    label: string;
    detail: string;
  };
};

const etfMetrics: Metric[] = [
  {
    label: "AUM — ETF Book",
    value: "$48.24B",
    delta: "+2.14%",
    positive: true,
    sub: "vs prior close",
    compliance: { label: "FDIC Insured", detail: "Cash sweep · Cert #34291" },
  },
  {
    label: "Net Inflows (24h)",
    value: "$312.8M",
    delta: "+18.6%",
    positive: true,
    sub: "412 tickets",
    compliance: { label: "FDIC Insured", detail: "Custody leg · Cert #34291" },
  },
  {
    label: "Avg Spread (bps)",
    value: "3.7",
    delta: "-0.4",
    positive: true,
    sub: "SPY, IVV, VOO basket",
    compliance: { label: "FDIC Insured", detail: "Settlement float" },
  },
];

const bondMetrics: Metric[] = [
  {
    label: "UST Holdings",
    value: "$21.06B",
    delta: "+0.42%",
    positive: true,
    sub: "notional par",
    compliance: { label: "FDIC Insured", detail: "Backed by U.S. Treasury" },
  },
  {
    label: "10Y Yield",
    value: "4.318%",
    delta: "-3.2 bps",
    positive: true,
    sub: "since 09:30 ET",
    compliance: { label: "FDIC Insured", detail: "Reference rate · UST curve" },
  },
  {
    label: "Auction Coverage",
    value: "2.61x",
    delta: "+0.14",
    positive: true,
    sub: "7Y note, today",
    compliance: { label: "FDIC Insured", detail: "Primary dealer clearing" },
  },
];

const alerts = [
  {
    tone: "critical" as const,
    title: "Settlement mismatch — DTCC batch 08:44",
    body: "17 ETF trades pending reconciliation. Ops queue #A-2249.",
    time: "2m ago",
  },
  {
    tone: "warning" as const,
    title: "10Y yield curve steepening",
    body: "2s10s spread widened 6.4 bps in last hour. Review duration hedges.",
    time: "11m ago",
  },
  {
    tone: "info" as const,
    title: "Bloomberg feed reconnected",
    body: "Primary market data feed restored after 42s outage.",
    time: "24m ago",
  },
  {
    tone: "success" as const,
    title: "Compliance sweep passed",
    body: "All 1,284 open positions cleared 4pm pre-close check.",
    time: "38m ago",
  },
  {
    tone: "warning" as const,
    title: "Elevated redemption pressure",
    body: "TLT saw 3.2× avg redemption volume in creation window.",
    time: "1h ago",
  },
  {
    tone: "info" as const,
    title: "Fed minutes scheduled 14:00 ET",
    body: "Risk desk on standby for volatility spike protocol.",
    time: "1h ago",
  },
];

function Dashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <SideNav />
        <div className="flex flex-1 flex-col lg:flex-row">
          <CenterPanel />
          <AlertsPanel />
        </div>
      </div>
    </div>
  );
}

function SideNav() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight">Meridian Capital</p>
          <p className="text-xs text-muted-foreground">Ops Console v4.2</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-2">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Workspace
        </p>
        <ul className="flex flex-col gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <a
                  href="#"
                  aria-current={item.active ? "page" : undefined}
                  className={[
                    "flex min-h-12 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                    item.active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-inner"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
            EM
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Elena Márquez</p>
            <p className="truncate text-xs text-muted-foreground">Head of Trading</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function CenterPanel() {
  return (
    <main className="flex-1 px-8 py-8">
      <header className="flex flex-col gap-4 pb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Overview · Tuesday, Jul 28 2026
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Investment Operations</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex min-h-12 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search tickers, desks, tickets…</span>
          </button>
          <button
            type="button"
            aria-label="View notifications"
            className="grid h-12 w-12 place-items-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="pb-10">
        <SectionHeader
          title="ETF Book"
          caption="Consolidated ETF exposure across the Americas trading desk"
          badge="Live"
        />
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {etfMetrics.map((m) => (
            <MetricCard key={m.label} metric={m} accent="chart-2" />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="U.S. Bonds"
          caption="U.S. Treasury desk — cash, futures and repo aggregates"
          badge="Live"
        />
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {bondMetrics.map((m) => (
            <MetricCard key={m.label} metric={m} accent="primary" />
          ))}
        </div>
      </section>
    </main>
  );
}

function SectionHeader({
  title,
  caption,
  badge,
}: {
  title: string;
  caption: string;
  badge: string;
}) {
  return (
    <div className="flex items-end justify-between border-b border-border pb-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{caption}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
        {badge}
      </span>
    </div>
  );
}

function MetricCard({ metric, accent }: { metric: Metric; accent: "primary" | "chart-2" }) {
  const DeltaIcon = metric.positive ? ArrowUpRight : ArrowDownRight;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-ring/50">
      <div
        className={[
          "absolute inset-x-0 top-0 h-px opacity-70",
          accent === "primary" ? "bg-primary" : "bg-[color:var(--chart-2)]",
        ].join(" ")}
      />
      {/* Header: label */}
      <header className="px-6 pt-6">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {metric.label}
        </p>
      </header>

      {/* Body: primary value */}
      <div className="px-6 pt-3">
        <p className="text-2xl font-semibold tabular-nums tracking-tight">{metric.value}</p>
      </div>

      {/* Delta row */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-6 pt-4 pb-5 sm:flex sm:items-center sm:justify-between">
        <span
          className={[
            "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums",
            metric.positive
              ? "bg-[color:oklch(0.28_0.05_155)] text-[color:var(--success)]"
              : "bg-[color:oklch(0.28_0.06_25)] text-[color:var(--destructive)]",
          ].join(" ")}
        >
          <DeltaIcon className="h-3 w-3" />
          {metric.delta}
        </span>
        <span className="min-w-0 truncate text-xs text-muted-foreground sm:text-right">
          {metric.sub}
        </span>
      </div>

      {/* Footer: compliance badge */}
      {metric.compliance && (
        <footer className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border bg-background/40 px-6 py-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[color:oklch(0.28_0.05_155)]">
            <BadgeCheck className="h-4 w-4 text-[color:var(--success)]" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-tight text-foreground">
              {metric.compliance.label}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {metric.compliance.detail}
            </p>
          </div>
        </footer>
      )}
    </article>
  );
}

function AlertsPanel() {
  return (
    <aside className="w-full shrink-0 border-t border-border bg-card/40 px-6 py-8 lg:sticky lg:top-0 lg:h-screen lg:w-96 lg:overflow-y-auto lg:border-l lg:border-t-0">
      <div className="flex items-center justify-between pb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold tracking-tight">System Alerts</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:oklch(0.28_0.06_25)] px-2 py-0.5 text-[11px] font-medium text-[color:var(--destructive)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[color:var(--destructive)]" />
          Live
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {alerts.map((a, i) => (
          <AlertRow key={i} {...a} />
        ))}
      </ul>

      <div className="mt-8 rounded-lg border border-border bg-background/50 p-4 text-xs text-muted-foreground">
        Alerts stream from the Meridian Ops bus. Escalations auto-route to on-call desks per policy MC-OPS-14.
      </div>
    </aside>
  );
}

function AlertRow({
  tone,
  title,
  body,
  time,
}: {
  tone: "critical" | "warning" | "info" | "success";
  title: string;
  body: string;
  time: string;
}) {
  const map = {
    critical: {
      Icon: AlertTriangle,
      color: "var(--destructive)",
      bg: "oklch(0.28 0.06 25)",
      label: "Critical",
    },
    warning: {
      Icon: AlertTriangle,
      color: "var(--warning)",
      bg: "oklch(0.3 0.06 75)",
      label: "Warning",
    },
    info: {
      Icon: Info,
      color: "var(--info)",
      bg: "oklch(0.28 0.05 230)",
      label: "Info",
    },
    success: {
      Icon: CheckCircle2,
      color: "var(--success)",
      bg: "oklch(0.28 0.05 155)",
      label: "OK",
    },
  }[tone];
  const { Icon } = map;
  return (
    <li className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md"
          style={{ backgroundColor: `color-mix(in oklch, ${map.bg} 100%, transparent)` }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color: `var(--${tone === "critical" ? "destructive" : tone === "warning" ? "warning" : tone === "info" ? "info" : "success"})` }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: map.color }}
            >
              {map.label}
            </span>
            <span className="text-[11px] text-muted-foreground">{time}</span>
          </div>
          <p className="mt-1 text-sm font-medium leading-snug text-foreground">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
        </div>
      </div>
    </li>
  );
}
