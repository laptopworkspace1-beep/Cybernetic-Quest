import { useEffect, useState, useRef } from "react";
import type { Mission } from "../data/missions";
import { getNode, resolvePath } from "../data/filesystem";

interface VisualPanelProps {
  animationType: Mission["animation"];
  animationTrigger: string | null;
  currentPath: string;
  lastCommand: { cmd: string; args: string[]; output: string } | null;
  onClearTrigger: () => void;
}

// ─── Packet animation ──────────────────────────────────────────
function PacketAnimation() {
  const [packets, setPackets] = useState<{ id: number; y: number; progress: number; delay: number }[]>([]);
  const rafRef = useRef<number>();
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    const initial = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      y: 20 + i * 22,
      progress: (i * 16) % 100,
      delay: i * 200,
    }));
    setPackets(initial);

    let frame = 0;
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      frame++;
      if (frame % 2 === 0) {
        setPackets((prev) =>
          prev.map((p) => ({ ...p, progress: (p.progress + 0.8) % 110 }))
        );
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-2 tracking-widest">
        ◈ ICMP PACKET TRANSFER
      </div>
      <div className="relative bg-[#0a0f14] rounded-lg p-4 h-52 overflow-hidden border border-[#21262d]">
        {/* Source node */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded border-2 border-[#00ff41] bg-[#0d2118] flex items-center justify-center text-[10px] text-[#00ff41] font-mono" style={{ boxShadow: "0 0 12px #00ff4155" }}>
            SRC
          </div>
          <div className="text-[9px] text-[#8b949e]">YOU</div>
        </div>

        {/* Destination node */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded border-2 border-[#00ffff] bg-[#0d1a1f] flex items-center justify-center text-[10px] text-[#00ffff] font-mono" style={{ boxShadow: "0 0 12px #00ffff55" }}>
            DST
          </div>
          <div className="text-[9px] text-[#8b949e]">TARGET</div>
        </div>

        {/* Network lines */}
        {packets.map((p) => (
          <div
            key={p.id}
            className="absolute"
            style={{
              top: `${p.y}px`,
              left: `calc(${p.progress}% - 6px)`,
              width: 12,
              height: 6,
              background: p.progress > 55 ? "#00ffff" : "#00ff41",
              borderRadius: 3,
              boxShadow: `0 0 6px ${p.progress > 55 ? "#00ffff" : "#00ff41"}`,
              transition: "left 0.016s linear",
            }}
          />
        ))}

        {/* Trail lines */}
        <div className="absolute inset-y-0 left-14 right-14 flex flex-col justify-around pointer-events-none">
          {packets.map((p) => (
            <div
              key={p.id}
              className="h-px"
              style={{ background: "linear-gradient(90deg, #00ff4122, #00ffff22)" }}
            />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-[10px] font-mono">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-1.5 rounded" style={{ background: "#00ff41", boxShadow: "0 0 4px #00ff41" }} />
          <span className="text-[#8b949e]">ICMP Echo Request</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-1.5 rounded" style={{ background: "#00ffff", boxShadow: "0 0 4px #00ffff" }} />
          <span className="text-[#8b949e]">ICMP Echo Reply</span>
        </div>
      </div>
      <div className="text-[10px] text-[#8b949e] leading-relaxed">
        <strong className="text-[#00ff41]">ping</strong> sends ICMP Echo Requests to a target. If it's alive, it sends Echo Replies back. No reply = host is down or blocking ICMP.
      </div>
    </div>
  );
}

// ─── DNS animation ─────────────────────────────────────────────
function DnsAnimation() {
  const [step, setStep] = useState(0);
  const steps = [
    { label: "You type: nslookup webserver.local", color: "#00ff41" },
    { label: "→ Query sent to DNS resolver (127.0.0.53)", color: "#00ffff" },
    { label: "→ Resolver checks local cache...", color: "#ffb86c" },
    { label: "→ Cache miss — query forwarded to DNS server", color: "#ffb86c" },
    { label: "← DNS server responds: 192.168.1.10", color: "#00ff41" },
    { label: "← IP address returned to your terminal", color: "#00ff41" },
  ];

  useEffect(() => {
    setStep(0);
    const intervals = steps.map((_, i) =>
      setTimeout(() => setStep(i + 1), i * 800)
    );
    const loop = setTimeout(() => setStep(0), steps.length * 800 + 1000);
    return () => { intervals.forEach(clearTimeout); clearTimeout(loop); };
  }, []);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-2 tracking-widest">
        ◈ DNS RESOLUTION FLOW
      </div>
      <div className="bg-[#0a0f14] rounded-lg p-4 border border-[#21262d] space-y-2 min-h-[160px]">
        {steps.slice(0, step).map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-2 fade-in-up text-xs font-mono"
            style={{ color: s.color }}
          >
            <span>{s.label}</span>
          </div>
        ))}
        {step < steps.length && (
          <div className="flex items-center gap-1 text-[#8b949e] text-xs">
            <span className="cursor-blink">_</span>
          </div>
        )}
      </div>

      {/* DNS Hierarchy */}
      <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-mono">
        {["Your Machine", "Local DNS Resolver", "Authoritative DNS"].map((n, i) => (
          <div
            key={n}
            className="bg-[#161b22] border border-[#21262d] rounded p-2"
            style={{ borderColor: step > i * 2 ? "#00ffff44" : "#21262d" }}
          >
            <div className="text-[#c9d1d9] text-[10px]">{n}</div>
          </div>
        ))}
      </div>

      <div className="text-[10px] text-[#8b949e] leading-relaxed">
        <strong className="text-[#00ffff]">DNS</strong> translates human-readable hostnames into IP addresses. Attackers use DNS to map targets and find subdomains.
      </div>
    </div>
  );
}

// ─── TCP Handshake animation ────────────────────────────────────
function TcpAnimation() {
  const [step, setStep] = useState(0);
  const maxSteps = 6;

  useEffect(() => {
    setStep(0);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setStep(i);
      if (i >= maxSteps) { clearInterval(iv); setTimeout(() => setStep(0), 2000); }
    }, 700);
    return () => clearInterval(iv);
  }, []);

  const msgs = [
    { from: "left", label: "SYN", color: "#00ff41", desc: "Client initiates connection" },
    { from: "right", label: "SYN-ACK", color: "#00ffff", desc: "Server acknowledges + responds" },
    { from: "left", label: "ACK", color: "#00ff41", desc: "Client confirms — connection established" },
    { from: "left", label: "DATA →", color: "#ffb86c", desc: "Application data flows" },
    { from: "right", label: "← DATA", color: "#ffb86c", desc: "Server responds with data" },
    { from: "left", label: "FIN", color: "#ff5555", desc: "Client closes connection" },
  ];

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-2 tracking-widest">
        ◈ TCP THREE-WAY HANDSHAKE
      </div>
      <div className="relative bg-[#0a0f14] rounded-lg border border-[#21262d] p-4">
        <div className="flex justify-between mb-4">
          <div className="node-circle" style={{ borderColor: "#00ff41" }}>CLI</div>
          <div className="node-circle" style={{ borderColor: "#00ffff" }}>SRV</div>
        </div>
        <div className="space-y-2 min-h-[100px]">
          {msgs.slice(0, step).map((m, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 text-xs font-mono fade-in-up ${
                m.from === "left" ? "justify-start" : "flex-row-reverse"
              }`}
            >
              <span style={{ color: m.color }} className="font-bold text-[11px]">
                {m.from === "left" ? "→" : "←"} {m.label}
              </span>
              <span className="text-[#8b949e] text-[10px]">{m.desc}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="text-[10px] text-[#8b949e] leading-relaxed">
        <strong className="text-[#00ffff]">TCP</strong> requires a 3-way handshake before data flows. SSH, HTTP, and most services use TCP. Understanding this helps identify connection-based attacks.
      </div>
    </div>
  );
}

// ─── Filesystem animation ───────────────────────────────────────
function FilesystemAnimation({ currentPath }: { currentPath: string }) {
  const dirs = [
    { path: "/", name: "/", depth: 0 },
    { path: "/home", name: "home/", depth: 1 },
    { path: "/home/hacker", name: "hacker/", depth: 2 },
    { path: "/etc", name: "etc/", depth: 1 },
    { path: "/var", name: "var/", depth: 1 },
    { path: "/var/log", name: "log/", depth: 2 },
    { path: "/var/www", name: "www/", depth: 2 },
    { path: "/tmp", name: "tmp/", depth: 1 },
  ];

  const isActive = (path: string) =>
    currentPath === path || currentPath.startsWith(path + "/");

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-2 tracking-widest">
        ◈ FILESYSTEM NAVIGATOR
      </div>
      <div className="bg-[#0a0f14] rounded-lg p-3 border border-[#21262d] font-mono text-xs space-y-1">
        {dirs.map((d) => (
          <div
            key={d.path}
            className="flex items-center gap-1 py-0.5 px-1 rounded transition-colors"
            style={{
              paddingLeft: `${8 + d.depth * 16}px`,
              background: currentPath === d.path ? "#00ff4115" : "transparent",
              color: isActive(d.path) ? "#00ff41" : "#8b949e",
            }}
          >
            <span className="text-[10px]">
              {currentPath === d.path ? "▶" : d.depth > 0 ? "├─" : ""}
            </span>
            <span style={{ textShadow: currentPath === d.path ? "0 0 8px #00ff41" : "none" }}>
              {d.name}
            </span>
          </div>
        ))}
      </div>
      <div className="bg-[#0a0f14] rounded p-2 border border-[#21262d] text-xs font-mono">
        <div className="text-[#8b949e] text-[10px] mb-1">CURRENT PATH</div>
        <div className="text-[#00ff41]">{currentPath}</div>
      </div>
      <div className="text-[10px] text-[#8b949e] leading-relaxed">
        <strong className="text-[#00ff41]">Linux filesystem</strong> is hierarchical — everything starts at <code className="text-[#00ffff]">/</code>. Key dirs: <code>/etc</code> (config), <code>/home</code> (users), <code>/var</code> (logs), <code>/tmp</code> (temp files).
      </div>
    </div>
  );
}

// ─── Permissions animation ──────────────────────────────────────
function PermissionsAnimation() {
  const perms = [
    { file: "/etc/passwd", perm: "-rw-r--r--", owner: "root", readable: true, note: "World-readable — any user can read!" },
    { file: "/etc/shadow", perm: "-rw-r-----", owner: "root:shadow", readable: false, note: "Only root & shadow group — passwords here!" },
    { file: "/home/hacker/.bashrc", perm: "-rw-r--r--", owner: "hacker", readable: true, note: "Config file — may contain aliases or exports" },
    { file: "/var/www/html/config.php", perm: "-rw-------", owner: "www-data", readable: false, note: "Restricted — but readable by web server!" },
  ];

  const parsePerms = (perm: string) => {
    const bits = perm.slice(1);
    return {
      owner: bits.slice(0, 3),
      group: bits.slice(3, 6),
      other: bits.slice(6, 9),
    };
  };

  const BitGroup = ({ bits, label }: { bits: string; label: string }) => (
    <div className="flex flex-col items-center gap-0.5">
      <div className="text-[9px] text-[#8b949e]">{label}</div>
      <div className="flex gap-0.5">
        {bits.split("").map((b, i) => (
          <div
            key={i}
            className="w-5 h-5 rounded text-[10px] font-bold font-mono flex items-center justify-center"
            style={{
              background: b !== "-" ? "#00ff4122" : "#21262d",
              color: b !== "-" ? "#00ff41" : "#444",
              border: `1px solid ${b !== "-" ? "#00ff4144" : "#30363d"}`,
            }}
          >
            {b}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="text-[10px] text-[#00ffff] font-mono font-bold mb-2 tracking-widest">
        ◈ FILE PERMISSIONS INSPECTOR
      </div>
      <div className="space-y-3">
        {perms.map((p) => {
          const parsed = parsePerms(p.perm);
          return (
            <div
              key={p.file}
              className="bg-[#0a0f14] rounded-lg border p-3"
              style={{ borderColor: p.readable ? "#00ff4133" : "#ff555533" }}
            >
              <div className="flex items-center justify-between mb-2">
                <code className="text-[11px] text-[#00ffff]">{p.file}</code>
                <span
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                  style={{
                    background: p.readable ? "#00ff4115" : "#ff555515",
                    color: p.readable ? "#00ff41" : "#ff5555",
                  }}
                >
                  {p.readable ? "✓ readable" : "✗ restricted"}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <BitGroup bits={parsed.owner} label="Owner" />
                <BitGroup bits={parsed.group} label="Group" />
                <BitGroup bits={parsed.other} label="Others" />
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <code className="text-[#8b949e]">{p.perm}  {p.owner}</code>
              </div>
              <div className="text-[10px] text-[#8b949e] mt-1 italic">{p.note}</div>
            </div>
          );
        })}
      </div>
      <div className="text-[10px] text-[#8b949e] leading-relaxed">
        <strong className="text-[#00ff41]">Format:</strong> [type][owner rwx][group rwx][others rwx]. World-readable files (<code>r--</code> in others) are readable by any user.
      </div>
    </div>
  );
}

// ─── Main VisualPanel ───────────────────────────────────────────
export default function VisualPanel({
  animationType,
  animationTrigger,
  currentPath,
  lastCommand,
  onClearTrigger,
}: VisualPanelProps) {
  const [activeAnim, setActiveAnim] = useState(animationType || "filesystem");

  useEffect(() => {
    if (animationTrigger) {
      setActiveAnim(animationTrigger as any);
      onClearTrigger();
    }
  }, [animationTrigger, onClearTrigger]);

  useEffect(() => {
    if (animationType) setActiveAnim(animationType);
  }, [animationType]);

  const animTabs = [
    { key: "filesystem", label: "Files", icon: "📁" },
    { key: "network", label: "Packets", icon: "📡" },
    { key: "dns", label: "DNS", icon: "🌐" },
    { key: "tcp", label: "TCP", icon: "🔗" },
    { key: "permissions", label: "Perms", icon: "🔒" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#0d1117] border-t border-[#21262d]">
      {/* Panel header */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-[#21262d] bg-[#161b22] shrink-0">
        <span className="text-[10px] text-[#8b949e] font-mono mr-2 tracking-widest">VISUAL:</span>
        {animTabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveAnim(t.key as any)}
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono transition-all"
            style={{
              background: activeAnim === t.key ? "#00ff4115" : "transparent",
              color: activeAnim === t.key ? "#00ff41" : "#8b949e",
              border: `1px solid ${activeAnim === t.key ? "#00ff4133" : "transparent"}`,
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Animation content */}
      <div className="flex-1 overflow-y-auto">
        {activeAnim === "network" && <PacketAnimation />}
        {activeAnim === "dns" && <DnsAnimation />}
        {activeAnim === "tcp" && <TcpAnimation />}
        {activeAnim === "filesystem" && <FilesystemAnimation currentPath={currentPath} />}
        {activeAnim === "permissions" && <PermissionsAnimation />}
      </div>
    </div>
  );
}
