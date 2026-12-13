"use client";
import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowUpRight, Bell, BookOpen, Bug, ChevronRight,
  ClipboardList, Command, Globe2, Hash, Home, LockKeyhole, Menu, Network,
  Shield, ShieldCheck, ShieldHalf, Siren, Terminal, X, Zap,
} from "lucide-react";
import ToolsWorkspace from "@/components/ToolsWorkspace";
import Casebook from "@/components/Casebook";
import TerminalWorkspace from "@/components/TerminalWorkspace";
import LearningLab from "@/components/LearningLab";

type Section = "Overview" | "Toolbox" | "Terminal" | "Casebook" | "Learning Lab";
const nav = [
  { label: "Overview", icon: Home },
  { label: "Toolbox", icon: Command },
  { label: "Terminal", icon: Terminal },
  { label: "Casebook", icon: ClipboardList },
  { label: "Learning Lab", icon: BookOpen },
] as const;
const toolPills = ["DNS Explorer", "CVE Search", "IP Intelligence", "Hash Lab", "Log Analyzer"];

export default function HomePage() {
  const [section, setSection] = useState<Section>("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const currentTime = useMemo(() => new Intl.DateTimeFormat("en", { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date()), []);

  return <main className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand-lockup"><div className="brand-mark"><ShieldCheck size={23}/></div><div><div className="brand-title">PHANTOM<span>DEFENSE</span></div><div className="brand-sub">SECURITY WORKSTATION</div></div><button className="icon-button close-mobile" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE <span className="live-dot"/> LOCAL MODE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {nav.map(({label, icon: Icon}) => <button key={label} className={`nav-item ${section===label ? "active" : ""}`} onClick={() => { setSection(label); setMobileNav(false); }}><Icon size={18}/><span>{label}</span>{label==="Toolbox" && <span className="nav-count">15</span>}</button>)}
      </nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">INTELLIGENCE</div>
      <div className="nav-list muted-nav"><button className="nav-item" onClick={() => setSection("Toolbox")}><Globe2 size={18}/><span>OSINT & DNS</span></button><button className="nav-item" onClick={() => setSection("Toolbox")}><Bug size={18}/><span>Vulnerability Intel</span></button><button className="nav-item" onClick={() => setSection("Casebook")}><Siren size={18}/><span>Incident Response</span></button></div>
      <div className="sidebar-bottom"><div className="status-card"><div className="status-card-top"><span className="status-orb"/><span>CORE SYSTEMS</span><span className="status-healthy">READY</span></div><div className="status-line"><span>Browser tools</span><b>Operational</b></div><div className="status-line"><span>External APIs</span><b className="status-optional">On demand</b></div><div className="status-line"><span>Database</span><b className="status-optional">Not connected</b></div></div><div className="profile-row"><div className="avatar">P</div><div className="profile-copy"><b>PHΛNTOM_0x404</b><span>Workspace owner</span></div><span className="profile-dot"/></div></div>
    </aside>

    {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
    <section className="main-column">
      <header className="topbar"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb"><span>PHANTOM</span><ChevronRight size={14}/><b>{section.toUpperCase()}</b></div><div className="topbar-actions"><div className="system-clock"><span className="live-dot"/> SYSTEM READY <i/> {currentTime}</div><button className="icon-button" aria-label="Notifications"><Bell size={18}/><span className="notification-dot"/></button><div className="top-avatar">P</div></div></header>
      <div className="page-wrap">
        {section === "Overview" && <>
          <div className="hero-row"><div><div className="eyebrow"><span className="eyebrow-line"/> DEFENSIVE SECURITY PLATFORM / 1.0.0</div><h1>See the signal.<br/><span>Defend with clarity.</span></h1><p className="hero-description">Your browser-based security workspace for understanding exposure, investigating indicators, and turning findings into action.</p><div className="hero-actions"><button className="button-primary" onClick={() => setSection("Toolbox")}><Zap size={16}/> Open toolkit <ArrowUpRight size={15}/></button><button className="button-secondary" onClick={() => setSection("Learning Lab")}><BookOpen size={16}/> Explore learning lab</button></div></div><div className="hero-visual"><div className="radar-ring ring-one"/><div className="radar-ring ring-two"/><div className="radar-ring ring-three"/><div className="radar-cross horizontal"/><div className="radar-cross vertical"/><div className="radar-sweep"/><div className="radar-core"><Shield size={31}/></div><span className="radar-tag tag-a">DEFENSE / ACTIVE</span><span className="radar-tag tag-b">SCOPE: LOCAL</span><span className="radar-coordinate">06°31'N&nbsp; 03°22'E</span></div></div>
          <div className="section-heading"><div><div className="eyebrow">WORKSPACE SNAPSHOT</div><h2>Security posture</h2></div><span className="subtle-label">LIVE DATA ONLY <span className="live-dot"/></span></div>
          <div className="metric-grid"><Metric icon={<ShieldHalf size={18}/>} label="Tracked assets" value="—" note="Connect a database to begin"/><Metric icon={<AlertTriangle size={18}/>} label="Open findings" value="—" note="No imported records"/><Metric icon={<Siren size={18}/>} label="Active incidents" value="—" note="No incident records"/><Metric icon={<Activity size={18}/>} label="Security checks" value="—" note="Activity tracking not connected"/></div>
          <div className="content-grid"><div className="panel recent-panel"><div className="panel-heading"><div><h3>Quick launch</h3><p>Start with a defensive check</p></div><button className="text-link" onClick={() => setSection("Toolbox")}>All tools <ArrowUpRight size={14}/></button></div><div className="quick-grid">{toolPills.map((t,i)=><button key={t} className="quick-tool" onClick={() => setSection("Toolbox")}><span className="quick-icon">{[<Network size={18}/>,<Bug size={18}/>,<Globe2 size={18}/>,<Hash size={18}/>,<Activity size={18}/>][i]}</span><span>{t}</span><ArrowUpRight size={14}/></button>)}</div></div><div className="panel status-panel"><div className="panel-heading"><div><h3>Connection status</h3><p>Service configuration</p></div><span className="status-badge">LOCAL</span></div><StatusRow name="Browser utilities" status="Available" good/><StatusRow name="DNS over HTTPS" status="On demand"/><StatusRow name="NVD CVE API" status="On demand"/><StatusRow name="Gemini analyst" status="Needs API key"/><StatusRow name="Supabase database" status="Not configured"/></div></div>
          <div className="notice-strip"><div className="notice-icon"><LockKeyhole size={17}/></div><div><b>Designed for authorised defence.</b><span>Passive public-data lookups and local analysis are enabled. Active target testing is intentionally gated behind ownership verification and a separate isolated lab.</span></div><button onClick={() => setSection("Learning Lab")}>Read safety notes <ArrowUpRight size={14}/></button></div>
        </>}
        {section === "Toolbox" && <ToolsWorkspace/>}
        {section === "Terminal" && <TerminalWorkspace/>}
        {section === "Casebook" && <Casebook/>}
        {section === "Learning Lab" && <LearningLab/>}
        <footer className="footer"><span>PHANTOM CYBER DEFENSE <i/> SEE THREATS. UNDERSTAND RISKS. DEFEND SMARTER.</span><b>Made with 💜 by Phantom · PHΛNTOM_0x404</b></footer>
      </div>
    </section>
  </main>;
}
function Metric({icon,label,value,note}:{icon:React.ReactNode;label:string;value:string;note:string}){return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-trend">WORKSPACE</span></div><div className="metric-value">{value}</div><div className="metric-label">{label}</div><div className="metric-note">{note}</div></div>}
function StatusRow({name,status,good=false}:{name:string;status:string;good?:boolean}){return <div className="status-row"><span>{name}</span><b className={good?"status-good":""}><i className={good?"dot-good":"dot-neutral"}/>{status}</b></div>}
