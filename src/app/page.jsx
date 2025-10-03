"use client"
import React, { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Activity,
  Bell,
  Bot,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe2,
  Layers,
  MapPin,
  Play,
  Plus,
  Settings,
  SquareChartGantt,
  ToggleLeft,
  Upload,
  Wand2,
  XCircle,
  Zap,
  Palette,
} from "lucide-react";

// --- Utilities ---
const fmt = new Intl.NumberFormat();

function randomWalk(start = 100, vol = 0.5) {
  let v = start;
  return () => {
    const step = (Math.random() - 0.5) * vol;
    v = Math.max(0, v + step);
    return +v.toFixed(2);
  };
}

function genTimeSeries(n = 60, start = 100, vol = 0.8) {
  const step = randomWalk(start, vol);
  const now = Date.now();
  return Array.from({ length: n }).map((_, i) => ({
    t: new Date(now - (n - i) * 60_000).toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    }),
    v: step(),
  }));
}

// --- Mock Data & Presets ---
const ALL_PLATFORMS = [
  { id: "x", label: "X (Twitter)" },
  { id: "reddit", label: "Reddit" },
  { id: "news", label: "News sites" },
  { id: "web", label: "Websites" },
  { id: "ecom", label: "E‑commerce" },
  { id: "gov", label: "Gov/Regulatory" },
  { id: "youtube", label: "YouTube" },
];

const DATA_TYPES = [
  "Pricing",
  "Sentiment",
  "Supply",
  "Weather",
  "Trade",
  "Policy",
  "Logistics",
];

const DATA_COLORS = {
  Pricing: "bg-emerald-100 text-emerald-700",
  Sentiment: "bg-indigo-100 text-indigo-700",
  Supply: "bg-amber-100 text-amber-800",
  Weather: "bg-sky-100 text-sky-700",
  Trade: "bg-violet-100 text-violet-700",
  Policy: "bg-rose-100 text-rose-700",
  Logistics: "bg-slate-200 text-slate-700",
};

const COUNTRIES = [
  "Global",
  "Kenya",
  "Ethiopia",
  "Uganda",
  "Rwanda",
  "Tanzania",
  "Côte d’Ivoire",
  "Ghana",
  "Brazil",
  "Colombia",
  "Vietnam",
];

const PRESET_TEMPLATES = {
  coffeeIndex: {
    name: "Coffee Global Pricing Index",
    markers: [
      "arabica",
      "robusta",
      "ICE futures",
      "export",
      "farmgate",
      "FOB",
      "weather",
    ],
    platforms: ["news", "ecom", "gov", "web"],
    countries: ["Global", "Kenya", "Ethiopia", "Brazil", "Vietnam"],
    datatypes: ["Pricing", "Supply", "Weather", "Policy"],
    schedule: "Every 5 minutes",
  },
};

