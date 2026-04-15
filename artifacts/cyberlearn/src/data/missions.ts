export type Difficulty = "beginner" | "easy" | "medium" | "hard";
export type Tab = "Basics" | "Recon" | "Enum" | "Exploit" | "Post-Exploit" | "Labs";

export interface MissionState {
  currentPath: string;
  commandHistory: string[];
  filesRead: string[];
  commandsRun: string[];
  lastOutput: string;
}

export interface Objective {
  id: string;
  description: string;
  hint: string;
  validator: (cmd: string, args: string[], output: string, state: MissionState) => boolean;
}

export interface Mission {
  id: string;
  tab: Tab;
  title: string;
  description: string;
  story: string;
  difficulty: Difficulty;
  xp: number;
  objectives: Objective[];
  animation?: "filesystem" | "network" | "tcp" | "dns" | "permissions";
  tags: string[];
  unlockAfter?: string[];
}

export const MISSIONS: Mission[] = [

  // ═══════════════════════════════════════════════════════════
  // BASICS — Digital Literacy & OS Fundamentals
  // ═══════════════════════════════════════════════════════════

  {
    id: "basics-01",
    tab: "Basics",
    title: "Mission 1: First Contact",
    description: "Open the terminal and find out who you are.",
    story: "You've just been given access to a lab machine. Before doing anything else, you need to know who you're logged in as.",
    difficulty: "beginner",
    xp: 40,
    animation: "filesystem",
    tags: ["whoami", "terminal", "basics"],
    objectives: [
      {
        id: "b01-o1",
        description: "Run whoami to identify your username",
        hint: "Type exactly: whoami",
        validator: (cmd) => cmd === "whoami",
      },
    ],
  },

  {
    id: "basics-02",
    tab: "Basics",
    title: "Mission 2: Where Am I?",
    description: "Discover your current location in the filesystem.",
    story: "You know who you are — now find out WHERE you are. The filesystem is like a city; you need an address.",
    difficulty: "beginner",
    xp: 40,
    animation: "filesystem",
    tags: ["pwd", "filesystem", "basics"],
    unlockAfter: ["basics-01"],
    objectives: [
      {
        id: "b02-o1",
        description: "Print your current working directory (pwd)",
        hint: "Type exactly: pwd",
        validator: (cmd) => cmd === "pwd",
      },
    ],
  },

  {
    id: "basics-03",
    tab: "Basics",
    title: "Mission 3: What's Around Me?",
    description: "List everything in your current directory.",
    story: "You know your location. Now look around. What files and folders are here?",
    difficulty: "beginner",
    xp: 50,
    animation: "filesystem",
    tags: ["ls", "filesystem", "basics"],
    unlockAfter: ["basics-02"],
    objectives: [
      {
        id: "b03-o1",
        description: "List files in the current directory (ls)",
        hint: "Type exactly: ls",
        validator: (cmd) => cmd === "ls",
      },
      {
        id: "b03-o2",
        description: "List ALL files including hidden ones (ls -la)",
        hint: "Type: ls -la  (hidden files start with a dot)",
        validator: (cmd, args) =>
          cmd === "ls" && args.some(a => a.includes("a")) && args.some(a => a.includes("l")),
      },
    ],
  },

  {
    id: "basics-04",
    tab: "Basics",
    title: "Mission 4: Navigate the Filesystem",
    description: "Use cd to move between directories like a pro.",
    story: "A hacker who can't navigate is a hacker who's lost. Learn to teleport across the filesystem.",
    difficulty: "beginner",
    xp: 60,
    animation: "filesystem",
    tags: ["cd", "navigation", "basics"],
    unlockAfter: ["basics-03"],
    objectives: [
      {
        id: "b04-o1",
        description: "Navigate to /etc directory",
        hint: "Type: cd /etc",
        validator: (_cmd, _args, _out, state) => state.currentPath === "/etc",
      },
      {
        id: "b04-o2",
        description: "List what's in /etc",
        hint: "Type: ls",
        validator: (cmd, _args, _out, state) => cmd === "ls" && state.currentPath === "/etc",
      },
      {
        id: "b04-o3",
        description: "Return to home directory",
        hint: "Type: cd ~ or cd /home/hacker",
        validator: (_cmd, _args, _out, state) => state.currentPath === "/home/hacker",
      },
    ],
  },

  {
    id: "basics-05",
    tab: "Basics",
    title: "Mission 5: Reading Files",
    description: "Use cat to read file contents — the most basic recon skill.",
    story: "Files contain secrets. Config files, notes, logs — everything matters. Learn to read them.",
    difficulty: "beginner",
    xp: 70,
    animation: "filesystem",
    tags: ["cat", "files", "basics"],
    unlockAfter: ["basics-04"],
    objectives: [
      {
        id: "b05-o1",
        description: "Read /etc/hostname to get the machine name",
        hint: "Type: cat /etc/hostname",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("hostname")),
      },
      {
        id: "b05-o2",
        description: "Read the notes file in your home directory",
        hint: "Type: cat /home/hacker/notes",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("notes") && !a.includes("/"+ "etc")),
      },
      {
        id: "b05-o3",
        description: "Read /etc/hosts to see the network map",
        hint: "Type: cat /etc/hosts",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("hosts") && !a.includes("hostname")),
      },
    ],
  },

  {
    id: "basics-06",
    tab: "Basics",
    title: "Mission 6: File Permissions",
    description: "Understand rwx permissions — the gatekeeper of every Linux system.",
    story: "Permission denied. You'll see this message a lot. Learn what it means before you try to bypass it.",
    difficulty: "easy",
    xp: 90,
    animation: "permissions",
    tags: ["permissions", "ls", "chmod", "basics"],
    unlockAfter: ["basics-05"],
    objectives: [
      {
        id: "b06-o1",
        description: "List /etc with full permissions (ls -la /etc)",
        hint: "Type: ls -la /etc",
        validator: (cmd, args) =>
          cmd === "ls" && args.some(a => a.includes("l")) && args.some(a => a === "/etc" || a.includes("la")),
      },
      {
        id: "b06-o2",
        description: "Try to read /etc/shadow (observe the permission error)",
        hint: "Type: cat /etc/shadow",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("shadow")),
      },
      {
        id: "b06-o3",
        description: "Check shadow file permissions (ls -la /etc/shadow)",
        hint: "Type: ls -la /etc/shadow",
        validator: (cmd, args) => cmd === "ls" && args.some(a => a.includes("shadow")),
      },
    ],
  },

  {
    id: "basics-07",
    tab: "Basics",
    title: "Mission 7: System Identity",
    description: "Gather system information — every recon starts here.",
    story: "Before attacking, understand the battlefield. Hostname, users, OS version — map everything.",
    difficulty: "easy",
    xp: 90,
    animation: "filesystem",
    tags: ["hostname", "uname", "id", "basics"],
    unlockAfter: ["basics-06"],
    objectives: [
      {
        id: "b07-o1",
        description: "Get the system hostname",
        hint: "Type: hostname",
        validator: (cmd) => cmd === "hostname",
      },
      {
        id: "b07-o2",
        description: "Get your user ID and group memberships",
        hint: "Type: id",
        validator: (cmd) => cmd === "id",
      },
      {
        id: "b07-o3",
        description: "Get system/kernel version",
        hint: "Type: uname -a",
        validator: (cmd) => cmd === "uname",
      },
    ],
  },

  {
    id: "basics-08",
    tab: "Basics",
    title: "Mission 8: Reading User Database",
    description: "The /etc/passwd file lists every user on the system.",
    story: "Every account on the machine is documented. /etc/passwd is your user directory — and it's world-readable.",
    difficulty: "easy",
    xp: 100,
    animation: "filesystem",
    tags: ["passwd", "users", "enumeration", "basics"],
    unlockAfter: ["basics-07"],
    objectives: [
      {
        id: "b08-o1",
        description: "Read /etc/passwd to list all system users",
        hint: "Type: cat /etc/passwd",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("passwd")),
      },
      {
        id: "b08-o2",
        description: "Navigate to /home and see what user directories exist",
        hint: "Type: ls /home",
        validator: (cmd, args) => cmd === "ls" && args.some(a => a.includes("home")),
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // RECON — Network Reconnaissance
  // ═══════════════════════════════════════════════════════════

  {
    id: "recon-01",
    tab: "Recon",
    title: "Mission 9: Is Anyone Alive?",
    description: "Use ping to check if a target host is online.",
    story: "You have a target IP. Before anything else — is it even alive? ICMP packets will tell you.",
    difficulty: "beginner",
    xp: 80,
    animation: "network",
    tags: ["ping", "network", "recon"],
    objectives: [
      {
        id: "r01-o1",
        description: "Ping the target host 192.168.1.10",
        hint: "Type: ping 192.168.1.10",
        validator: (cmd, args) => cmd === "ping" && args.some(a => a.includes("192.168.1.10")),
      },
      {
        id: "r01-o2",
        description: "Ping your local machine (localhost)",
        hint: "Type: ping localhost",
        validator: (cmd, args) => cmd === "ping" && (args.includes("localhost") || args.includes("127.0.0.1")),
      },
    ],
  },

  {
    id: "recon-02",
    tab: "Recon",
    title: "Mission 10: DNS — The Phone Book",
    description: "Resolve domain names to IP addresses using nslookup.",
    story: "You have a domain name but no IP. DNS is the internet's phone book. Every target has an IP hiding behind a name.",
    difficulty: "beginner",
    xp: 90,
    animation: "dns",
    tags: ["dns", "nslookup", "recon"],
    unlockAfter: ["recon-01"],
    objectives: [
      {
        id: "r02-o1",
        description: "Look up IP for webserver.local",
        hint: "Type: nslookup webserver.local",
        validator: (cmd, args) => cmd === "nslookup" && args.some(a => a.includes("webserver")),
      },
      {
        id: "r02-o2",
        description: "Resolve target.lab to its IP",
        hint: "Type: nslookup target.lab",
        validator: (cmd, args) => cmd === "nslookup" && args.some(a => a.includes("target.lab")),
      },
    ],
  },

  {
    id: "recon-03",
    tab: "Recon",
    title: "Mission 11: Basic Port Scan",
    description: "Run your first nmap scan to find open ports.",
    story: "Open ports are open doors. nmap is your skeleton key — it reveals every service running on a machine.",
    difficulty: "easy",
    xp: 120,
    animation: "network",
    tags: ["nmap", "ports", "recon"],
    unlockAfter: ["recon-02"],
    objectives: [
      {
        id: "r03-o1",
        description: "Run a basic scan on 192.168.1.10",
        hint: "Type: nmap 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("192.168.1.10")),
      },
      {
        id: "r03-o2",
        description: "Add service version detection (-sV flag)",
        hint: "Type: nmap -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.includes("-sV") && args.some(a => a.includes("192.168.1")),
      },
    ],
  },

  {
    id: "recon-04",
    tab: "Recon",
    title: "Mission 12: Full Recon Scan",
    description: "Run a comprehensive scan with scripts and version detection.",
    story: "The basic scan gave you ports. Now run the full scan — scripts, versions, everything.",
    difficulty: "easy",
    xp: 150,
    animation: "network",
    tags: ["nmap", "-sC", "-sV", "recon"],
    unlockAfter: ["recon-03"],
    objectives: [
      {
        id: "r04-o1",
        description: "Run nmap with default scripts AND version detection",
        hint: "Type: nmap -sC -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.includes("-sC") && args.includes("-sV"),
      },
      {
        id: "r04-o2",
        description: "Check what's running on port 22 specifically",
        hint: "Type: nmap -p 22 -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("22")) && args.some(a => a.includes("192.168.1")),
      },
      {
        id: "r04-o3",
        description: "Read your targets file to plan the attack",
        hint: "Type: cat /home/hacker/targets",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("targets")),
      },
    ],
  },

  {
    id: "recon-05",
    tab: "Recon",
    title: "Mission 13: Network Interfaces",
    description: "Understand your own network position before attacking.",
    story: "Know thyself. What IP does YOUR machine have? Which interfaces are up?",
    difficulty: "easy",
    xp: 100,
    animation: "network",
    tags: ["ifconfig", "ip", "network", "recon"],
    unlockAfter: ["recon-04"],
    objectives: [
      {
        id: "r05-o1",
        description: "View your network interfaces with ifconfig",
        hint: "Type: ifconfig",
        validator: (cmd) => cmd === "ifconfig",
      },
      {
        id: "r05-o2",
        description: "Check active network connections with netstat",
        hint: "Type: netstat",
        validator: (cmd) => cmd === "netstat",
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // ENUM — Enumeration
  // ═══════════════════════════════════════════════════════════

  {
    id: "enum-01",
    tab: "Enum",
    title: "Mission 14: User Enumeration",
    description: "Enumerate every user account on the system.",
    story: "You're on the machine. Time to map every user — legitimate or hidden. Each is a potential vector.",
    difficulty: "easy",
    xp: 130,
    animation: "filesystem",
    tags: ["passwd", "users", "enumeration"],
    objectives: [
      {
        id: "e01-o1",
        description: "Read /etc/passwd for all users",
        hint: "Type: cat /etc/passwd",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("passwd")),
      },
      {
        id: "e01-o2",
        description: "Check your current user's privileges",
        hint: "Type: id",
        validator: (cmd) => cmd === "id",
      },
      {
        id: "e01-o3",
        description: "List all home directories",
        hint: "Type: ls /home",
        validator: (cmd, args) => cmd === "ls" && args.some(a => a.includes("home")),
      },
    ],
  },

  {
    id: "enum-02",
    tab: "Enum",
    title: "Mission 15: Service Enumeration",
    description: "Find every running service and its version number.",
    story: "Old versions = known exploits. Map every service, every version. This is how you find your attack surface.",
    difficulty: "medium",
    xp: 170,
    animation: "network",
    tags: ["nmap", "services", "enumeration"],
    unlockAfter: ["enum-01"],
    objectives: [
      {
        id: "e02-o1",
        description: "Scan all ports with version detection",
        hint: "Type: nmap -sV -p- 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.includes("-sV") && args.includes("-p-"),
      },
      {
        id: "e02-o2",
        description: "Check SSH configuration file",
        hint: "Type: cat /etc/ssh/sshd_config",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("sshd_config")),
      },
      {
        id: "e02-o3",
        description: "View running processes",
        hint: "Type: ps",
        validator: (cmd) => cmd === "ps",
      },
    ],
  },

  {
    id: "enum-03",
    tab: "Enum",
    title: "Mission 16: Config File Hunt",
    description: "Hunt for sensitive configuration files with embedded credentials.",
    story: "Devs leave passwords in config files. Always check /var/www, /etc, and home directories.",
    difficulty: "medium",
    xp: 200,
    animation: "filesystem",
    tags: ["files", "credentials", "enumeration", "config"],
    unlockAfter: ["enum-02"],
    objectives: [
      {
        id: "e03-o1",
        description: "List /var/www/html to find web files",
        hint: "Type: ls -la /var/www/html",
        validator: (cmd, args) => cmd === "ls" && args.some(a => a.includes("www")),
      },
      {
        id: "e03-o2",
        description: "Read the PHP config file for credentials",
        hint: "Type: cat /var/www/html/config.php",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config.php")),
      },
      {
        id: "e03-o3",
        description: "Check cron jobs for scheduled scripts",
        hint: "Type: cat /etc/crontab",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("crontab")),
      },
    ],
  },

  {
    id: "enum-04",
    tab: "Enum",
    title: "Mission 17: Log Analysis",
    description: "Analyze system logs to find evidence of activity.",
    story: "Logs tell stories. Auth logs show who logged in, when, and from where. Read them carefully.",
    difficulty: "medium",
    xp: 180,
    animation: "filesystem",
    tags: ["logs", "auth", "enumeration"],
    unlockAfter: ["enum-03"],
    objectives: [
      {
        id: "e04-o1",
        description: "Read the authentication log",
        hint: "Type: cat /var/log/auth.log",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("auth.log")),
      },
      {
        id: "e04-o2",
        description: "Read the system log",
        hint: "Type: cat /var/log/syslog",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("syslog")),
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // EXPLOIT
  // ═══════════════════════════════════════════════════════════

  {
    id: "exploit-01",
    tab: "Exploit",
    title: "Mission 18: SSH Attack Recon",
    description: "Verify SSH is open and prepare for credential testing.",
    story: "Port 22 is open. You have a user list. Time to understand what you're targeting.",
    difficulty: "medium",
    xp: 200,
    animation: "tcp",
    tags: ["ssh", "nmap", "exploitation"],
    objectives: [
      {
        id: "ex01-o1",
        description: "Confirm SSH port is open on 192.168.1.10",
        hint: "Type: nmap -p 22 -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("22")),
      },
      {
        id: "ex01-o2",
        description: "Read the user list from /etc/passwd",
        hint: "Type: cat /etc/passwd",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("passwd")),
      },
      {
        id: "ex01-o3",
        description: "Attempt SSH connection to hacker@192.168.1.10",
        hint: "Type: ssh hacker@192.168.1.10",
        validator: (cmd, args) => cmd === "ssh" && args.some(a => a.includes("192.168.1.10")),
      },
    ],
  },

  {
    id: "exploit-02",
    tab: "Exploit",
    title: "Mission 19: Web Application Attack",
    description: "Probe the web server for hidden pages and vulnerabilities.",
    story: "The web server is running Apache. HTML comments, config files, and error messages reveal everything.",
    difficulty: "medium",
    xp: 250,
    animation: "network",
    tags: ["web", "http", "curl", "exploitation"],
    unlockAfter: ["exploit-01"],
    objectives: [
      {
        id: "ex02-o1",
        description: "Scan web ports on 192.168.1.10",
        hint: "Type: nmap -p 80,443 -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("80")),
      },
      {
        id: "ex02-o2",
        description: "Curl the web server to read its response",
        hint: "Type: curl http://192.168.1.10",
        validator: (cmd, args) => cmd === "curl" && args.some(a => a.includes("192.168.1.10")),
      },
      {
        id: "ex02-o3",
        description: "Read the HTML source for hidden admin comments",
        hint: "Type: cat /var/www/html/index.html",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("index.html")),
      },
      {
        id: "ex02-o4",
        description: "Find database credentials in the config file",
        hint: "Type: cat /var/www/html/config.php",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config.php")),
      },
    ],
  },

  {
    id: "exploit-03",
    tab: "Exploit",
    title: "Mission 20: SQLi Reconnaissance",
    description: "Understand SQL injection concepts through file enumeration.",
    story: "The web app uses MySQL. The config revealed credentials. Now understand the database attack surface.",
    difficulty: "hard",
    xp: 300,
    animation: "network",
    tags: ["sqli", "web", "database", "exploitation"],
    unlockAfter: ["exploit-02"],
    objectives: [
      {
        id: "ex03-o1",
        description: "View DB credentials in config file",
        hint: "Type: cat /var/www/html/config.php",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config.php")),
      },
      {
        id: "ex03-o2",
        description: "Test MySQL port with nmap",
        hint: "Type: nmap -p 3306 -sV 192.168.1.10",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("3306")),
      },
      {
        id: "ex03-o3",
        description: "Use curl to probe the web application",
        hint: "Type: curl -v http://192.168.1.10",
        validator: (cmd, args) => cmd === "curl" && args.includes("-v"),
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // POST-EXPLOIT
  // ═══════════════════════════════════════════════════════════

  {
    id: "post-01",
    tab: "Post-Exploit",
    title: "Mission 21: Post-Access Recon",
    description: "You're in. Now move fast — gather everything useful before detection.",
    story: "Initial access is just the beginning. Map your privileges, find sensitive data, plan your next move.",
    difficulty: "medium",
    xp: 260,
    animation: "filesystem",
    tags: ["post-exploit", "recon", "linux"],
    objectives: [
      {
        id: "p01-o1",
        description: "Check your current privileges",
        hint: "Type: id",
        validator: (cmd) => cmd === "id",
      },
      {
        id: "p01-o2",
        description: "Read the hacker's target list",
        hint: "Type: cat /home/hacker/targets",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("targets")),
      },
      {
        id: "p01-o3",
        description: "Review auth logs for your footprint",
        hint: "Type: cat /var/log/auth.log",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("auth.log")),
      },
      {
        id: "p01-o4",
        description: "Check scheduled cron jobs",
        hint: "Type: cat /etc/crontab",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("crontab")),
      },
    ],
  },

  {
    id: "post-02",
    tab: "Post-Exploit",
    title: "Mission 22: Credential Harvesting",
    description: "Hunt every config file and history for stored passwords.",
    story: "Devs reuse passwords. Admins leave credentials in scripts. Find every secret this machine holds.",
    difficulty: "hard",
    xp: 350,
    animation: "filesystem",
    tags: ["credentials", "loot", "post-exploit"],
    unlockAfter: ["post-01"],
    objectives: [
      {
        id: "p02-o1",
        description: "Extract DB password from web config",
        hint: "Type: cat /var/www/html/config.php",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config.php")),
      },
      {
        id: "p02-o2",
        description: "Read .bashrc for environment secrets",
        hint: "Type: cat /home/hacker/.bashrc",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes(".bashrc")),
      },
      {
        id: "p02-o3",
        description: "Attempt to read the shadow password file",
        hint: "Type: cat /etc/shadow",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("shadow")),
      },
      {
        id: "p02-o4",
        description: "Check the hacker's scanner script",
        hint: "Type: cat /home/hacker/tools/scanner.sh",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("scanner")),
      },
    ],
  },

  {
    id: "post-03",
    tab: "Post-Exploit",
    title: "Mission 23: Privilege Escalation Recon",
    description: "Identify paths to root — SUID binaries, cron jobs, sudo rights.",
    story: "You have a user shell. Now find the path to root. Check everything: cron, SUID, sudo, weak permissions.",
    difficulty: "hard",
    xp: 400,
    animation: "permissions",
    tags: ["privesc", "sudo", "suid", "post-exploit"],
    unlockAfter: ["post-02"],
    objectives: [
      {
        id: "p03-o1",
        description: "Check if your user can run sudo",
        hint: "Type: sudo id",
        validator: (cmd) => cmd === "sudo",
      },
      {
        id: "p03-o2",
        description: "List SUID binaries (ls -la /usr/bin)",
        hint: "Type: ls -la /usr/bin",
        validator: (cmd, args) => cmd === "ls" && args.some(a => a.includes("usr")),
      },
      {
        id: "p03-o3",
        description: "Review cron jobs for writable scripts",
        hint: "Type: cat /etc/crontab",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("crontab")),
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // LABS — Full Attack Chain
  // ═══════════════════════════════════════════════════════════

  {
    id: "labs-01",
    tab: "Labs",
    title: "Lab 1: Full Recon Chain",
    description: "Complete end-to-end reconnaissance. No guidance. Simulate a real engagement.",
    story: "You've been given a target: 192.168.1.10. No hints beyond the objectives. Treat this like a real engagement.",
    difficulty: "hard",
    xp: 500,
    animation: "network",
    tags: ["lab", "full-chain", "recon", "enum"],
    objectives: [
      {
        id: "l01-o1",
        description: "Verify host is alive with ping",
        hint: "Start by checking if the host responds to ICMP",
        validator: (cmd, args) => cmd === "ping" && args.some(a => a.includes("192.168.1")),
      },
      {
        id: "l01-o2",
        description: "Run full port scan with version detection",
        hint: "Use nmap with appropriate flags for version detection",
        validator: (cmd, args) => cmd === "nmap" && args.includes("-sV"),
      },
      {
        id: "l01-o3",
        description: "Run nmap with default scripts",
        hint: "Add -sC to your nmap command",
        validator: (cmd, args) => cmd === "nmap" && args.includes("-sC"),
      },
      {
        id: "l01-o4",
        description: "Enumerate system users from passwd",
        hint: "Read the appropriate file in /etc",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("passwd")),
      },
      {
        id: "l01-o5",
        description: "Find web credentials in config files",
        hint: "Check web application directory for config files",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config")),
      },
    ],
  },

  {
    id: "labs-02",
    tab: "Labs",
    title: "Lab 2: Attack Chain Simulation",
    description: "Full attack chain: recon → enum → access → loot → cleanup.",
    story: "This is a complete penetration test simulation. Execute the full kill chain from initial recon to credential harvesting.",
    difficulty: "hard",
    xp: 750,
    animation: "tcp",
    tags: ["lab", "attack-chain", "full-pentest"],
    unlockAfter: ["labs-01"],
    objectives: [
      {
        id: "l02-o1",
        description: "Identify all open ports",
        hint: "Run a comprehensive nmap scan",
        validator: (cmd, args) => cmd === "nmap" && args.some(a => a.includes("192.168.1.10")),
      },
      {
        id: "l02-o2",
        description: "Enumerate users on the system",
        hint: "Check the user database file",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("passwd")),
      },
      {
        id: "l02-o3",
        description: "Probe the web service",
        hint: "Use curl to fetch the web page",
        validator: (cmd, args) => cmd === "curl",
      },
      {
        id: "l02-o4",
        description: "Locate and read credential files",
        hint: "Config files in web directories often have passwords",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("config")),
      },
      {
        id: "l02-o5",
        description: "Examine system logs for persistence",
        hint: "Check authentication logs",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("auth.log")),
      },
      {
        id: "l02-o6",
        description: "Check for privilege escalation via cron",
        hint: "Read the system crontab",
        validator: (cmd, args) => cmd === "cat" && args.some(a => a.includes("crontab")),
      },
    ],
  },
];

export const RANKS = [
  { name: "Script Kiddie", minXP: 0, color: "#8b949e", icon: "👾" },
  { name: "Recon Agent", minXP: 300, color: "#00ff41", icon: "🔍" },
  { name: "Enum Specialist", minXP: 700, color: "#00ffff", icon: "📋" },
  { name: "Exploit Dev", minXP: 1400, color: "#bf5fff", icon: "💀" },
  { name: "Red Teamer", minXP: 2500, color: "#ff9500", icon: "🎯" },
  { name: "Elite Operator", minXP: 4000, color: "#ff3355", icon: "⚡" },
];

export function getRank(xp: number) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXP) return RANKS[i];
  }
  return RANKS[0];
}

export function getNextRank(xp: number) {
  for (const rank of RANKS) {
    if (xp < rank.minXP) return rank;
  }
  return null;
}

export const TABS: Tab[] = ["Basics", "Recon", "Enum", "Exploit", "Post-Exploit", "Labs"];
