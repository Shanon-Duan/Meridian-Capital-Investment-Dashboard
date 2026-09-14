import { createFileRoute } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Pill,
  Activity,
  HeartPulse,
  Users,
  FileText,
  Settings,
  Bell,
  Search,
  Stethoscope,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  Send,
  Sparkles,
  Phone,
} from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useRef, useEffect, useState } from "react";
import { summarizeForCareTeam } from "@/lib/summary.functions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageToolbar,
  MessageActions,
  MessageAction,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputProvider,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { DataFreshnessMonitor } from "@/components/data-freshness-monitor";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CarePulse Dashboard — Margaret Chen" },
      {
        name: "description",
        content:
          "Margaret Chen's personalized health dashboard with AI triage, medications, conditions, and symptom trends.",
      },
      { property: "og:title", content: "CarePulse Dashboard — Margaret Chen" },
      {
        property: "og:description",
        content:
          "Margaret Chen's personalized health dashboard with AI triage, medications, conditions, and symptom trends.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PatientDashboard,
});

const nav = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Health Record", icon: FileText },
  { label: "Medications", icon: Pill },
  { label: "Symptoms", icon: Activity },
  { label: "Care Team", icon: Users },
  { label: "Settings", icon: Settings },
];

const patient = {
  name: "Margaret Chen",
  age: 67,
  dob: "Mar 14, 1959",
  pronouns: "She / her",
  bloodType: "A+",
  primaryDr: "Dr. Sarah Okonkwo",
  clinic: "Harborview Internal Medicine",
  lastVisit: "Jul 12, 2026",
  nextVisit: "Aug 20, 2026",
};

const vitals = [
  { label: "Blood glucose", value: "118", unit: "mg/dL", delta: "-12", baseline: "126", status: "good" },
  { label: "Blood pressure", value: "132/84", unit: "mmHg", delta: "+4", baseline: "128/82", status: "elevated" },
  { label: "Weight", value: "158", unit: "lbs", delta: "-1", baseline: "159", status: "good" },
  { label: "Resting HR", value: "72", unit: "bpm", delta: "-2", baseline: "74", status: "good" },
];

const medications = [
  { name: "Metformin", dose: "500 mg", schedule: "Twice daily with meals", remaining: "18 tablets", type: "diabetes" },
  { name: "Lisinopril", dose: "10 mg", schedule: "Once daily in the morning", remaining: "24 tablets", type: "blood pressure" },
  { name: "Atorvastatin", dose: "20 mg", schedule: "Once daily at bedtime", remaining: "11 tablets", type: "cholesterol" },
  { name: "Acetaminophen", dose: "500 mg", schedule: "As needed for pain", remaining: "32 tablets", type: "pain" },
];

const conditions = [
  { name: "Type 2 diabetes mellitus", since: "2017", control: "managed", note: "HbA1c 6.8% (Jun 2026)" },
  { name: "Hypertension", since: "2019", control: "managed", note: "Target <130/80" },
  { name: "Osteoarthritis (knees)", since: "2020", control: "variable", note: "Flares with weather changes" },
];

const symptoms = [
  { date: "Jul 28", time: "09:00", symptom: "Knee stiffness", severity: 4, note: "Morning stiffness, eased after walk" },
  { date: "Jul 27", time: "21:00", symptom: "Mild headache", severity: 3, note: "Relieved with hydration" },
  { date: "Jul 26", time: "08:00", symptom: "Knee pain", severity: 6, note: "Worse on stairs" },
  { date: "Jul 25", time: "14:00", symptom: "Fatigue", severity: 5, note: "After skipped lunch" },
  { date: "Jul 24", time: "10:00", symptom: "Knee stiffness", severity: 3, note: "Improved by midday" },
  { date: "Jul 23", time: "16:00", symptom: "Dizziness", severity: 2, note: "Brief, standing up quickly" },
  { date: "Jul 22", time: "08:00", symptom: "Knee pain", severity: 5, note: "Baseline for osteoarthritis" },
];

const riskAlerts = [
  {
    tone: "warning" as const,
    title: "Blood pressure trending up",
    body: "Last 3 readings average 131/83. Review salt intake and evening medication timing.",
    since: "3 days",
  },
  {
    tone: "critical" as const,
    title: "Possible interaction: Metformin + contrast dye",
    body: "Upcoming CT scan on Aug 3. Hold metformin 48 hours after contrast per protocol.",
    since: "Today",
  },
  {
    tone: "info" as const,
    title: "Knee pain above baseline",
    body: "Osteoarthritis severity averaged 5.3 this week vs. 3.8 baseline. Consider PT follow-up.",
    since: "This week",
  },
];

function PatientDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <SideNav />
        <div className="flex flex-1 flex-col xl:flex-row">
          <CenterPanel />
          <AssistantPanel />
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
          <HeartPulse className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight">CarePulse</p>
          <p className="text-xs text-muted-foreground">Patient Companion</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-2">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Menu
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
            MC
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{patient.name}</p>
            <p className="truncate text-xs text-muted-foreground">Patient since 2017</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function CenterPanel() {
  return (
    <main className="flex-1 px-6 py-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-4 pb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Patient Overview · {patient.dob}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{patient.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {patient.age} years · {patient.bloodType} · {patient.pronouns} · {patient.primaryDr}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex min-h-12 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search records…</span>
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

      <DataFreshnessMonitor />

      <section className="pb-8">
        <SectionHeader title="Latest Vitals" caption="Compared to your 90-day baseline" badge="Today" />
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {vitals.map((v) => (
            <VitalCard key={v.label} vital={v} />
          ))}
        </div>
      </section>

      <section className="pb-8">
        <SectionHeader title="Active Medications" caption="Current prescriptions and refill status" badge="4 active" />
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {medications.map((m) => (
            <MedicationCard key={m.name} medication={m} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 pb-8 xl:grid-cols-2">
        <section>
          <SectionHeader title="Chronic Conditions" caption="Ongoing diagnoses and control status" badge="3 tracked" />
          <div className="mt-5 flex flex-col gap-3">
            {conditions.map((c) => (
              <ConditionRow key={c.name} condition={c} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title="Symptom Timeline" caption="Current symptoms vs. 30-day baseline" badge="7 entries" />
          <div className="mt-5 rounded-lg border border-border bg-card p-4">
            <SymptomTimeline />
          </div>
        </section>
      </div>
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
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        {badge}
      </span>
    </div>
  );
}

function VitalCard({ vital }: { vital: (typeof vitals)[number] }) {
  const deltaPositive = vital.status === "good";
  const DeltaIcon = deltaPositive ? ChevronDown : ChevronUp;
  const statusColor = vital.status === "good" ? "text-success" : "text-warning";
  return (
    <article className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-ring/50">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{vital.label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-2xl font-semibold tabular-nums tracking-tight ${statusColor}`}>{vital.value}</span>
        <span className="text-sm text-muted-foreground">{vital.unit}</span>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">
          <DeltaIcon className="h-3 w-3" />
          {vital.delta}
        </span>
        <span className="text-muted-foreground">baseline {vital.baseline}</span>
      </div>
    </article>
  );
}

function MedicationCard({ medication }: { medication: (typeof medications)[number] }) {
  return (
    <article className="flex flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-ring/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">{medication.name}</p>
          <p className="text-xs text-muted-foreground">{medication.dose}</p>
        </div>
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
          {medication.remaining}
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{medication.schedule}</p>
      <div className="mt-auto pt-3">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{medication.type}</span>
      </div>
    </article>
  );
}

function ConditionRow({ condition }: { condition: (typeof conditions)[number] }) {
  return (
    <div className="flex items-start justify-between rounded-lg border border-border bg-card p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">{condition.name}</p>
        <p className="text-xs text-muted-foreground">{condition.note}</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted-foreground">Since {condition.since}</p>
        <span
          className={[
            "mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium",
            condition.control === "managed"
              ? "bg-success/15 text-success"
              : "bg-warning/15 text-warning",
          ].join(" ")}
        >
          {condition.control}
        </span>
      </div>
    </div>
  );
}

function SymptomTimeline() {
  const max = 10;
  const labels = symptoms.map((s) => s.date);
  const values = symptoms.map((s) => s.severity);
  const baseline = 3.8;
  const width = 100;
  const height = 48;
  const padding = 4;
  const barWidth = (width - padding * 2) / values.length;
  const baselineY = height - padding - ((baseline / max) * (height - padding * 2));

  return (
    <div>
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-primary" />
          <span className="text-xs text-muted-foreground">Severity</span>
          <span className="ml-3 h-px w-4 border-t border-dashed border-muted-foreground" />
          <span className="text-xs text-muted-foreground">Baseline {baseline.toFixed(1)}</span>
        </div>
        <span className="text-xs text-muted-foreground">30 days</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-32 w-full overflow-visible" aria-label="Symptom severity timeline">
        <line
          x1={padding}
          y1={baselineY}
          x2={width - padding}
          y2={baselineY}
          stroke="currentColor"
          strokeDasharray="2 2"
          className="text-muted-foreground/50"
        />
        {values.map((v, i) => {
          const x = padding + i * barWidth + barWidth * 0.15;
          const barW = barWidth * 0.7;
          const h = (v / max) * (height - padding * 2);
          const y = height - padding - h;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={2}
              className="fill-primary/80"
            />
          );
        })}
      </svg>
      <div className="mt-2 flex justify-between px-1">
        {labels.map((l, i) => (
          <span key={i} className="text-[10px] text-muted-foreground">
            {l}
          </span>
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {symptoms.slice(0, 3).map((s, i) => (
          <li key={i} className="flex items-center justify-between text-xs">
            <span className="text-foreground">
              {s.time} · {s.symptom}
            </span>
            <span className="text-muted-foreground">{s.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AssistantPanel() {
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, status, sendMessage, stop } = useChat({
    id: "carepulse-assistant",
    transport,
    onError: (err) => {
      console.error("Chat error:", err);
    },
  });

  const isLoading = status === "submitted" || status === "streaming";
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus({ preventScroll: true });
  }, []);

  const [summary, setSummary] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const summarizeFn = useServerFn(summarizeForCareTeam);

  const handleSubmit = async (text: string) => {
    if (!text.trim() || isLoading) return;
    await sendMessage({ text: text.trim() });
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const handleEscalate = async () => {
    const history = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.parts.filter((p) => p.type === "text").map((p) => p.text).join(""),
      }));
    const result = await summarizeFn({ data: { messages: history } });
    setSummary(result.summary);
    setSummaryOpen(true);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-border bg-card/40 xl:sticky xl:top-0 xl:max-h-screen xl:overflow-y-auto xl:overflow-x-hidden xl:w-[420px] xl:border-l xl:border-t-0 scrollbar-thin">
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/15 text-primary">
            <Stethoscope className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight">Clara, Triage Assistant</h2>
            <p className="text-xs text-muted-foreground">AI-powered · Not a substitute for medical advice</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4">
        <SectionHeaderInline title="Risk Alerts" />
        <div className="mt-3 flex flex-col gap-3">
          {riskAlerts.map((a, i) => (
            <RiskAlertRow key={i} {...a} />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden px-5 pb-5 min-h-0">
        <SectionHeaderInline title="Conversation" />
        <div className="mt-3 flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background min-h-0">
          <PromptInputProvider>
            <Conversation className="flex-1 min-h-0">
              <ConversationContent className="p-4">
                {messages.length === 0 ? (
                  <ConversationEmptyState
                    icon={<Sparkles className="h-6 w-6" />}
                    title="How can I help today?"
                    description="Tell me about symptoms, side effects, or how you're feeling."
                  />
                ) : (
                  messages.map((message) => (
                    <Message key={message.id} from={message.role}>
                      <MessageContent>
                        <MessageResponse>{message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}</MessageResponse>
                      </MessageContent>
                      {message.role === "assistant" && (
                        <MessageToolbar>
                          <MessageActions>
                            <MessageAction label="Copy" tooltip="Copy response">
                              <CopyButton text={message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")} />
                            </MessageAction>
                          </MessageActions>
                        </MessageToolbar>
                      )}
                    </Message>
                  ))
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shimmer as="span">Clara is reviewing your update</Shimmer>
                  </div>
                )}
              </ConversationContent>
              <ConversationScrollButton />
            </Conversation>

            <div className="border-t border-border p-3">
              <PromptInput
                onSubmit={({ text }) => handleSubmit(text)}
                className="bg-card"
              >
                <PromptInputTextarea
                  ref={textareaRef}
                  placeholder="Update Clara on symptoms, meds, or mood…"
                  className="min-h-16"
                />
                <PromptInputFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">Press Enter to send</span>
                  <div className="flex items-center gap-2">
                    <PromptInputSubmit status={status} onStop={stop} />
                  </div>
                </PromptInputFooter>
              </PromptInput>
            </div>
          </PromptInputProvider>
        </div>

        <button
          type="button"
          onClick={handleEscalate}
          disabled={messages.length === 0 || isLoading}
          className="mt-4 inline-flex w-full min-h-12 items-center justify-center gap-2 rounded-md bg-destructive text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Phone className="h-4 w-4" />
          Escalate to Care Team
        </button>

        <Dialog open={summaryOpen} onOpenChange={setSummaryOpen}>
          <DialogContent className="max-w-xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>Care Team Summary</DialogTitle>
              <DialogDescription>
                Clinical hand-off summary generated from the conversation with Clara.
              </DialogDescription>
            </DialogHeader>
            {summary && (
              <div className="flex-1 overflow-y-auto py-4 text-sm leading-relaxed text-foreground scrollbar-thin">
                <MessageResponse className="text-sm text-foreground">{summary}</MessageResponse>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </aside>
  );
}

function SectionHeaderInline({ title }: { title: string }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
      {title}
    </h3>
  );
}

function RiskAlertRow({
  tone,
  title,
  body,
  since,
}: {
  tone: "critical" | "warning" | "info";
  title: string;
  body: string;
  since: string;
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
      Icon: Stethoscope,
      color: "var(--info)",
      bg: "oklch(0.28 0.05 230)",
      label: "Info",
    },
  }[tone];
  const { Icon } = map;
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start gap-2.5">
        <span
          className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md"
          style={{ backgroundColor: map.bg }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color: map.color }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: map.color }}>
              {map.label}
            </span>
            <span className="text-[10px] text-muted-foreground">{since}</span>
          </div>
          <p className="mt-0.5 text-sm font-medium leading-snug text-foreground">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{body}</p>
        </div>
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-xs text-muted-foreground hover:text-foreground"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
