"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Bug, Check, ChevronRight,
  ClipboardList, Command, Globe2, Hash, Home, Keyboard, LockKeyhole, Menu,
  Network, Search, Shield, ShieldCheck, Siren, Sparkles, Terminal, X, Zap,
} from "lucide-react";
import ToolsWorkspace from "@/components/ToolsWorkspace";
import Casebook from "@/components/Casebook";
import TerminalWorkspace from "@/components/TerminalWorkspace";
import LearningLab from "@/components/LearningLab";

type Section = "Overview" | "Toolbox" | "Terminal" | "Casebook" | "Learning Lab";
type Health = {
  app: string;
  version: string;
  integrations: { dns: boolean; nvd: boolean; ipIntel: boolean; gemini: boolean; supabase: boolean };
};

const nav = [
  { label: "Overview", icon: Home },
  { label: "Toolbox", icon: Command },
  { label: "Terminal", icon: Terminal },
  { label: "Casebook", icon: ClipboardList },
  { label: "Learning Lab", icon: BookOpen },
] as const;

const quickTools = [
  { name: "DNS Explorer", description: "Inspect public DNS records", icon: Network, tag: "LIVE LOOKUP" },
  { name: "CVE Search", description: "Search NIST vulnerability data", icon: Bug, tag: "THREAT INTEL" },
  { name: "IP Intelligence", description: "Review public IP context", icon: Globe2, tag: "LIVE LOOKUP" },
  { name: "Hash Lab", description: "Fingerprint files locally", icon: Hash, tag: "ON DEVICE" },
];

const shortcuts: { title: string; description: string; icon: typeof Shield; section?: Section; tool?: string }[] = [
  { title: "Check a domain", description: "Review DNS records and mail routing.", icon: Network, tool: "DNS Explorer" },
  { title: "Research a CVE", description: "Look up public vulnerability intelligence.", icon: Bug, tool: "CVE Search" },
  { title: "Record a finding", description: "Document evidence and remediation notes.", icon: ClipboardList, section: "Casebook" },
];

const allCommands: { label: string; detail: string; action: "section" | "tool"; value: string }[] = [
  ...nav.map((item) => ({ label: item.label, detail: "Open workspace", action: "section" as const, value: item.label })),
  ...["DNS Explorer", "CVE Search", "IP Intelligence", "MITRE ATT&CK Explorer", "Hash Lab", "Encoding Studio", "JWT Inspector", "Header Analyzer", "IOC Extractor", "Log Analyzer", "JSON Formatter", "Regex Tester", "Password Lab", "File Inspector", "AI Security Analyst"].map((name) => ({ label: name, detail: "Open defensive tool", action: "tool" as const, value: name })),
];

