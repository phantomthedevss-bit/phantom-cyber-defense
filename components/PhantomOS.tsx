"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType, type PointerEvent as ReactPointerEvent } from "react";
import {
  Activity, AppWindow, ArrowUpRight, BookOpen, Bug, CheckCircle2, ChevronRight,
  Clock3, Cloud, Command, Download, FolderOpen, GraduationCap, Globe2, HardDrive,
  Hash, Info, Keyboard, LockKeyhole, Menu, Minus, Monitor, Network, Power,
  Search, Settings2, Shield, ShieldCheck, Sparkles, Square, Terminal, Wifi, X, Zap,
} from "lucide-react";
import ToolsWorkspace from "@/components/ToolsWorkspace";
import TerminalWorkspace from "@/components/TerminalWorkspace";
import Casebook from "@/components/Casebook";
import LearningLab from "@/components/LearningLab";

type AppId = "security" | "toolbox" | "terminal" | "casebook" | "academy" | "systems" | "settings" | "about";
type IconType = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
type AppDefinition = { id: AppId; title: string; subtitle: string; icon: IconType; category: string };
type OSWindow = { id: AppId; x: number; y: number; width: number; height: number; z: number; minimized: boolean; maximized: boolean };
type Health = { app: string; version: string; mode?: string; integrations: { dns: boolean; nvd: boolean; ipIntel: boolean; gemini: boolean; supabase: boolean }; timestamp?: string };
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };

const APP_LIST: AppDefinition[] = [
  { id: "security", title: "Security Center", subtitle: "Workspace overview and launchpad", icon: ShieldCheck, category: "System" },
  { id: "toolbox", title: "Toolbox", subtitle: "15 defensive analysis tools", icon: Command, category: "Security" },
  { id: "terminal", title: "Terminal", subtitle: "Approved command interface", icon: Terminal, category: "Security" },
  { id: "casebook", title: "Casebook", subtitle: "Investigation notes and findings", icon: FolderOpen, category: "Workspace" },
  { id: "academy", title: "Learning Lab", subtitle: "Defensive security lessons", icon: GraduationCap, category: "Learning" },
  { id: "systems", title: "System Monitor", subtitle: "Cloud services and device capabilities", icon: Activity, category: "System" },
  { id: "settings", title: "Settings", subtitle: "Workspace preferences and install", icon: Settings2, category: "System" },
  { id: "about", title: "About Phantom OS", subtitle: "Platform information and boundaries", icon: Info, category: "System" },
];

const DOCK_APPS: AppId[] = ["security", "toolbox", "terminal", "casebook", "academy", "systems"];
const appDefinition = (id: AppId) => APP_LIST.find((app) => app.id === id)!;