// --- Simple UI primitives ---
function Badge({ children, tone = "default", className = "" }) {
  const tones = {
    default: "bg-slate-100 text-slate-700",
    green: "bg-emerald-100 text-emerald-700",
    blue: "bg-blue-100 text-blue-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-rose-100 text-rose-700",
    gray: "bg-gray-100 text-gray-700",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

function Card({
  title,
  subtitle,
  icon,
  action,
  children,
  className = "",
  accentClass = "",
}) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-100 ${className}`}
    >
      <div className={`h-1 rounded-t-2xl ${accentClass}`} />
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          {icon}
          <div>
            <div className="text-sm font-semibold text-slate-800">{title}</div>
            {subtitle && (
              <div className="text-xs text-slate-500">{subtitle}</div>
            )}
          </div>
        </div>
        <div>{action}</div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function Drawer({ open, onClose, title, children }) {
  return (
    <div
      className={`fixed inset-0 z-50 ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div
        className={`absolute inset-0 bg-black/30 transition-opacity ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-3xl bg-white shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b">
          <h3 className="font-semibold text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto h-[calc(100%-56px)]">
          {children}
        </div>
      </div>
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [tenant, setTenant] = useState("Acme Commodities");
  const [tab, setTab] = useState("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preset, setPreset] = useState("coffeeIndex");
  const [config, setConfig] = useState(() => PRESET_TEMPLATES.coffeeIndex);
  const [series, setSeries] = useState(genTimeSeries(90, 186.2, 0.7));
  const [events, setEvents] = useState(() => []);
  const [running, setRunning] = useState(true);
  const [toast, setToast] = useState("");
  const [accent, setAccent] = useState("emerald");

  const ACCENTS = {
    emerald: {
      chip: "bg-emerald-100 text-emerald-700",
      bar: "bg-emerald-600",
      text: "text-emerald-600",
      ring: "ring-emerald-200",
    },
    indigo: {
      chip: "bg-indigo-100 text-indigo-700",
      bar: "bg-indigo-600",
      text: "text-indigo-600",
      ring: "ring-indigo-200",
    },
    rose: {
      chip: "bg-rose-100 text-rose-700",
      bar: "bg-rose-600",
      text: "text-rose-600",
      ring: "ring-rose-200",
    },
    violet: {
      chip: "bg-violet-100 text-violet-700",
      bar: "bg-violet-600",
      text: "text-violet-600",
      ring: "ring-violet-200",
    },
    amber: {
      chip: "bg-amber-100 text-amber-800",
      bar: "bg-amber-500",
      text: "text-amber-600",
      ring: "ring-amber-200",
    },
    sky: {
      chip: "bg-sky-100 text-sky-700",
      bar: "bg-sky-600",
      text: "text-sky-600",
      ring: "ring-sky-200",
    },
  };

  // Simulated real-time updates
  useEffect(() => {
    if (!running) return;
    const last = series[series.length - 1]?.v ?? 186.2; // avoid .at for wider compatibility
    const step = randomWalk(last, 0.6);
    const id = setInterval(() => {
      setSeries((prev) => {
        const next = prev.slice(-140);
        const t = new Date().toLocaleTimeString([], {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        });
        return [...next, { t, v: step() }];
      });
      setEvents((prev) => {
        const items = [
          {
            id:
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : String(Math.random()),
            time: new Date().toLocaleTimeString(),
            text: sampleHeadline(),
            source: sampleSource(),
            impact: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)],
          },
        ];
        return [...items, ...prev].slice(0, 40);
      });
    }, 3000);
    return () => clearInterval(id);
  }, [running, series]);

  function applyTemplate(key) {
    const tpl = PRESET_TEMPLATES[key];
    if (tpl) {
      setPreset(key);
      setConfig(tpl);
      setTab("designer");
      setDrawerOpen(true);
    }
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }

  const kpis = useMemo(
    () => [
      { label: "Active Crawls", value: 7 },
      { label: "Events / min", value: 128 },
      { label: "Entities", value: 5234 },
      { label: "Coverage (sources)", value: 412 },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top bar */}
      <div className="h-20 bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <SquareChartGantt className={`w-6 h-6 ${ACCENTS[accent].text}`} />
          <div className="font-bold">Universal Real‑Time Crawler</div>
          <Badge tone="green">MOTHER‑READY</Badge>
        </div>
        <div className="flex items-center gap-2">
          <AccentPicker accent={accent} setAccent={setAccent} />
          <select
            className="px-3 py-1.5 rounded-xl bg-slate-100"
            value={tenant}
            onChange={(e) => setTenant(e.target.value)}
          >
            <option>Acme Commodities</option>
            <option>BlueWave Capital</option>
            <option>AfriTrade Exchange</option>
          </select>
          <button
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl ${ACCENTS[accent].bar} text-white hover:opacity-90`}
            onClick={() => {
              setDrawerOpen(true);
              setTab("designer");
            }}
          >
            <Plus className="w-4 h-4" /> New Crawl
          </button>
          <button className="p-2 rounded-xl hover:bg-slate-100">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-xl hover:bg-slate-100">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="min-h-[calc(100vh-80px)] bg-white border-r border-slate-100 p-3">
          <NavItem
            icon={<Activity className="w-4 h-4" />}
            label="Dashboard"
            active={tab === "dashboard"}
            onClick={() => setTab("dashboard")}
          />
          <NavItem
            icon={<Wand2 className="w-4 h-4" />}
            label="Crawl Designer"
            active={tab === "designer"}
            onClick={() => setTab("designer")}
          />
          <NavItem
            icon={<Layers className="w-4 h-4" />}
            label="Markers"
            active={tab === "markers"}
            onClick={() => setTab("markers")}
          />
          <NavItem
            icon={<Globe2 className="w-4 h-4" />}
            label="Sources"
            active={tab === "sources"}
            onClick={() => setTab("sources")}
          />
          <NavItem
            icon={<SquareChartGantt className="w-4 h-4" />}
            label="Analytics"
            active={tab === "analytics"}
            onClick={() => setTab("analytics")}
          />
          <NavItem
            icon={<Bot className="w-4 h-4" />}
            label="Conversational"
            active={tab === "chat"}
            onClick={() => setTab("chat")}
          />
          <NavItem
            icon={<CalendarClock className="w-4 h-4" />}
            label="Alerts"
            active={tab === "alerts"}
            onClick={() => setTab("alerts")}
          />
          <NavItem
            icon={<Upload className="w-4 h-4" />}
            label="Data Hub"
            active={tab === "hub"}
            onClick={() => setTab("hub")}
          />
          <NavItem
            icon={<Zap className="w-4 h-4" />}
            label="Tests"
            active={tab === "tests"}
            onClick={() => setTab("tests")}
          />
        </aside>

        {/* Main content */}
        <main className="p-4 space-y-4">
          {tab === "dashboard" && (
            <Dashboard
              kpis={kpis}
              series={series}
              events={events}
              running={running}
              setRunning={setRunning}
              onUseTemplate={() => applyTemplate("coffeeIndex")}
              accent={ACCENTS[accent]}
            />
          )}
          {tab === "designer" && (
            <Designer
              config={config}
              setConfig={setConfig}
              onOpenWizard={() => setDrawerOpen(true)}
              accent={ACCENTS[accent]}
              onStart={() => showToast("Crawl started ✔")}
            />
          )}
          {tab === "markers" && <MarkersManager accent={ACCENTS[accent]} />}
          {tab === "sources" && <SourcesManager />}
          {tab === "analytics" && (
            <AnalyticsView series={series} accent={ACCENTS[accent]} />
          )}
          {tab === "chat" && <ConversationalView />}
          {tab === "alerts" && <AlertsView />}
          {tab === "hub" && <DataHub />}
          {tab === "tests" && <TestSuite />}
        </main>
      </div>

      {/* Drawer: Wizard */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Crawl Wizard"
      >
        <Wizard
          config={config}
          setConfig={setConfig}
          accent={ACCENTS[accent]}
          onStart={() => showToast("Crawl started ✔")}
        />
      </Drawer>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 px-4 py-2 rounded-xl text-white shadow-lg ${ACCENTS[accent].bar}`}
        >
          {" "}
          {toast}{" "}
        </div>
      )}
    </div>
  );
}

function AccentPicker({ accent, setAccent }) {
  const opts = ["emerald", "indigo", "rose", "violet", "amber", "sky"];
  return (
    <div className="flex items-center gap-2 px-2 py-1 rounded-xl bg-white border">
      <Palette className="w-4 h-4 text-slate-500" />
      {opts.map((o) => (
        <button
          key={o}
          title={o}
          aria-label={o}
          className={`w-4 h-4 rounded-full ring-2 ${
            accent === o ? "ring-slate-400" : "ring-transparent"
          }`}
          style={{
            backgroundColor: {
              emerald: "#059669",
              indigo: "#4f46e5",
              rose: "#e11d48",
              violet: "#7c3aed",
              amber: "#f59e0b",
              sky: "#0284c7",
            }[o],
          }}
          onClick={() => setAccent(o)}
        />
      ))}
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm ${
        active ? "bg-slate-900 text-white" : "hover:bg-slate-100"
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && <Badge tone="blue">live</Badge>}
    </button>
  );
}

// --- Sections ---
function Dashboard({
  kpis,
  series,
  events,
  running,
  setRunning,
  onUseTemplate,
  accent,
}) {
  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select className="px-3 py-1.5 rounded-xl bg-white border border-slate-200">
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className="px-3 py-1.5 rounded-xl bg-white border border-slate-200">
          <option>All platforms</option>
          {ALL_PLATFORMS.map((p) => (
            <option key={p.id}>{p.label}</option>
          ))}
        </select>
        <select className="px-3 py-1.5 rounded-xl bg-white border border-slate-200">
          <option>Last 2 hours</option>
          <option>Today</option>
          <option>7 days</option>
          <option>30 days</option>
        </select>
        <div className="hidden md:flex items-center gap-2 ml-2">
          {DATA_TYPES.map((dt) => (
            <Badge key={dt} className={DATA_COLORS[dt]}>
              {dt}
            </Badge>
          ))}
        </div>
        <button
          className={`ml-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-white hover:opacity-90 ${accent.bar}`}
          onClick={onUseTemplate}
        >
          <Wand2 className="w-4 h-4" /> Use Coffee Index Template
        </button>
        <button
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border"
          onClick={() => setRunning((v) => !v)}
        >
          <ToggleLeft className="w-4 h-4" /> {running ? "Pause" : "Resume"}
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid md:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <Card
            key={k.label}
            title={k.label}
            subtitle=""
            icon={<Zap className="w-4 h-4 text-slate-700" />}
            accentClass={accent.bar}
          >
            <div className="text-2xl font-bold">{fmt.format(k.value)}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Coffee index chart */}
        <Card
          title="Global Coffee Pricing Index"
          subtitle="Real‑time composite price from multi‑source crawl"
          icon={<SquareChartGantt className="w-5 h-5 text-slate-700" />}
          action={<Badge tone="amber">simulated</Badge>}
          className="lg:col-span-2"
          accentClass={accent.bar}
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" minTickGap={24} />
                <YAxis domain={["dataMin - 2", "dataMax + 2"]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="v"
                  name="Price (¢/lb)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Event stream */}
        <Card
          title="Real‑time Change Stream"
          subtitle="Newest first"
          icon={<Activity className="w-5 h-5 text-slate-700" />}
          action={<Badge>events</Badge>}
          accentClass={accent.bar}
        >
          <div className="max-h-64 overflow-y-auto pr-1">
            {events.map((e) => (
              <div key={e.id} className="py-2 border-b last:border-0">
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      e.impact === "High"
                        ? "red"
                        : e.impact === "Medium"
                        ? "amber"
                        : "gray"
                    }
                  >
                    {e.impact}
                  </Badge>
                  <span className="text-xs text-slate-500">{e.time}</span>
                </div>
                <div className="text-sm">{e.text}</div>
                <div className="text-xs text-slate-500">Source: {e.source}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Geo & Entities */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card
          title="Geo Coverage"
          subtitle="by country"
          icon={<MapPin className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <div className="grid grid-cols-3 gap-3">
            {COUNTRIES.slice(1, 10).map((c, i) => (
              <div
                key={c}
                className={`p-3 rounded-xl border hover:shadow-sm ${accent.ring}`}
              >
                <div className="text-sm font-semibold">{c}</div>
                <div className="text-xs text-slate-500">
                  Sources: {120 - i * 7}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="Entity Counts"
          subtitle="top 6"
          icon={<Layers className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Arabica", v: 420 },
                  { name: "Robusta", v: 360 },
                  { name: "Export", v: 290 },
                  { name: "Farmgate", v: 210 },
                  { name: "Futures", v: 180 },
                  { name: "Logistics", v: 150 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="v" name="mentions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card
          title="12‑Month Trajectory (Model)"
          subtitle="next year forecast"
          icon={<SquareChartGantt className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gen12mo()}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="m" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#10b981"
                  fill="url(#g1)"
                  name="¢/lb"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Designer({ config, setConfig, onOpenWizard, accent, onStart }) {
  const [jsonOpen, setJsonOpen] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Crawl Designer</h2>
        <Badge tone="blue">template‑ready</Badge>
        <button
          className={`ml-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-white hover:opacity-90 ${accent.bar}`}
          onClick={onOpenWizard}
        >
          <Play className="w-4 h-4" /> Launch Wizard
        </button>
        <button
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border"
          onClick={() => setJsonOpen((v) => !v)}
        >
          <ChevronDown className="w-4 h-4" /> {jsonOpen ? "Hide" : "Show"} JSON
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card
          title="Markers"
          subtitle="what to look for"
          icon={<Layers className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
          children={
            <TagEditor
              value={config.markers}
              onChange={(v) => setConfig({ ...config, markers: v })}
              placeholder="Add marker e.g. 'farmgate', 'FOB', 'weather'"
            />
          }
        />
        <Card
          title="Platforms"
          subtitle="where to crawl"
          icon={<Globe2 className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <CheckboxGrid
            options={ALL_PLATFORMS}
            value={config.platforms}
            onChange={(v) => setConfig({ ...config, platforms: v })}
          />
        </Card>
        <Card
          title="Countries / Regions"
          subtitle="scope"
          icon={<MapPin className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <MultiSelect
            options={COUNTRIES}
            value={config.countries}
            onChange={(v) => setConfig({ ...config, countries: v })}
          />
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card
          title="Data Types"
          subtitle="schema signals"
          icon={<SquareChartGantt className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <MultiSelect
            options={DATA_TYPES}
            value={config.datatypes}
            onChange={(v) => setConfig({ ...config, datatypes: v })}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {config.datatypes?.map((dt) => (
              <Badge key={dt} className={DATA_COLORS[dt]}>
                {dt}
              </Badge>
            ))}
          </div>
        </Card>
        <Card
          title="Schedule"
          subtitle="frequency"
          icon={<CalendarClock className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <select
            className="w-full px-3 py-2 rounded-xl bg-white border"
            value={config.schedule}
            onChange={(e) => setConfig({ ...config, schedule: e.target.value })}
          >
            <option>Every 1 minute</option>
            <option>Every 5 minutes</option>
            <option>Every 15 minutes</option>
            <option>Hourly</option>
            <option>Daily</option>
          </select>
        </Card>
        <Card
          title="Quality & Deduping"
          subtitle="noise control"
          icon={<Settings className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <div className="flex flex-col gap-2">
            <label className="text-sm">
              Min confidence:{" "}
              <input
                type="range"
                min="0"
                max="100"
                defaultValue={65}
                className="w-full"
              />
            </label>
            <label className="text-sm">
              Near‑duplicate threshold:{" "}
              <input
                type="range"
                min="0"
                max="100"
                defaultValue={30}
                className="w-full"
              />
            </label>
            <label className="text-sm">
              Max requests / min:{" "}
              <input
                type="number"
                defaultValue={120}
                className="w-24 px-2 py-1 rounded-lg border"
              />
            </label>
          </div>
        </Card>
      </div>

      {jsonOpen && (
        <pre className="bg-slate-900 text-slate-50 p-4 rounded-xl text-xs overflow-auto">
          {JSON.stringify(config, null, 2)}
        </pre>
      )}

      <div className="flex items-center justify-end">
        <button
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-white hover:opacity-90 ${accent.bar}`}
          onClick={() => onStart?.()}
        >
          <Play className="w-4 h-4" /> Start Crawl
        </button>
      </div>
    </div>
  );
}