export default function HomePage() {
  const [section, setSection] = useState<Section>("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [toolSearch, setToolSearch] = useState("");
  const [clock, setClock] = useState("");
  const [health, setHealth] = useState<Health | null>(null);
  const [healthState, setHealthState] = useState<"loading" | "ready" | "offline">("loading");
  const [lastUpdated, setLastUpdated] = useState("");

  const visibleCommands = useMemo(
    () => allCommands.filter((item) => (item.label + " " + item.detail).toLowerCase().includes(paletteQuery.toLowerCase())).slice(0, 9),
    [paletteQuery],
  );

  useEffect(() => {
    const updateClock = () => setClock(new Intl.DateTimeFormat(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadHealth = async () => {
      try {
        const response = await fetch("/api/status", { cache: "no-store" });
        if (!response.ok) throw new Error("Status request failed");
        const data = (await response.json()) as Health;
        if (!active) return;
        setHealth(data);
        setHealthState("ready");
        setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        if (active) setHealthState("offline");
      }
    };
    loadHealth();
    const timer = window.setInterval(loadHealth, 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (!paletteOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteQuery("");
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const goTo = (next: Section) => {
    setSection(next);
    setMobileNav(false);
    setPaletteOpen(false);
  };

  const openTool = (name: string) => {
    setToolSearch(name);
    goTo("Toolbox");
  };

  const runCommand = (item: typeof allCommands[number]) => {
    if (item.action === "tool") openTool(item.value);
    else goTo(item.value as Section);
  };

  const integrationCount = health ? [health.integrations.dns, health.integrations.nvd, health.integrations.ipIntel].filter(Boolean).length : 0;

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><ShieldCheck size={23}/></div>
          <div><div className="brand-title">PHANTOM<span>DEFENSE</span></div><div className="brand-sub">SECURITY WORKSTATION</div></div>
          <button className="icon-button close-mobile" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18}/></button>
        </div>
        <div className="workspace-label">WORKSPACE <span className="live-dot"/> LOCAL MODE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {nav.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${section === label ? "active" : ""}`} onClick={() => goTo(label)}>
              <Icon size={18}/><span>{label}</span>
              {label === "Toolbox" && <span className="nav-count">15</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider"/>
        <div className="workspace-label">INTELLIGENCE</div>
        <div className="nav-list muted-nav">
          <button className="nav-item" onClick={() => openTool("DNS Explorer")}><Globe2 size={18}/><span>OSINT & DNS</span></button>
          <button className="nav-item" onClick={() => openTool("CVE Search")}><Bug size={18}/><span>Vulnerability Intel</span></button>
          <button className="nav-item" onClick={() => goTo("Casebook")}><Siren size={18}/><span>Incident Response</span></button>
        </div>
        <div className="sidebar-bottom">
          <div className="status-card">
            <div className="status-card-top"><span className={`status-orb ${healthState === "offline" ? "is-offline" : ""}`}/><span>CORE SYSTEMS</span><span className={healthState === "offline" ? "status-offline" : "status-healthy"}>{healthState === "loading" ? "CHECKING" : healthState === "offline" ? "OFFLINE" : "ONLINE"}</span></div>
            <div className="status-line"><span>Browser tools</span><b>Available</b></div>
            <div className="status-line"><span>Data APIs</span><b className="status-optional">{health ? `${integrationCount}/3 routes` : "Checking"}</b></div>
            <div className="status-line"><span>Database</span><b className="status-optional">{health?.integrations.supabase ? "Connected" : "Optional"}</b></div>
          </div>
          <div className="profile-row"><div className="avatar">P</div><div className="profile-copy"><b>PHΛNTOM_0x404</b><span>Workspace owner</span></div><span className="profile-dot"/></div>
        </div>
      </aside>

      {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
      <section className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
          <div className="breadcrumb"><span>PHANTOM</span><ChevronRight size={14}/><b>{section.toUpperCase()}</b></div>
          <div className="topbar-actions">
            <button className="global-search" onClick={() => { setPaletteOpen(true); setPaletteQuery(""); setPaletteIndex(0); }} aria-label="Open command palette">
              <Search size={15}/><span>Search anything...</span><kbd>⌘ K</kbd>
            </button>
            <div className="system-clock"><span className="live-dot"/>{healthState === "offline" ? "STATUS UNKNOWN" : "SYSTEM ONLINE"}<i/>{clock}</div>
            <div className="top-avatar">P</div>
          </div>
        </header>

        <div className="page-wrap">
          {section === "Overview" && <>
            <div className="dashboard-welcome">
              <div>
                <div className="eyebrow"><span className="eyebrow-line"/> DEFENSIVE SECURITY PLATFORM / 1.0.0</div>
                <h1>See the signal.<br/><span>Defend with clarity.</span></h1>
                <p className="hero-description">A practical security workspace for public-data intelligence, local analysis, investigation notes, and remediation learning.</p>
                <div className="hero-actions">
                  <button className="button-primary" onClick={() => goTo("Toolbox")}><Zap size={16}/> Open toolkit <ArrowUpRight size={15}/></button>
                  <button className="button-secondary" onClick={() => goTo("Learning Lab")}><BookOpen size={16}/> Explore learning lab</button>
                </div>
                <div className="welcome-meta"><span><ShieldCheck size={14}/> DEFENSIVE BY DESIGN</span><span><LockKeyhole size={14}/> LOCAL ANALYSIS FIRST</span></div>
              </div>
              <div className="hero-visual">
                <div className="radar-ring ring-one"/><div className="radar-ring ring-two"/><div className="radar-ring ring-three"/>
                <div className="radar-cross horizontal"/><div className="radar-cross vertical"/><div className="radar-sweep"/>
                <div className="radar-core"><Shield size={31}/></div>
                <span className="radar-tag tag-a">DEFENSE / READY</span><span className="radar-tag tag-b">SCOPE: AUTHORISED</span>
                <span className="radar-coordinate">PHANTOM / 0x404</span>
              </div>
            </div>

            <div className="section-heading dashboard-section-heading">
              <div><div className="eyebrow">WORKSPACE SNAPSHOT</div><h2>Your security workspace</h2></div>
              <span className={`health-pill ${healthState}`}><i/>{healthState === "loading" ? "CHECKING SERVICES" : healthState === "offline" ? "STATUS UNAVAILABLE" : "STATUS API CONNECTED"}</span>
            </div>
            <div className="metric-grid dashboard-metrics">
              <Metric icon={<Command size={18}/>} label="Defensive tools" value="15" note="Local utilities and live lookups" accent="green"/>
              <Metric icon={<Globe2 size={18}/>} label="Data integrations" value={health ? String(integrationCount) : "—"} note="DNS · NVD · IP intelligence" accent="purple"/>
              <Metric icon={<Sparkles size={18}/>} label="AI analyst" value={health?.integrations.gemini ? "Ready" : "Optional"} note={health?.integrations.gemini ? "Gemini key detected" : "Add your key to enable"} accent="amber"/>
              <Metric icon={<ClipboardList size={18}/>} label="Case storage" value={health?.integrations.supabase ? "Cloud" : "Local"} note={health?.integrations.supabase ? "Supabase configured" : "Notes stay in this browser"} accent="blue"/>
            </div>

            <div className="dashboard-main-grid">
              <section className="panel launch-panel">
                <div className="panel-heading"><div><div className="eyebrow">START A WORKFLOW</div><h3>Quick launch</h3><p>Jump straight into a defensive check.</p></div><button className="text-link" onClick={() => goTo("Toolbox")}>View all 15 <ArrowUpRight size={14}/></button></div>
                <div className="quick-grid enhanced-quick-grid">
                  {quickTools.map(({name,description,icon:Icon,tag}) => (
                    <button key={name} className="quick-tool enhanced-quick-tool" onClick={() => openTool(name)}>
                      <span className="quick-icon"><Icon size={18}/></span><span className="quick-copy"><b>{name}</b><small>{description}</small></span><span className="quick-tag">{tag}</span><ArrowUpRight size={14}/>
                    </button>
                  ))}
                </div>
              </section>
              <section className="panel connection-panel">
                <div className="panel-heading"><div><div className="eyebrow">SERVICE HEALTH</div><h3>Integrations</h3><p>{lastUpdated ? `Updated at ${lastUpdated}` : "Checking configuration"}</p></div><span className="status-badge">{healthState === "ready" ? "LIVE" : "CHECK"}</span></div>
                <StatusRow name="Browser utilities" status="Available" state="good"/>
                <StatusRow name="DNS lookup route" status={health?.integrations.dns ? "Enabled" : healthState === "offline" ? "Unknown" : "Checking"} state={health?.integrations.dns ? "good" : "neutral"}/>
                <StatusRow name="NIST CVE search" status={health?.integrations.nvd ? "Enabled" : healthState === "offline" ? "Unknown" : "Checking"} state={health?.integrations.nvd ? "good" : "neutral"}/>
                <StatusRow name="IP intelligence" status={health?.integrations.ipIntel ? "Enabled" : healthState === "offline" ? "Unknown" : "Checking"} state={health?.integrations.ipIntel ? "good" : "neutral"}/>
                <StatusRow name="Gemini analyst" status={health?.integrations.gemini ? "Configured" : "Needs key"} state={health?.integrations.gemini ? "good" : "optional"}/>
                <StatusRow name="Supabase" status={health?.integrations.supabase ? "Configured" : "Optional"} state={health?.integrations.supabase ? "good" : "optional"}/>
              </section>
            </div>

            <section className="workflow-section">
              <div className="section-heading"><div><div className="eyebrow">RECOMMENDED FLOW</div><h2>From signal to action</h2></div><span className="subtle-label">3 SIMPLE STEPS</span></div>
              <div className="workflow-grid">
                {shortcuts.map(({title,description,icon:Icon,section:target,tool},index) => (
                  <button className="workflow-card" key={title} onClick={() => target ? goTo(target) : openTool(tool || "DNS Explorer")}>
                    <div className="workflow-number">0{index+1}</div><span className="workflow-icon"><Icon size={18}/></span><b>{title}</b><p>{description}</p><span className="workflow-link">Open step <ArrowRight size={14}/></span>
                  </button>
                ))}
              </div>
            </section>

            <div className="notice-strip improved-notice"><div className="notice-icon"><LockKeyhole size={17}/></div><div><b>Designed for authorised defence.</b><span>Passive public-data lookups and local analysis are enabled. No arbitrary server shell, port scanner, or unauthorised active testing is exposed.</span></div><button onClick={() => goTo("Learning Lab")}>Read safety notes <ArrowUpRight size={14}/></button></div>
          </>}

          {section === "Toolbox" && <ToolsWorkspace initialSearch={toolSearch}/>}
          {section === "Terminal" && <TerminalWorkspace/>}
          {section === "Casebook" && <Casebook/>}
          {section === "Learning Lab" && <LearningLab/>}

          <footer className="footer"><span>PHANTOM CYBER DEFENSE <i/> SEE THREATS. UNDERSTAND RISKS. DEFEND SMARTER.</span><b>Made with 💜 by Phantom · PHΛNTOM_0x404</b></footer>
        </div>
      </section>

      {paletteOpen && <div className="command-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}>
        <section className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={(event) => {
          if (event.key === "ArrowDown") { event.preventDefault(); setPaletteIndex((index) => visibleCommands.length ? (index + 1) % visibleCommands.length : 0); }
          if (event.key === "ArrowUp") { event.preventDefault(); setPaletteIndex((index) => visibleCommands.length ? (index - 1 + visibleCommands.length) % visibleCommands.length : 0); }
          if (event.key === "Enter" && visibleCommands[paletteIndex]) { event.preventDefault(); runCommand(visibleCommands[paletteIndex]); }
        }}>
          <div className="command-search-row"><Search size={18}/><input autoFocus value={paletteQuery} onChange={(event) => { setPaletteQuery(event.target.value); setPaletteIndex(0); }} placeholder="Search pages and defensive tools..." aria-label="Search pages and tools"/><kbd>ESC</kbd></div>
          <div className="command-hint">NAVIGATE WORKSPACE <span>{visibleCommands.length} RESULTS</span></div>
          <div className="command-results">
            {visibleCommands.map((item) => <button key={item.action + item.value} className={visibleCommands.indexOf(item) === paletteIndex ? "command-active" : ""} onMouseEnter={() => setPaletteIndex(visibleCommands.indexOf(item))} onClick={() => runCommand(item)}><span className="command-result-icon">{item.action === "section" ? <Command size={16}/> : <Zap size={16}/>}</span><span><b>{item.label}</b><small>{item.detail}</small></span><ChevronRight size={15}/></button>)}
            {visibleCommands.length === 0 && <div className="command-empty">No matching pages or tools. Try “DNS”, “CVE”, or “Casebook”.</div>}
          </div>
          <div className="command-footer"><span><Keyboard size={13}/> QUICK ACCESS</span><span><kbd>↑</kbd><kbd>↓</kbd> Browse <kbd>↵</kbd> Open <kbd>ESC</kbd> Close</span></div>
        </section>
      </div>}
    </main>
  );
}

function Metric({icon,label,value,note,accent}:{icon:React.ReactNode;label:string;value:string;note:string;accent:string}) {
  return <div className={`metric-card metric-${accent}`}><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-trend">WORKSPACE</span></div><div className="metric-value">{value}</div><div className="metric-label">{label}</div><div className="metric-note">{note}</div></div>;
}

function StatusRow({name,status,state="neutral"}:{name:string;status:string;state?:"good"|"neutral"|"optional"}) {
  return <div className="status-row"><span>{name}</span><b className={state === "good" ? "status-good" : state === "optional" ? "status-optional" : ""}><i className={state === "good" ? "dot-good" : "dot-neutral"}/>{status}</b></div>;
}
