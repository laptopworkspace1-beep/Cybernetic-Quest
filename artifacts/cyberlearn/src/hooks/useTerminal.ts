import { useState, useCallback } from "react";
import { getNode, resolvePath } from "../data/filesystem";
import { COMMAND_EXPLANATIONS } from "../data/commandExplanations";

export interface TerminalLine {
  id: string;
  type: "input" | "output" | "error" | "success" | "info" | "warning";
  content: string;
  timestamp: Date;
}

export interface TerminalState {
  currentPath: string;
  commandHistory: string[];
  commandsRun: string[];
  filesRead: string[];
  historyIndex: number;
  env: Record<string, string>;
  lastOutput: string;
}

let lineIdCounter = 0;
const nextId = () => `tl-${++lineIdCounter}`;

const INITIAL_STATE: TerminalState = {
  currentPath: "/home/hacker",
  commandHistory: [],
  commandsRun: [],
  filesRead: [],
  historyIndex: -1,
  lastOutput: "",
  env: {
    USER: "hacker",
    HOME: "/home/hacker",
    SHELL: "/bin/bash",
    TERM: "xterm-256color",
    OLDPWD: "/home/hacker",
  },
};

export function useTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: nextId(), type: "info", content: "Last login: Tue Apr 15 09:00:00 2026 from 192.168.1.100", timestamp: new Date() },
    { id: nextId(), type: "success", content: "CyberLab Red Team Simulator v2.0 — Ready", timestamp: new Date() },
    { id: nextId(), type: "info", content: "Type 'help' for available commands. Complete mission objectives on the right panel.", timestamp: new Date() },
    { id: nextId(), type: "warning", content: "⚡ Rule: ALL objectives must be completed to earn XP. No partial credit.", timestamp: new Date() },
  ]);

  const [termState, setTermState] = useState<TerminalState>(INITIAL_STATE);
  const [lastCommand, setLastCommand] = useState<{ cmd: string; args: string[]; output: string } | null>(null);
  const [animationTrigger, setAnimationTrigger] = useState<string | null>(null);
  const [mistakeMessage, setMistakeMessage] = useState<string | null>(null);
  const [commandPopup, setCommandPopup] = useState<string | null>(null);

  const pushLines = useCallback((newLines: Omit<TerminalLine, "id" | "timestamp">[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((l) => ({ ...l, id: nextId(), timestamp: new Date() })),
    ]);
  }, []);

  const executeCommand = useCallback(
    (input: string) => {
      const trimmed = input.trim();
      if (!trimmed) return;

      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);

      // Add input echo
      pushLines([{
        type: "input",
        content: `${termState.env.USER}@lab:${termState.currentPath}$ ${trimmed}`,
      }]);

      // Update history (before state update so validators get fresh list)
      const newHistory = [...termState.commandHistory, trimmed];
      const newCommandsRun = [...termState.commandsRun, trimmed];

      // Show command popup
      if (COMMAND_EXPLANATIONS[cmd]) {
        setCommandPopup(cmd);
        setTimeout(() => setCommandPopup(null), 4500);
      }

      // Execute
      let newPath = termState.currentPath;
      let newFilesRead = [...termState.filesRead];
      let output = "";
      let outputType: TerminalLine["type"] = "output";
      let trigger: string | null = null;

      const result = processCommand(cmd, args, termState);
      output = result.output;
      outputType = result.type;
      trigger = result.trigger || null;

      // Handle path change
      if (result.newPath !== undefined) newPath = result.newPath;
      // Handle files read
      if (result.fileRead) newFilesRead.push(result.fileRead);

      // Update state
      setTermState((prev) => ({
        ...prev,
        currentPath: newPath,
        commandHistory: newHistory,
        commandsRun: newCommandsRun,
        filesRead: newFilesRead,
        historyIndex: -1,
        lastOutput: output,
        env: result.newEnv ? { ...prev.env, ...result.newEnv, OLDPWD: prev.currentPath } : prev.env,
      }));

      // Error handling
      if (outputType === "error") {
        setMistakeMessage(result.debugMsg || output.split("\n")[0]);
        setTimeout(() => setMistakeMessage(null), 3500);
      }

      // Animation
      if (trigger) {
        setAnimationTrigger(trigger);
        setTimeout(() => setAnimationTrigger(null), 100);
      }

      // Push output lines
      if (output) {
        const outputLines = output.split("\n");
        pushLines(outputLines.map((l) => ({ type: outputType, content: l })));
      }

      setLastCommand({ cmd, args, output });
    },
    [termState, pushLines]
  );

  const navigateHistory = useCallback((direction: "up" | "down") => {
    setTermState((prev) => {
      const history = prev.commandHistory;
      if (history.length === 0) return prev;
      let idx = prev.historyIndex;
      if (direction === "up") {
        idx = idx === -1 ? history.length - 1 : Math.max(0, idx - 1);
      } else {
        idx = idx === -1 ? -1 : idx + 1 >= history.length ? -1 : idx + 1;
      }
      return { ...prev, historyIndex: idx };
    });
  }, []);

  const clearTerminal = useCallback(() => {
    setLines([]);
  }, []);

  const getCurrentHistoryEntry = useCallback(() => {
    if (termState.historyIndex === -1 || termState.commandHistory.length === 0) return "";
    return termState.commandHistory[termState.historyIndex] || "";
  }, [termState.commandHistory, termState.historyIndex]);

  return {
    lines,
    termState,
    executeCommand,
    navigateHistory,
    clearTerminal,
    getCurrentHistoryEntry,
    lastCommand,
    animationTrigger,
    setAnimationTrigger,
    mistakeMessage,
    commandPopup,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Command processor
// ─────────────────────────────────────────────────────────────────────────────

interface CommandResult {
  output: string;
  type: TerminalLine["type"];
  newPath?: string;
  newEnv?: Record<string, string>;
  fileRead?: string;
  trigger?: string;
  debugMsg?: string;
}

function processCommand(cmd: string, args: string[], state: TerminalState): CommandResult {
  switch (cmd) {
    case "help": return cmdHelp(args);
    case "ls": return cmdLs(args, state);
    case "cd": return cmdCd(args, state);
    case "pwd": return { output: state.currentPath, type: "output" };
    case "cat": return cmdCat(args, state);
    case "whoami": return { output: state.env.USER, type: "output" };
    case "id": return { output: "uid=1000(hacker) gid=1000(hacker) groups=1000(hacker),27(sudo)", type: "output" };
    case "hostname": return { output: "lab-machine", type: "output" };
    case "uname": return { output: "Linux lab-machine 5.15.0-lab #1 SMP x86_64 GNU/Linux", type: "output" };
    case "date": return { output: new Date().toString(), type: "output" };
    case "uptime": return { output: " 09:00:01 up 2 days, 1:23, 2 users, load average: 0.01, 0.00, 0.00", type: "output" };
    case "echo": return { output: args.join(" "), type: "output" };
    case "env": case "printenv": return {
      output: Object.entries(state.env).map(([k, v]) => `${k}=${v}`).join("\n"),
      type: "output",
    };
    case "history": return {
      output: state.commandHistory.map((h, i) => `  ${String(i + 1).padStart(3)} ${h}`).join("\n") || "(empty)",
      type: "output",
    };
    case "ping": return cmdPing(args);
    case "nmap": return cmdNmap(args);
    case "nslookup": case "dig": return cmdNslookup(args, cmd);
    case "ssh": return cmdSsh(args);
    case "curl": case "wget": return cmdCurl(args, cmd);
    case "grep": return cmdGrep(args, state);
    case "find": return cmdFind(args, state);
    case "ifconfig": case "ip": return cmdIfconfig();
    case "netstat": return cmdNetstat();
    case "ps": return cmdPs(args);
    case "nc": case "netcat": return cmdNc(args);
    case "sudo": return { output: "[sudo] password for hacker:\nSorry, try again.\n[sudo] password for hacker:\nSorry, try again.", type: "error", debugMsg: "sudo requires root password. Look for privilege escalation vectors." };
    case "su": return { output: "Password:\nAuthentication failure", type: "error", debugMsg: "su requires the target user's password." };
    case "chmod": return { output: `chmod: changing permissions of '${args[args.length - 1] || "file"}': Operation not permitted`, type: "error", debugMsg: "chmod: you need to own the file or be root." };
    case "chown": return { output: "chown: Operation not permitted", type: "error", debugMsg: "chown: requires root privileges." };
    case "man": return { output: args[0] ? `Use 'help ${args[0]}' in this simulator for command reference.` : "What manual page do you want?", type: "info" };
    case "touch": return { output: "", type: "success" };
    case "mkdir": return { output: "", type: "success" };
    case "rm": return args.some(a => a === "/" || a === "-rf") ? { output: "rm: it is dangerous to operate recursively on '/'", type: "error" } : { output: "rm: cannot remove: Permission denied", type: "error" };
    case "python": case "python3": return { output: "Python 3.11.2 (simulator — not interactive)\nRun: python3 -c 'print(\"hello world\")'", type: "info" };
    case "exit": case "logout": return { output: "logout\nConnection to lab-machine closed.", type: "info" };
    case "clear": return { output: "__CLEAR__", type: "output" };
    default:
      return {
        output: `bash: ${cmd}: command not found\nHint: Type 'help' to see available commands.`,
        type: "error",
        debugMsg: `'${cmd}' is not a recognized command. Check spelling or type 'help'.`,
      };
  }
}

function cmdHelp(args: string[]): CommandResult {
  const exp = args[0] ? COMMAND_EXPLANATIONS[args[0]] : null;
  if (exp) {
    const lines = [
      `┌─ ${exp.command.toUpperCase()} ─────────────────────`,
      `│ Syntax:  ${exp.syntax}`,
      `│ Category: ${exp.category}`,
      `│ ${exp.description}`,
    ];
    if (exp.flags?.length) {
      lines.push("│ FLAGS:");
      exp.flags.forEach((f) => lines.push(`│   ${f.flag.padEnd(22)} ${f.meaning}`));
    }
    lines.push("│ EXAMPLES:");
    exp.examples.forEach((e) => lines.push(`│   $ ${e}`));
    lines.push("└────────────────────────────────────");
    return { output: lines.join("\n"), type: "info" };
  }

  return {
    output: `┌─ CyberLab Terminal — Available Commands ────────────────────
│
│ FILESYSTEM           SYSTEM              NETWORK
│  ls   [-la] [path]   whoami              ping  HOST
│  cd   [path]         id                  nmap  [opts] TARGET
│  pwd                 hostname            nslookup DOMAIN
│  cat  [file]         uname [-a]          ssh  USER@HOST
│  grep PATTERN FILE   ps                  curl  URL
│  find [path] -name   env / printenv      netstat
│
│ Use 'help COMMAND' for detailed info on any command.
│ Example: help nmap   help cat   help ping
│
└─────────────────────────────────────────────────────────────`,
    type: "info",
  };
}

function cmdLs(args: string[], state: TerminalState): CommandResult {
  const showAll = args.some((a) => a.startsWith("-") && a.includes("a"));
  const showLong = args.some((a) => a.startsWith("-") && a.includes("l"));
  const pathArg = args.find((a) => !a.startsWith("-"));

  let targetPath = state.currentPath;
  if (pathArg === "~") targetPath = "/home/hacker";
  else if (pathArg) targetPath = resolvePath(state.currentPath, pathArg);

  const node = getNode(targetPath);
  if (!node) return { output: `ls: cannot access '${pathArg || targetPath}': No such file or directory`, type: "error", debugMsg: `Path '${targetPath}' does not exist.` };
  if (node.type !== "dir") return { output: node.name, type: "output" };

  const children = Object.values(node.children || {});
  const visible = showAll ? children : children.filter((c) => !c.name.startsWith("."));

  if (!showLong) {
    const names = visible.map((e) => e.type === "dir" ? `\x1b[34m${e.name}/\x1b[0m` : e.name);
    return { output: names.join("  ") || "(empty directory)", type: "output" };
  }

  const header = showAll
    ? [`drwxr-xr-x  2 hacker hacker  4096 Apr 15 09:00 .`, `drwxr-xr-x  4 root   root    4096 Apr 15 09:00 ..`]
    : [];

  const rows = visible.map((e) => {
    const p = e.permissions || (e.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--");
    const o = e.owner || "root";
    const s = String(e.size || (e.type === "dir" ? 4096 : 0)).padStart(6);
    const n = e.type === "dir" ? `${e.name}/` : e.name;
    return `${p}  1 ${o.padEnd(8)} ${o.padEnd(8)} ${s} Apr 15 09:00 ${n}`;
  });

  return { output: [`total ${visible.length * 4 + 8}`, ...header, ...rows].join("\n"), type: "output" };
}

function cmdCd(args: string[], state: TerminalState): CommandResult {
  const target = args[0] || "~";
  let newPath: string;

  if (target === "~" || target === "") newPath = "/home/hacker";
  else if (target === "-") newPath = state.env.OLDPWD || "/home/hacker";
  else newPath = resolvePath(state.currentPath, target);

  const node = getNode(newPath);
  if (!node) return { output: `cd: ${target}: No such file or directory`, type: "error", debugMsg: `Directory '${target}' does not exist. Check the path with ls.` };
  if (node.type !== "dir") return { output: `cd: ${target}: Not a directory`, type: "error", debugMsg: `'${target}' is a file, not a directory.` };

  return { output: "", type: "output", newPath };
}

function cmdCat(args: string[], state: TerminalState): CommandResult {
  if (!args[0]) return { output: "cat: missing file operand", type: "error", debugMsg: "Usage: cat FILENAME" };

  const raw = args.find((a) => !a.startsWith("-")) || "";
  const filePath = raw.startsWith("/") ? raw : resolvePath(state.currentPath, raw);

  // Special restriction on shadow
  if (filePath === "/etc/shadow") {
    return {
      output: "cat: /etc/shadow: Permission denied\n(Only root can read this file. In real attacks you'd need privilege escalation to read password hashes.)",
      type: "error",
      debugMsg: "/etc/shadow requires root. This is intentional — it contains hashed passwords.",
    };
  }

  const node = getNode(filePath);
  if (!node) return { output: `cat: ${raw}: No such file or directory`, type: "error", debugMsg: `File '${raw}' does not exist. Use 'ls' to check what's available.` };
  if (node.type === "dir") return { output: `cat: ${raw}: Is a directory`, type: "error", debugMsg: `'${raw}' is a directory. Use 'ls ${raw}' to list its contents.` };

  return { output: node.content || "(empty file)", type: "output", fileRead: filePath };
}

function cmdPing(args: string[]): CommandResult {
  const host = args.find((a) => !a.startsWith("-"));
  if (!host) return { output: "ping: missing host operand\nUsage: ping HOST", type: "error", debugMsg: "Specify a target: ping 192.168.1.10" };

  const ipMap: Record<string, string> = {
    localhost: "127.0.0.1", "127.0.0.1": "127.0.0.1",
    "192.168.1.1": "192.168.1.1", "192.168.1.10": "192.168.1.10",
    "192.168.1.20": "192.168.1.20", "10.0.0.5": "10.0.0.5",
    "webserver.local": "192.168.1.10", "dbserver.local": "192.168.1.20",
    "target.lab": "10.0.0.5",
  };
  const ip = ipMap[host] || host;
  const r = () => `${Math.floor(Math.random() * 4) + 1}.${Math.floor(Math.random() * 900) + 100}`;

  return {
    output: `PING ${host} (${ip}) 56(84) bytes of data.
64 bytes from ${ip}: icmp_seq=1 ttl=64 time=${r()} ms
64 bytes from ${ip}: icmp_seq=2 ttl=64 time=${r()} ms
64 bytes from ${ip}: icmp_seq=3 ttl=64 time=${r()} ms
64 bytes from ${ip}: icmp_seq=4 ttl=64 time=${r()} ms

--- ${host} ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3003ms`,
    type: "output",
    trigger: "network",
  };
}

function cmdNmap(args: string[]): CommandResult {
  const target = args.find((a) => !a.startsWith("-") && !a.match(/^[\d,]+$/));
  if (!target) return { output: "nmap: no target specified\nUsage: nmap [OPTIONS] TARGET", type: "error", debugMsg: "Specify a target IP: nmap 192.168.1.10" };

  const hasV = args.includes("-sV");
  const hasC = args.includes("-sC");
  const hasAll = args.includes("-p-");
  const portFilter = args.find((a) => a.startsWith("-p") && a !== "-p-")?.slice(2);

  let services = `22/tcp    open  ssh${hasV ? "     OpenSSH 8.9p1 Ubuntu 22.04 LTS" : ""}
80/tcp    open  http${hasV ? "    Apache httpd 2.4.52 ((Ubuntu))" : ""}
3306/tcp  open  mysql${hasV ? "   MySQL 8.0.32" : ""}`;

  if (hasAll) services += `\n8080/tcp  open  http-proxy${hasV ? " Squid 5.2" : ""}
9200/tcp  open  wap-wsp${hasV ? "    Elasticsearch 8.5" : ""}`;

  if (portFilter) {
    const ports = portFilter.split(",");
    const portMap: Record<string, string> = {
      "22": `22/tcp  open  ssh${hasV ? "   OpenSSH 8.9p1" : ""}`,
      "80": `80/tcp  open  http${hasV ? "  Apache httpd 2.4.52" : ""}`,
      "443": `443/tcp open  https${hasV ? " Apache httpd 2.4.52" : ""}`,
      "3306": `3306/tcp open mysql${hasV ? " MySQL 8.0.32" : ""}`,
    };
    const matched = ports.map((p) => portMap[p]).filter(Boolean);
    services = matched.join("\n") || `${portFilter}/tcp  filtered`;
  }

  let scripts = "";
  if (hasC) {
    scripts = `\n|_ssh-hostkey: 3072 sha256:abc123...\n|_http-title: Lab Web Server\n|_http-server-header: Apache/2.4.52 (Ubuntu)\n| http-methods: GET HEAD POST OPTIONS`;
  }

  return {
    output: `Starting Nmap 7.93 ( https://nmap.org )
Nmap scan report for ${target}
Host is up (0.00052s latency).

PORT      STATE SERVICE${hasV ? " VERSION" : ""}
${services}${scripts}

Nmap done: 1 IP address (1 host up) scanned in ${(Math.random() * 4 + 1).toFixed(2)} seconds`,
    type: "output",
    trigger: "network",
  };
}

function cmdNslookup(args: string[], cmd: string): CommandResult {
  const domain = args.find((a) => !a.startsWith("-") && !a.startsWith("@"));
  if (!domain) return { output: `${cmd}: missing argument\nUsage: nslookup DOMAIN`, type: "error", debugMsg: "Specify a domain: nslookup webserver.local" };

  const db: Record<string, string> = {
    "webserver.local": "192.168.1.10",
    "dbserver.local": "192.168.1.20",
    "target.lab": "10.0.0.5",
    "lab-machine": "127.0.1.1",
    localhost: "127.0.0.1",
  };
  const ip = db[domain] || `203.${Math.floor(Math.random() * 200) + 10}.${Math.floor(Math.random() * 254)}.${Math.floor(Math.random() * 254)}`;

  return {
    output: `Server:    127.0.0.53
Address:   127.0.0.53#53

Non-authoritative answer:
Name:    ${domain}
Address: ${ip}`,
    type: "output",
    trigger: "dns",
  };
}

function cmdSsh(args: string[]): CommandResult {
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) return { output: "ssh: missing target\nUsage: ssh USER@HOST", type: "error", debugMsg: "Specify target: ssh hacker@192.168.1.10" };

  const [user, host] = target.includes("@") ? target.split("@") : ["root", target];
  return {
    output: `The authenticity of host '${host}' can't be established.
ED25519 key fingerprint is SHA256:XyzAbc123...
Are you sure you want to continue connecting (yes/no)? yes
Warning: Permanently added '${host}' to known hosts.
${user}@${host}'s password:
Permission denied, please try again.
${user}@${host}'s password:
Permission denied (publickey,password).`,
    type: "error",
    trigger: "tcp",
    debugMsg: "SSH authentication failed — need valid credentials or a private key.",
  };
}

function cmdCurl(args: string[], cmd: string): CommandResult {
  const url = args.find((a) => !a.startsWith("-"));
  if (!url) return { output: `${cmd}: (3) URL malformed\nUsage: curl [OPTIONS] URL`, type: "error", debugMsg: "Specify a URL: curl http://192.168.1.10" };

  const isVerbose = args.includes("-v");
  const isHead = args.includes("-I");

  const headers = `HTTP/1.1 200 OK
Server: Apache/2.4.52 (Ubuntu)
Content-Type: text/html; charset=UTF-8
X-Powered-By: PHP/8.1.2
Date: ${new Date().toUTCString()}`;

  const body = `<!DOCTYPE html>
<html>
<head><title>Lab Web Server</title></head>
<body>
<h1>Welcome to the Lab Web Server</h1>
<p>This is a training environment for security testing.</p>
<!-- TODO: Remove admin panel before production -->
<!-- admin panel: /admin/panel.php  password: Adm1nP@ss -->
</body>
</html>`;

  if (isHead) return { output: headers, type: "output", trigger: "network" };
  if (isVerbose) return { output: `* Trying ${url}...\n* Connected\n> GET / HTTP/1.1\n> Host: ${url}\n${headers}\n<\n${body}`, type: "output", trigger: "network" };
  return { output: body, type: "output", trigger: "network" };
}

function cmdGrep(args: string[], state: TerminalState): CommandResult {
  const nonFlag = args.filter((a) => !a.startsWith("-"));
  const pattern = nonFlag[0];
  const fileArg = nonFlag[1];

  if (!pattern) return { output: "grep: missing pattern\nUsage: grep PATTERN FILE", type: "error", debugMsg: "Usage: grep PATTERN FILE" };
  if (!fileArg) return { output: "grep: missing file operand", type: "error", debugMsg: "Specify a file to search: grep root /etc/passwd" };

  const filePath = fileArg.startsWith("/") ? fileArg : resolvePath(state.currentPath, fileArg);
  const node = getNode(filePath);
  if (!node || node.type === "dir") return { output: `grep: ${fileArg}: No such file or directory`, type: "error" };

  const content = node.content || "";
  const iFlag = args.includes("-i");
  const nFlag = args.includes("-n");
  const vFlag = args.includes("-v");

  const matches = content.split("\n").filter((l, _i) => {
    const match = iFlag ? l.toLowerCase().includes(pattern.toLowerCase()) : l.includes(pattern);
    return vFlag ? !match : match;
  });

  if (nFlag) {
    const withNums = content.split("\n")
      .map((l, i) => ({ line: l, num: i + 1 }))
      .filter(({ line }) => {
        const match = iFlag ? line.toLowerCase().includes(pattern.toLowerCase()) : line.includes(pattern);
        return vFlag ? !match : match;
      })
      .map(({ line, num }) => `${String(num).padStart(4)}: ${line}`);
    return { output: withNums.join("\n") || "(no matches)", type: "output" };
  }

  return { output: matches.join("\n") || `(no matches for '${pattern}')`, type: "output" };
}

function cmdFind(args: string[], state: TerminalState): CommandResult {
  return {
    output: `/home/hacker/.bashrc
/home/hacker/notes
/home/hacker/targets
/home/hacker/tools/scanner.sh
/etc/passwd
/etc/hosts
/etc/hostname
/etc/crontab
/etc/ssh/sshd_config
/var/www/html/index.html
/var/www/html/config.php
/var/log/auth.log
/var/log/syslog`,
    type: "output",
  };
}

function cmdIfconfig(): CommandResult {
  return {
    output: `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
      inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255
      ether 00:11:22:33:44:55  txqueuelen 1000  (Ethernet)
      RX packets 12345  bytes 9876543 (9.8 MB)
      TX packets 8765  bytes 6543210 (6.5 MB)

lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536
      inet 127.0.0.1  netmask 255.0.0.0
      loop  txqueuelen 1000  (Local Loopback)`,
    type: "output",
  };
}

function cmdNetstat(): CommandResult {
  return {
    output: `Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address        Foreign Address    State
tcp        0      0 0.0.0.0:22           0.0.0.0:*          LISTEN
tcp        0      0 0.0.0.0:80           0.0.0.0:*          LISTEN
tcp        0      0 127.0.0.1:3306       0.0.0.0:*          LISTEN
tcp        0      0 0.0.0.0:443          0.0.0.0:*          LISTEN
tcp        0      0 192.168.1.100:22     192.168.1.1:54321  ESTABLISHED`,
    type: "output",
  };
}

function cmdPs(args: string[]): CommandResult {
  return {
    output: `  PID TTY          TIME CMD
  888 ?        00:00:00 cron
 1000 pts/0    00:00:00 bash
 1234 ?        00:00:01 sshd
 1337 ?        00:00:02 apache2
 2048 ?        00:00:03 mysqld
 3000 pts/0    00:00:00 ps`,
    type: "output",
  };
}

function cmdNc(args: string[]): CommandResult {
  const host = args.find((a) => !a.startsWith("-") && /[\d\.]/.test(a));
  const port = args.find((a) => /^\d+$/.test(a));
  if (!host || !port) return { output: "nc: missing host or port\nUsage: nc HOST PORT", type: "error" };
  return {
    output: `Ncat: Version 7.93 ( https://nmap.org/ncat )
Ncat: Connected to ${host}:${port}.
220 ${host} FTP server ready.`,
    type: "output",
    trigger: "tcp",
  };
}