function MarkersManager({ accent }) {
  const [markers, setMarkers] = useState([
    "arabica",
    "robusta",
    "farmgate",
    "FOB",
    "export docs",
    "ICE futures",
  ]);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Markers</h2>
        <Badge>{markers.length} total</Badge>
      </div>
      <TagEditor
        value={markers}
        onChange={setMarkers}
        placeholder="Add marker…"
      />
      <Card
        title="Recommendation"
        subtitle="signal coverage"
        icon={<Wand2 className="w-5 h-5 text-slate-700" />}
        accentClass={accent?.bar}
      >
        <p className="text-sm text-slate-600">
          Consider adding <b>logistics disruption</b>, <b>port congestion</b>,
          and <b>FX shocks</b> to improve price trajectory accuracy.
        </p>
      </Card>
    </div>
  );
}

function SourcesManager() {
  const [sources, setSources] = useState([
    {
      url: "https://example.com/commodities",
      platform: "news",
      country: "Global",
    },
    { url: "https://minagri.go.ke/prices", platform: "gov", country: "Kenya" },
    {
      url: "https://market.example.br/coffee",
      platform: "ecom",
      country: "Brazil",
    },
  ]);
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("web");
  const [country, setCountry] = useState("Global");

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Sources</h2>
      <div className="grid md:grid-cols-4 gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          className="px-3 py-2 rounded-xl bg-white border"
        />
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border"
        >
          {ALL_PLATFORMS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border"
        >
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white"
          onClick={() => {
            if (!url) return;
            setSources([{ url, platform, country }, ...sources]);
            setUrl("");
          }}
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {sources.map((s, i) => (
          <div
            key={i}
            className="p-3 rounded-xl bg-white border flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">{s.url}</div>
              <div className="text-xs text-slate-500">
                {s.platform} • {s.country}
              </div>
            </div>
            <button
              className="text-rose-600 text-sm"
              onClick={() => setSources(sources.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsView({ series, accent }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Analytics</h2>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card
          title="Price vs Sentiment"
          subtitle="cross‑signal view"
          icon={<SquareChartGantt className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={series.map((d, i) => ({
                  ...d,
                  s: Math.max(
                    0,
                    50 + Math.sin(i / 7) * 30 + (Math.random() - 0.5) * 10
                  ),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" minTickGap={24} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="v"
                  name="Price (¢/lb)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="s"
                  name="Sentiment (0‑100)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card
          title="Driver Attribution"
          subtitle="marker contributions"
          icon={<Layers className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <ul className="text-sm list-disc pl-5 space-y-1">
            <li>
              <b>Weather anomalies</b> (27%) — rainfall deviation in Brazil &
              Vietnam.
            </li>
            <li>
              <b>Export policy</b> (19%) — port backlog + inspection delays.
            </li>
            <li>
              <b>FX shocks</b> (14%) — BRL & KES volatility.
            </li>
            <li>
              <b>Logistics</b> (11%) — container rates uptick.
            </li>
            <li>
              <b>Demand signals</b> (10%) — retail promotions in EU/US.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

function ConversationalView() {
  return (
    <Card
      title="Conversational Engine"
      subtitle="query your crawl"
      icon={<Bot className="w-5 h-5 text-slate-700" />}
    >
      <div className="space-y-3">
        <input
          className="w-full px-3 py-2 rounded-xl bg-white border"
          placeholder="Ask e.g. 'What markers drove today\'s price spike in Kenya?'"
        />
        <div className="text-xs text-slate-500">
          Responses will cite crawled sources, markers, and confidence. (Demo
          only)
        </div>
      </div>
    </Card>
  );
}

function AlertsView() {
  return (
    <Card
      title="Alerts"
      subtitle="thresholds & webhooks"
      icon={<Bell className="w-5 h-5 text-amber-600" />}
    >
      <div className="grid md:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl border">
          <div className="text-sm font-semibold">
            Price change &gt; 2% in 1h
          </div>
          <div className="text-xs text-slate-500">
            Notify: Email, Slack, Webhook
          </div>
        </div>
        <div className="p-3 rounded-xl border">
          <div className="text-sm font-semibold">
            New policy mention in GOV sources
          </div>
          <div className="text-xs text-slate-500">Route to: Risk Desk</div>
        </div>
      </div>
    </Card>
  );
}

function DataHub() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Data Hub</h2>
      <Card
        title="Uploads"
        subtitle="CSV, JSON, Parquet"
        icon={<Upload className="w-5 h-5 text-blue-600" />}
      >
        <div className="flex items-center gap-2">
          <input type="file" className="block" />
          <Badge tone="gray">Schema auto‑detect</Badge>
        </div>
      </Card>
      <Card
        title="APIs"
        subtitle="push/pull"
        icon={<Settings className="w-5 h-5 text-slate-700" />}
      >
        <code className="text-xs">
          POST /api/ingest &nbsp;|&nbsp; GET /api/query
        </code>
      </Card>
    </div>
  );
}

// --- Wizard & Form helpers ---
function Wizard({ config, setConfig, accent, onStart }) {
  const [step, setStep] = useState(1);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge tone="blue">Step {step} / 4</Badge>
        <div className="text-sm text-slate-500">
          Configure your crawl and preview the JSON payload.
        </div>
      </div>

      {step === 1 && (
        <Card
          title="What to track (Markers)"
          subtitle="keywords, entities, events"
          icon={<Layers className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
          children={
            <TagEditor
              value={config.markers}
              onChange={(v) => setConfig({ ...config, markers: v })}
              placeholder="Add marker…"
            />
          }
        />
      )}
      {step === 2 && (
        <Card
          title="Where to crawl (Sources)"
          subtitle="platforms, sites, regions"
          icon={<Globe2 className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <CheckboxGrid
            options={ALL_PLATFORMS}
            value={config.platforms}
            onChange={(v) => setConfig({ ...config, platforms: v })}
          />
          <div className="mt-3">
            <MultiSelect
              options={COUNTRIES}
              value={config.countries}
              onChange={(v) => setConfig({ ...config, countries: v })}
            />
          </div>
        </Card>
      )}
      {step === 3 && (
        <Card
          title="Data Types & Schedule"
          subtitle="pricing, sentiment, policy…"
          icon={<SquareChartGantt className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <MultiSelect
            options={DATA_TYPES}
            value={config.datatypes}
            onChange={(v) => setConfig({ ...config, datatypes: v })}
          />
          <div className="mt-3">
            <label className="text-sm">Schedule</label>
            <select
              className="w-full px-3 py-2 rounded-xl bg-white border mt-1"
              value={config.schedule}
              onChange={(e) =>
                setConfig({ ...config, schedule: e.target.value })
              }
            >
              <option>Every 1 minute</option>
              <option>Every 5 minutes</option>
              <option>Every 15 minutes</option>
              <option>Hourly</option>
              <option>Daily</option>
            </select>
          </div>
        </Card>
      )}
      {step === 4 && (
        <Card
          title="Preview & Launch"
          subtitle="JSON payload"
          icon={<Play className="w-5 h-5 text-slate-700" />}
          accentClass={accent.bar}
        >
          <pre className="bg-slate-900 text-slate-50 p-4 rounded-xl text-xs overflow-auto">
            {JSON.stringify(config, null, 2)}
          </pre>
          <div className="mt-3 flex gap-2">
            <button
              className={`px-3 py-2 rounded-xl text-white ${accent.bar}`}
              onClick={() => onStart?.()}
            >
              Start Crawl
            </button>
            <button className="px-3 py-2 rounded-xl bg-white border">
              Save as Template
            </button>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <button
          disabled={step === 4}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={`px-3 py-2 rounded-xl border ${
            step === 1 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          Back
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep(1)}
            className="px-3 py-2 rounded-xl border"
          >
            1
          </button>
          <button
            onClick={() => setStep(2)}
            className="px-3 py-2 rounded-xl border"
          >
            2
          </button>
          <button
            onClick={() => setStep(3)}
            className="px-3 py-2 rounded-xl border"
          >
            3
          </button>
          <button
            onClick={() => setStep(4)}
            className="px-3 py-2 rounded-xl border"
          >
            4
          </button>
        </div>
        <button
          disabled={step === 4}
          onClick={() => setStep((s) => Math.min(4, s + 1))}
          className={`px-3 py-2 rounded-xl text-white ${accent.bar} ${
            step === 4 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}

function TagEditor({ value, onChange, placeholder }) {
  const [input, setInput] = useState("");
  const colorCycle = [
    "bg-emerald-100 text-emerald-700",
    "bg-indigo-100 text-indigo-700",
    "bg-rose-100 text-rose-700",
    "bg-amber-100 text-amber-800",
    "bg-sky-100 text-sky-700",
    "bg-violet-100 text-violet-700",
  ];
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((t, i) => (
          <span
            key={i}
            className={`inline-flex items-center gap-2 px-2 py-1 rounded-xl text-sm ${
              colorCycle[i % colorCycle.length]
            }`}
          >
            {t}
            <button
              className="text-slate-600"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 px-3 py-2 rounded-xl bg-white border"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter" && input.trim()) {
              onChange([...value, input.trim()]);
              setInput("");
            }
          }}
        />
        <button
          className="px-3 py-2 rounded-xl bg-slate-900 text-white"
          onClick={() => {
            if (input.trim()) {
              onChange([...value, input.trim()]);
              setInput("");
            }
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

function CheckboxGrid({ options, value = [], onChange }) {
  function toggle(id) {
    const set = new Set(value);
    set.has(id) ? set.delete(id) : set.add(id);
    onChange([...set]);
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <label
          key={o.id}
          className="flex items-center gap-2 p-2 rounded-xl border cursor-pointer hover:bg-slate-50"
        >
          <input
            type="checkbox"
            checked={value?.includes(o.id)}
            onChange={() => toggle(o.id)}
          />
          <span className="text-sm">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

function MultiSelect({ options, value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const selected = new Set(value);
  function toggle(opt) {
    selected.has(opt) ? selected.delete(opt) : selected.add(opt);
    onChange(Array.from(selected));
  }
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3 py-2 rounded-xl bg-white border flex items-center justify-between"
      >
        <span className="truncate text-left">
          {value?.length ? value.join(", ") : "Select…"}
        </span>
        <ChevronDown className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute z-10 mt-1 w-full bg-white border rounded-xl shadow-lg max-h-56 overflow-y-auto">
          {options.map((o) => (
            <label
              key={o}
              className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={selected.has(o)}
                onChange={() => toggle(o)}
              />
              <span className="text-sm">{o}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Data helpers for charts ---
function gen12mo() {
  const months = [
    "Oct",
    "Nov",
    "Dec",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
  ];
  const base = 185 + (Math.random() - 0.5) * 4;
  return months.map((m, i) => ({
    m,
    v: +(
      base +
      i * 0.6 +
      Math.sin(i / 3) * 1.8 +
      (Math.random() - 0.5)
    ).toFixed(2),
  }));
}

function sampleSource() {
  const arr = [
    "Gov Gazette",
    "E‑commerce Feed",
    "Newswire",
    "Port Authority",
    "Weather API",
    "NGO Report",
    "Trade Forum",
    "YouTube",
  ];
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleHeadline() {
  const arr = [
    "Kenya farmgate prices tick up on regional demand",
    "Brazil port backlog narrows; export pace improves",
    "Vietnam rainfall anomaly flagged in central highlands",
    "EU retail promos lift roasted bean demand",
    "FX volatility increases hedging costs for exporters",
    "Container rates rise; logistics pressure persists",
    "Gov updates quality inspection protocol",
  ];
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- Lightweight Test Suite (in-UI) ---
function TestSuite() {
  const [results, setResults] = useState([]);
  useEffect(() => {
    const r = runTests();
    setResults(r);
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Component Test Suite</h2>
      <Card
        title="Results"
        subtitle="auto‑run on load"
        icon={<Zap className="w-5 h-5" />}
      >
        <ul className="space-y-2">
          {results.map((t) => (
            <li key={t.name} className="flex items-start gap-2">
              {t.pass ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600" />
              )}
              <div>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-slate-500">{t.details}</div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function runTests() {
  const out = [];

  // helpers used by components (mirroring behavior)
  const addTag = (arr, t) => (t && t.trim() ? [...arr, t.trim()] : arr);
  const removeTag = (arr, idx) => arr.filter((_, i) => i !== idx);
  const toggleSet = (arr, id) => {
    const s = new Set(arr);
    s.has(id) ? s.delete(id) : s.add(id);
    return [...s];
  };

  // Test 1: Tag add
  try {
    let tags = ["arabica"];
    tags = addTag(tags, "robusta");
    const pass =
      Array.isArray(tags) && tags.length === 2 && tags.includes("robusta");
    out.push({
      name: "TagEditor add",
      pass,
      details: `expected 2 tags, got ${tags.length}`,
    });
  } catch (e) {
    out.push({ name: "TagEditor add", pass: false, details: String(e) });
  }

  // Test 2: Tag remove
  try {
    const tags = removeTag(["a", "b", "c"], 1);
    const pass = tags.join(",") === "a,c";
    out.push({
      name: "TagEditor remove",
      pass,
      details: `expected a,c -> ${tags.join(",")}`,
    });
  } catch (e) {
    out.push({ name: "TagEditor remove", pass: false, details: String(e) });
  }

  // Test 3: CheckboxGrid toggle
  try {
    const v1 = toggleSet(["x", "news"], "reddit");
    const v2 = toggleSet(v1, "news");
    const pass =
      v2.includes("x") && v2.includes("reddit") && !v2.includes("news");
    out.push({
      name: "CheckboxGrid toggle",
      pass,
      details: `final set: ${v2.join(",")}`,
    });
  } catch (e) {
    out.push({ name: "CheckboxGrid toggle", pass: false, details: String(e) });
  }

  // Test 4: MultiSelect toggle
  try {
    const v = toggleSet(["Kenya"], "Brazil");
    const pass = v.includes("Kenya") && v.includes("Brazil");
    out.push({
      name: "MultiSelect toggle",
      pass,
      details: `final: ${v.join(",")}`,
    });
  } catch (e) {
    out.push({ name: "MultiSelect toggle", pass: false, details: String(e) });
  }

  // Test 5: Forecast generator
  try {
    const arr = gen12mo();
    const pass =
      Array.isArray(arr) && arr.length === 12 && typeof arr[0].v === "number";
    out.push({
      name: "gen12mo length & shape",
      pass,
      details: `len=${arr.length}, sample=${JSON.stringify(arr[0])}`,
    });
  } catch (e) {
    out.push({
      name: "gen12mo length & shape",
      pass: false,
      details: String(e),
    });
  }

  // Return the results safely
  return out;
}

export { runTests, gen12mo, ALL_PLATFORMS, DATA_TYPES };