export default function PhantomOS() {
  const [windows, setWindows] = useState<OSWindow[]>([]);
  const [activeWindow, setActiveWindow] = useState<AppId | null>(null);
  const [zCounter, setZCounter] = useState(10);
  const [startOpen, setStartOpen] = useState(false);
  const [launcherQuery, setLauncherQuery] = useState("");
  const [clock, setClock] = useState("");
  const [health, setHealth] = useState<Health | null>(null);
  const [healthState, setHealthState] = useState<"checking" | "online" | "offline">("checking");
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [toolToOpen, setToolToOpen] = useState("");
  const [booting, setBooting] = useState(true);
  const [reducedEffects, setReducedEffects] = useState(false);
  const [selectedDesktopApp, setSelectedDesktopApp] = useState<AppId | null>(null);
  const dragRef = useRef<{ id: AppId; pointerX: number; pointerY: number; x: number; y: number } | null>(null);

  const visibleApps = useMemo(
    () => APP_LIST.filter((app) => (app.title + " " + app.subtitle + " " + app.category).toLowerCase().includes(launcherQuery.toLowerCase())),
    [launcherQuery],
  );
  const activeApps = windows.filter((item) => !item.minimized);

  const bringToFront = (id: AppId) => {
    setZCounter((value) => value + 1);
    setWindows((current) => current.map((item) => item.id === id ? { ...item, minimized: false, z: zCounter + 1 } : item));
    setActiveWindow(id);
  };

  const launchApp = (id: AppId) => {
    setStartOpen(false);
    setLauncherQuery("");
    setSelectedDesktopApp(id);
    setWindows((current) => {
      const existing = current.find((item) => item.id === id);
      if (existing) return current.map((item) => item.id === id ? { ...item, minimized: false, z: zCounter + 1 } : item);
      const offset = (current.length % 5) * 26;
      const width = id === "toolbox" ? Math.min(1160, Math.max(340, window.innerWidth - 110)) : id === "security" || id === "systems" ? Math.min(900, Math.max(340, window.innerWidth - 110)) : Math.min(850, Math.max(340, window.innerWidth - 110));
      const height = id === "toolbox" ? Math.min(790, Math.max(440, window.innerHeight - 150)) : Math.min(720, Math.max(410, window.innerHeight - 150));
      return [...current, { id, x: Math.max(12, Math.min(110 + offset, window.innerWidth - width - 12)), y: Math.max(12, 34 + offset), width, height, z: zCounter + 1, minimized: false, maximized: false }];
    });
    setZCounter((value) => value + 1);
    setActiveWindow(id);
  };

  const openTool = (tool: string) => {
    setToolToOpen(tool);
    launchApp("toolbox");
  };

  const closeApp = (id: AppId) => {
    setWindows((current) => current.filter((item) => item.id !== id));
    setActiveWindow((current) => current === id ? null : current);
  };

  const minimizeApp = (id: AppId) => {
    setWindows((current) => current.map((item) => item.id === id ? { ...item, minimized: true } : item));
    setActiveWindow((current) => current === id ? null : current);
  };

  const toggleMaximize = (id: AppId) => {
    bringToFront(id);
    setWindows((current) => current.map((item) => item.id === id ? { ...item, maximized: !item.maximized } : item));
  };

  useEffect(() => {
    const updateClock = () => setClock(new Intl.DateTimeFormat(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const response = await fetch("/api/status", { cache: "no-store" });
        if (!response.ok) throw new Error("Status API unavailable");
        const data = (await response.json()) as Health;
        if (!active) return;
        setHealth(data);
        setHealthState("online");
      } catch {
        if (active) setHealthState("offline");
      }
    };
    loadStatus();
    const timer = window.setInterval(loadStatus, 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    try {
      setReducedEffects(localStorage.getItem("phantom-os-reduced-effects") === "true");
    } catch {}
    const timer = window.setTimeout(() => {
      setBooting(false);
      setWindows([{ id: "security", x: Math.max(20, Math.min(170, window.innerWidth - 940)), y: 42, width: Math.min(900, Math.max(340, window.innerWidth - 40)), height: Math.min(700, Math.max(420, window.innerHeight - 130)), z: 11, minimized: false, maximized: false }]);
      setActiveWindow("security");
      setZCounter(11);
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstall);
    return () => window.removeEventListener("beforeinstallprompt", onInstall);
  }, []);

  useEffect(() => {
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setStartOpen((open) => !open);
        setLauncherQuery("");
      }
      if (event.key === "Escape") {
        setStartOpen(false);
        setInstallHelp(false);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  useEffect(() => {
    const onMove = (event: globalThis.PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = event.clientX - drag.pointerX;
      const dy = event.clientY - drag.pointerY;
      setWindows((current) => current.map((item) => item.id === drag.id ? {
        ...item,
        x: Math.max(0, Math.min(window.innerWidth - 180, drag.x + dx)),
        y: Math.max(0, Math.min(window.innerHeight - 130, drag.y + dy)),
      } : item));
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>, item: OSWindow) => {
    if (item.maximized || (event.target as HTMLElement).closest("button")) return;
    event.preventDefault();
    bringToFront(item.id);
    dragRef.current = { id: item.id, pointerX: event.clientX, pointerY: event.clientY, x: item.x, y: item.y };
  };

  const install = async () => {
    if (!installPrompt) {
      setInstallHelp(true);
      return;
    }
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } finally {
      setInstallPrompt(null);
    }
  };

  const saveEffects = (value: boolean) => {
    setReducedEffects(value);
    try { localStorage.setItem("phantom-os-reduced-effects", String(value)); } catch {}
  };

  return (
    <main className={`phantom-os ${reducedEffects ? "os-reduced-effects" : ""}`}>
      <header className="os-topbar">
        <button className="os-brand-button" onClick={() => setStartOpen((open) => !open)} aria-label="Open Phantom launcher">
          <span className="os-brand-mark"><ShieldCheck size={16}/></span><b>PHANTOM<span> OS</span></b>
        </button>
        <div className="os-top-center"><span className="os-online-dot"/>{healthState === "online" ? "CLOUD SERVICES CONNECTED" : healthState === "checking" ? "CHECKING SERVICES" : "SERVICE STATUS UNAVAILABLE"}<i/>DEFENSIVE WORKSPACE</div>
        <div className="os-top-right">
          <button className="os-top-icon" onClick={() => launchApp("systems")} title="System monitor"><Activity size={15}/></button>
          <span className="os-top-clock">{clock}</span>
          <button className="os-top-icon" onClick={install} title="Install Phantom OS"><Download size={15}/></button>
        </div>
      </header>

      <section className="os-desktop" onPointerDown={(event) => { if (event.target === event.currentTarget) { setSelectedDesktopApp(null); setStartOpen(false); } }}>
        <div className="os-wallpaper-grid"/>
        <div className="os-wallpaper-orb os-orb-one"/>
        <div className="os-wallpaper-orb os-orb-two"/>
        <div className="os-wallpaper-copy"><span>PHANTOM / 0x404</span><b>DEFEND THE<br/>DIGITAL SPACE.</b><small>SEE THE SIGNAL. UNDERSTAND THE RISK. RESPOND WITH CLARITY.</small></div>

        <div className="os-desktop-icons" aria-label="Desktop applications">
          {APP_LIST.map((app) => {
            const Icon = app.icon;
            return (
              <button key={app.id} className={`os-desktop-icon ${selectedDesktopApp === app.id ? "selected" : ""}`} onClick={() => launchApp(app.id)} onContextMenu={(event) => { event.preventDefault(); launchApp(app.id); }}>
                <span className="os-desktop-icon-art"><Icon size={22}/></span><span>{app.title}</span>
              </button>
            );
          })}
        </div>

        {windows.filter((item) => !item.minimized).sort((a,b) => a.z-b.z).map((item) => {
          const app = appDefinition(item.id);
          const Icon = app.icon;
          return (
            <section key={item.id} className={`os-window ${activeWindow === item.id ? "focused" : ""} ${item.maximized ? "maximized" : ""}`} style={{ left: item.maximized ? 0 : item.x, top: item.maximized ? 0 : item.y, width: item.maximized ? "100%" : item.width, height: item.maximized ? "100%" : item.height, zIndex: item.z }} onPointerDown={() => bringToFront(item.id)} aria-label={app.title}>
              <div className="os-window-titlebar" onPointerDown={(event) => beginDrag(event, item)}>
                <div className="os-window-title"><span className="os-window-app-icon"><Icon size={14}/></span><span>{app.title}</span><small>{app.category.toUpperCase()}</small></div>
                <div className="os-window-controls">
                  <button onClick={() => minimizeApp(item.id)} aria-label={`Minimize ${app.title}`}><Minus size={13}/></button>
                  <button onClick={() => toggleMaximize(item.id)} aria-label={`Maximize ${app.title}`}><Square size={11}/></button>
                  <button className="os-window-close" onClick={() => closeApp(item.id)} aria-label={`Close ${app.title}`}><X size={14}/></button>
                </div>
              </div>
              <div className="os-window-content">
                {item.id === "security" && <SecurityCenter health={health} healthState={healthState} onOpen={launchApp} onTool={openTool}/>}
                {item.id === "toolbox" && <ToolsWorkspace key={toolToOpen || "all-tools"} initialSearch={toolToOpen}/>}
                {item.id === "terminal" && <TerminalWorkspace/>}
                {item.id === "casebook" && <Casebook/>}
                {item.id === "academy" && <LearningLab/>}
                {item.id === "systems" && <SystemMonitor health={health} healthState={healthState}/>}
                {item.id === "settings" && <SettingsApp install={install} installAvailable={!!installPrompt} reducedEffects={reducedEffects} onReducedEffects={saveEffects}/>}
                {item.id === "about" && <AboutApp/>}
              </div>
              <div className="os-window-status"><span><i/> {app.title.toUpperCase()}</span><span>PHANTOM OS · WEB WORKSTATION</span></div>
            </section>
          );
        })}

        {startOpen && <div className="os-start-menu">
          <div className="os-start-heading"><div><b>Phantom launcher</b><small>Choose an application</small></div><span className="os-start-avatar">P</span></div>
          <label className="os-launcher-search"><Search size={15}/><input value={launcherQuery} onChange={(event) => setLauncherQuery(event.target.value)} placeholder="Search apps..." autoFocus/><kbd>CTRL K</kbd></label>
          <div className="os-start-apps">
            {visibleApps.map((app) => {
              const Icon = app.icon;
              return <button key={app.id} onClick={() => launchApp(app.id)}><span><Icon size={17}/></span><div><b>{app.title}</b><small>{app.subtitle}</small></div><ChevronRight size={14}/></button>;
            })}
            {visibleApps.length === 0 && <p className="os-empty-search">No app found. Try “toolbox” or “casebook”.</p>}
          </div>
          <div className="os-start-footer"><span><ShieldCheck size={14}/> DEFENSIVE MODE</span><button onClick={() => launchApp("settings")}><Settings2 size={14}/> Settings</button></div>
        </div>}
      </section>

      <footer className="os-taskbar">
        <button className={`os-start-button ${startOpen ? "active" : ""}`} onClick={() => setStartOpen((open) => !open)}><span className="os-start-mark"><Shield size={16}/></span><b>Start</b></button>
        <div className="os-dock">
          {DOCK_APPS.map((id) => {
            const app = appDefinition(id);
            const Icon = app.icon;
            const isOpen = windows.some((item) => item.id === id);
            return <button key={id} className={`os-dock-button ${activeWindow === id ? "active" : ""} ${isOpen ? "running" : ""}`} onClick={() => {
              const found = windows.find((item) => item.id === id);
              if (found && !found.minimized && activeWindow === id) minimizeApp(id);
              else launchApp(id);
            }} title={app.title}><Icon size={18}/><i/></button>;
          })}
        </div>
        <div className="os-taskbar-spacer"/>
        <button className="os-tray-button" onClick={() => launchApp("systems")}><Cloud size={14}/><span>{healthState === "online" ? "Cloud online" : healthState === "checking" ? "Checking" : "Offline"}</span></button>
        <button className="os-tray-button os-clock-button" onClick={() => launchApp("systems")}><Wifi size={14}/><span>{clock}</span></button>
      </footer>

      {installHelp && <div className="os-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setInstallHelp(false); }}>
        <section className="os-install-modal" role="dialog" aria-modal="true" aria-label="Install Phantom OS">
          <button className="os-modal-close" onClick={() => setInstallHelp(false)} aria-label="Close"><X size={16}/></button>
          <span className="os-modal-icon"><Download size={22}/></span><h2>Install Phantom OS</h2>
          <p>Use your browser’s install option to add Phantom OS to your device as an app.</p>
          <div><b>Chrome / Edge on desktop</b><span>Open the browser menu and choose “Install page as app” or “Install Phantom OS”.</span></div>
          <div><b>Android</b><span>Open the browser menu and choose “Install app” or “Add to Home screen”.</span></div>
          <div><b>iPhone / iPad</b><span>In Safari, tap Share, then choose “Add to Home Screen”.</span></div>
        </section>
      </div>}

      {booting && <div className="os-boot-screen"><div className="os-boot-logo"><ShieldCheck size={36}/></div><b>PHANTOM<span> OS</span></b><small>INITIALISING DEFENSIVE WORKSPACE</small><div className="os-boot-progress"><i/></div><span className="os-boot-byline">MADE WITH 💜 BY PHANTOM</span></div>}
    </main>
  );
}

function SecurityCenter({ health, healthState, onOpen, onTool }: { health: Health | null; healthState: "checking" | "online" | "offline"; onOpen: (id: AppId) => void; onTool: (tool: string) => void }) {
  const services = [
    { label: "DNS resolver", active: !!health?.integrations.dns, detail: "Server API · public DNS-over-HTTPS" },
    { label: "NIST vulnerability data", active: !!health?.integrations.nvd, detail: "Server API · CVE intelligence" },
    { label: "IP intelligence", active: !!health?.integrations.ipIntel, detail: "Server API · public IP context" },
    { label: "AI analyst", active: !!health?.integrations.gemini, detail: "Optional · Gemini API key required" },
  ];
  return <div className="os-app-page os-security-center">
    <div className="os-app-kicker"><span className="os-live-pulse"/> PHANTOM CYBER DEFENSE / WORKSTATION</div>
    <div className="os-app-hero"><div><h1>Welcome back,<br/><span>Operator.</span></h1><p>Your defensive security workspace is ready. Open an app, investigate public data, document findings, and learn safer remediation.</p><div className="os-app-hero-actions"><button className="os-primary-button" onClick={() => onOpen("toolbox")}><Zap size={15}/> Open toolbox</button><button className="os-secondary-button" onClick={() => onOpen("systems")}><Activity size={15}/> System monitor</button></div></div><div className="os-shield-visual"><div/><div/><ShieldCheck size={40}/></div></div>
    <div className="os-app-section-heading"><div><small>WORKSPACE</small><h2>Applications</h2></div><span>8 INSTALLED</span></div>
    <div className="os-app-grid">
      {APP_LIST.filter((app) => app.id !== "security").map((app) => {
        const Icon = app.icon;
        return <button key={app.id} className="os-app-card" onClick={() => onOpen(app.id)}><span><Icon size={19}/></span><b>{app.title}</b><small>{app.subtitle}</small><ArrowUpRight size={14}/></button>;
      })}
    </div>
    <div className="os-app-bottom-grid">
      <section className="os-service-panel"><div className="os-panel-heading"><div><small>CONNECTED SERVICES</small><h3>Cloud service status</h3></div><span className={`os-status-chip ${healthState}`}>{healthState.toUpperCase()}</span></div>
        {services.map((service) => <div className="os-service-row" key={service.label}><span className={service.active ? "is-active" : "is-inactive"}/><div><b>{service.label}</b><small>{service.detail}</small></div><strong>{service.active ? "READY" : service.label === "AI analyst" ? "OPTIONAL" : healthState === "offline" ? "UNKNOWN" : "UNAVAILABLE"}</strong></div>)}
      </section>
      <section className="os-local-panel"><div className="os-panel-heading"><div><small>DEVICE CAPABILITIES</small><h3>Local workspace</h3></div><HardDrive size={17}/></div><p>Hashing, JSON tools, JWT inspection, encoding and case notes run in your browser. These do not require a remote command server.</p><div className="os-local-foot"><LockKeyhole size={14}/> Browser sandbox · No OS-level access</div></section>
    </div>
    <div className="os-app-credit">PHANTOM OS · VERSION {health?.version || "1.0.0"} <span/> MADE WITH 💜 BY PHANTOM</div>
  </div>;
}

function SystemMonitor({ health, healthState }: { health: Health | null; healthState: "checking" | "online" | "offline" }) {
  const routes = [
    { name: "DNS Explorer API", active: !!health?.integrations.dns, description: "Server-side public DNS query route", endpoint: "/api/dns" },
    { name: "CVE Intelligence API", active: !!health?.integrations.nvd, description: "NIST National Vulnerability Database proxy", endpoint: "/api/cve" },
    { name: "IP Intelligence API", active: !!health?.integrations.ipIntel, description: "Public IP context route", endpoint: "/api/ip" },
    { name: "Gemini AI", active: !!health?.integrations.gemini, description: "Optional server-side AI analyst integration", endpoint: "GEMINI_API_KEY" },
    { name: "Supabase", active: !!health?.integrations.supabase, description: "Optional database integration", endpoint: "SUPABASE ENV" },
  ];
  return <div className="os-app-page os-system-page">
    <div className="os-app-kicker"><Activity size={14}/> SYSTEM / SERVICE MONITOR</div><h1>System <span>Monitor.</span></h1><p className="os-app-lede">See which functions are browser-local and which requests go through the deployed server.</p>
    <div className="os-monitor-summary"><div><small>PLATFORM</small><b>PHANTOM OS</b></div><div><small>DEPLOYMENT</small><b>Vercel / Next.js</b></div><div><small>SERVER STATUS</small><b className={`os-monitor-state ${healthState}`}>{healthState.toUpperCase()}</b></div><div><small>VERSION</small><b>{health?.version || "1.0.0"}</b></div></div>
    <section className="os-monitor-section"><div className="os-panel-heading"><div><small>REMOTE SERVICE ROUTES</small><h3>Server-connected capabilities</h3></div><span>{routes.filter((item) => item.active).length}/5 configured</span></div>
      {routes.map((route) => <div className="os-monitor-row" key={route.name}><span className={route.active ? "is-active" : "is-inactive"}/><div><b>{route.name}</b><small>{route.description}</small></div><code>{route.endpoint}</code><strong>{route.active ? "CONNECTED" : healthState === "offline" ? "UNKNOWN" : "NOT CONFIGURED"}</strong></div>)}
    </section>
    <section className="os-monitor-section"><div className="os-panel-heading"><div><small>EXECUTION LOCATION</small><h3>Where each feature runs</h3></div></div>
      <div className="os-location-grid"><div><span><Monitor size={17}/></span><b>In your browser</b><p>Hash Lab, encoding, JSON formatting, JWT parsing, regex tests, password-strength estimation, local file metadata, and Casebook local storage.</p></div><div><span><Cloud size={17}/></span><b>On the deployed server</b><p>DNS, NIST CVE and IP-intelligence requests use the Next.js API routes hosted by Vercel. Optional AI requests also pass through a server route.</p></div></div>
    </section>
    <div className="os-security-note"><LockKeyhole size={16}/><span><b>No fake Linux shell.</b> A Vercel deployment does not provide a personal VM, kernel, unrestricted filesystem or arbitrary command execution. Terminal is a fixed defensive command registry.</span></div>
  </div>;
}

function SettingsApp({ install, installAvailable, reducedEffects, onReducedEffects }: { install: () => void; installAvailable: boolean; reducedEffects: boolean; onReducedEffects: (value: boolean) => void }) {
  return <div className="os-app-page os-settings-page"><div className="os-app-kicker"><Settings2 size={14}/> SYSTEM PREFERENCES</div><h1>Settings<span>.</span></h1><p className="os-app-lede">Tune the workspace experience and install it as an app on your device.</p>
    <section className="os-setting-card"><div className="os-setting-icon"><Monitor size={19}/></div><div><b>Desktop experience</b><small>Phantom OS runs as a full-screen, installable web app. It remains sandboxed by your browser.</small></div><span className="os-setting-value">PWA</span></section>
    <section className="os-setting-card"><div className="os-setting-icon"><Sparkles size={19}/></div><div><b>Reduce animations</b><small>Use fewer motion effects for a calmer interface and lower visual load.</small></div><button className={`os-toggle ${reducedEffects ? "enabled" : ""}`} onClick={() => onReducedEffects(!reducedEffects)} aria-pressed={reducedEffects}><i/></button></section>
    <section className="os-setting-card"><div className="os-setting-icon"><Download size={19}/></div><div><b>Install Phantom OS</b><small>Add a desktop or home-screen app shortcut for a standalone-style launch.</small></div><button className="os-setting-action" onClick={install}>{installAvailable ? "Install now" : "Install guide"} <ArrowUpRight size={13}/></button></section>
    <section className="os-setting-card"><div className="os-setting-icon"><LockKeyhole size={19}/></div><div><b>Privacy and storage</b><small>Casebook records are stored in this browser unless you configure a protected database. Never save passwords or access tokens in notes.</small></div><span className="os-setting-value">LOCAL</span></section>
  </div>;
}

function AboutApp() {
  return <div className="os-app-page os-about-page"><div className="os-about-logo"><ShieldCheck size={34}/></div><div className="os-app-kicker">MADE WITH 💜 BY PHANTOM</div><h1>PHANTOM<span> OS</span></h1><p className="os-app-lede">A cloud-connected defensive cybersecurity workstation with an operating-system-inspired desktop interface.</p><div className="os-about-facts"><div><small>EDITION</small><b>CYBER DEFENSE</b></div><div><small>PLATFORM</small><b>INSTALLABLE WEB APP</b></div><div><small>OWNER</small><b>PHΛNTOM_0x404</b></div></div><div className="os-security-note"><ShieldCheck size={16}/><span>Built for authorised defensive learning and investigation. Live data lookups use approved server routes; local analysis stays in the browser. This is not a bootable Linux distribution or a replacement for Windows.</span></div></div>;
}
