export interface FSNode {
  type: "file" | "dir";
  name: string;
  content?: string;
  permissions?: string;
  owner?: string;
  size?: number;
  children?: Record<string, FSNode>;
}

export const FILESYSTEM: FSNode = {
  type: "dir",
  name: "/",
  permissions: "drwxr-xr-x",
  owner: "root",
  children: {
    home: {
      type: "dir",
      name: "home",
      permissions: "drwxr-xr-x",
      owner: "root",
      children: {
        hacker: {
          type: "dir",
          name: "hacker",
          permissions: "drwxr-xr-x",
          owner: "hacker",
          children: {
            ".bashrc": {
              type: "file",
              name: ".bashrc",
              permissions: "-rw-r--r--",
              owner: "hacker",
              size: 220,
              content: `# .bashrc - hacker's shell config
export PATH="$HOME/.local/bin:$PATH"
export EDITOR=nano
alias ll='ls -la'
alias cls='clear'
PS1='[\\u@\\h \\W]\\$ '
`,
            },
            notes: {
              type: "file",
              name: "notes",
              permissions: "-rw-r--r--",
              owner: "hacker",
              size: 185,
              content: `# My Notes
- Always scan before you exploit
- Check for open ports first
- nmap -sV for service version detection
- Check /etc/passwd for usernames
- Default creds: admin:admin, root:toor
- Remember: OSINT before brute force
`,
            },
            targets: {
              type: "file",
              name: "targets",
              permissions: "-rw-------",
              owner: "hacker",
              size: 98,
              content: `# Target List
192.168.1.1  - Router (admin panel)
192.168.1.10 - Web Server
192.168.1.20 - DB Server
10.0.0.5     - Target Lab Machine
`,
            },
            tools: {
              type: "dir",
              name: "tools",
              permissions: "drwxr-xr-x",
              owner: "hacker",
              children: {
                scanner: {
                  type: "file",
                  name: "scanner.sh",
                  permissions: "-rwxr-xr-x",
                  owner: "hacker",
                  size: 312,
                  content: `#!/bin/bash
# Basic port scanner wrapper
# Usage: ./scanner.sh <target>
echo "Scanning $1..."
nmap -sV -sC -oN scan_results.txt $1
echo "Done. Results saved to scan_results.txt"
`,
                },
              },
            },
          },
        },
        guest: {
          type: "dir",
          name: "guest",
          permissions: "drwxr-xr-x",
          owner: "guest",
          children: {
            ".bashrc": {
              type: "file",
              name: ".bashrc",
              permissions: "-rw-r--r--",
              owner: "guest",
              size: 80,
              content: `# guest .bashrc
PS1='[guest@lab \\W]\\$ '
`,
            },
          },
        },
      },
    },
    etc: {
      type: "dir",
      name: "etc",
      permissions: "drwxr-xr-x",
      owner: "root",
      children: {
        passwd: {
          type: "file",
          name: "passwd",
          permissions: "-rw-r--r--",
          owner: "root",
          size: 342,
          content: `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
hacker:x:1000:1000:hacker,,,:/home/hacker:/bin/bash
guest:x:1001:1001:guest,,,:/home/guest:/bin/bash
mysql:x:111:118:MySQL Server,,,:/nonexistent:/bin/false
`,
        },
        shadow: {
          type: "file",
          name: "shadow",
          permissions: "-rw-r-----",
          owner: "root",
          size: 280,
          content: `root:$6$rounds=500000$randomsalt$hashedpassword:19000:0:99999:7:::
hacker:$6$rounds=500000$anothersalt$anotherhashedpassword:19000:0:99999:7:::
guest:$6$rounds=500000$guestsalt$guestpasswordhash:19000:0:99999:7:::
`,
        },
        hostname: {
          type: "file",
          name: "hostname",
          permissions: "-rw-r--r--",
          owner: "root",
          size: 14,
          content: "lab-machine\n",
        },
        hosts: {
          type: "file",
          name: "hosts",
          permissions: "-rw-r--r--",
          owner: "root",
          size: 190,
          content: `127.0.0.1   localhost
127.0.1.1   lab-machine
::1         localhost ip6-localhost ip6-loopback
192.168.1.10 webserver.local
192.168.1.20 dbserver.local
10.0.0.5    target.lab
`,
        },
        "ssh": {
          type: "dir",
          name: "ssh",
          permissions: "drwxr-xr-x",
          owner: "root",
          children: {
            "sshd_config": {
              type: "file",
              name: "sshd_config",
              permissions: "-rw-r--r--",
              owner: "root",
              size: 320,
              content: `# SSH Server Configuration
Port 22
PermitRootLogin no
PasswordAuthentication yes
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys
X11Forwarding no
PrintMotd yes
AcceptEnv LANG LC_*
Subsystem sftp /usr/lib/openssh/sftp-server
`,
            },
          },
        },
        crontab: {
          type: "file",
          name: "crontab",
          permissions: "-rw-r--r--",
          owner: "root",
          size: 180,
          content: `# /etc/crontab - system crontab
SHELL=/bin/sh
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin

# Backup every day at 2am
0 2 * * * root /usr/local/bin/backup.sh

# Update packages weekly
0 4 * * 0 root apt-get update -q
`,
        },
      },
    },
    var: {
      type: "dir",
      name: "var",
      permissions: "drwxr-xr-x",
      owner: "root",
      children: {
        log: {
          type: "dir",
          name: "log",
          permissions: "drwxr-xr-x",
          owner: "root",
          children: {
            "auth.log": {
              type: "file",
              name: "auth.log",
              permissions: "-rw-r--r--",
              owner: "root",
              size: 580,
              content: `Apr 15 09:00:01 lab-machine sshd[1234]: Accepted password for hacker from 192.168.1.100 port 52341 ssh2
Apr 15 09:15:32 lab-machine sudo:   hacker : TTY=pts/0 ; PWD=/home/hacker ; USER=root ; COMMAND=/bin/cat /etc/shadow
Apr 15 09:16:04 lab-machine sshd[1235]: Failed password for root from 192.168.1.100 port 52342 ssh2
Apr 15 09:16:06 lab-machine sshd[1235]: Failed password for root from 192.168.1.100 port 52343 ssh2
Apr 15 09:30:00 lab-machine sudo:   hacker : TTY=pts/0 ; USER=root ; COMMAND=/usr/bin/nmap 192.168.1.0/24
`,
            },
            "syslog": {
              type: "file",
              name: "syslog",
              permissions: "-rw-r--r--",
              owner: "root",
              size: 420,
              content: `Apr 15 09:00:00 lab-machine kernel: [    0.000000] Booting Linux 5.15.0-lab
Apr 15 09:00:01 lab-machine systemd[1]: Started OpenBSD Secure Shell server.
Apr 15 09:00:02 lab-machine systemd[1]: Started Apache2 HTTP Server.
Apr 15 09:00:03 lab-machine systemd[1]: Started MySQL Database Server.
Apr 15 09:02:00 lab-machine cron[888]: (CRON) INFO (Skipping @reboot jobs -- not system startup)
`,
            },
          },
        },
        www: {
          type: "dir",
          name: "www",
          permissions: "drwxr-xr-x",
          owner: "root",
          children: {
            html: {
              type: "dir",
              name: "html",
              permissions: "drwxr-xr-x",
              owner: "www-data",
              children: {
                "index.html": {
                  type: "file",
                  name: "index.html",
                  permissions: "-rw-r--r--",
                  owner: "www-data",
                  size: 320,
                  content: `<!DOCTYPE html>
<html>
<head><title>Lab Web Server</title></head>
<body>
<h1>Welcome to the Lab Web Server</h1>
<p>This is a training web server for security testing.</p>
<!-- TODO: Remove admin panel before going live -->
<!-- admin: /admin/panel.php -->
</body>
</html>
`,
                },
                "config.php": {
                  type: "file",
                  name: "config.php",
                  permissions: "-rw-------",
                  owner: "www-data",
                  size: 220,
                  content: `<?php
// Database configuration
$db_host = 'localhost';
$db_user = 'webadmin';
$db_pass = 'Sup3rS3cr3t!';  // TODO: Move to env var
$db_name = 'webapp_db';
$debug_mode = false;
?>
`,
                },
              },
            },
          },
        },
      },
    },
    tmp: {
      type: "dir",
      name: "tmp",
      permissions: "drwxrwxrwt",
      owner: "root",
      children: {},
    },
    bin: {
      type: "dir",
      name: "bin",
      permissions: "drwxr-xr-x",
      owner: "root",
      children: {},
    },
    proc: {
      type: "dir",
      name: "proc",
      permissions: "dr-xr-xr-x",
      owner: "root",
      children: {},
    },
  },
};

export function resolvePath(currentPath: string, target: string): string {
  if (target === "/") return "/";
  if (target.startsWith("/")) {
    const parts = target.split("/").filter(Boolean);
    return "/" + parts.join("/");
  }
  const parts = currentPath.split("/").filter(Boolean);
  const targetParts = target.split("/").filter(Boolean);
  for (const p of targetParts) {
    if (p === "..") {
      parts.pop();
    } else if (p !== ".") {
      parts.push(p);
    }
  }
  return "/" + parts.join("/");
}

export function getNode(path: string): FSNode | null {
  if (path === "/") return FILESYSTEM;
  const parts = path.split("/").filter(Boolean);
  let node: FSNode = FILESYSTEM;
  for (const part of parts) {
    if (node.type !== "dir" || !node.children) return null;
    const child = node.children[part];
    if (!child) return null;
    node = child;
  }
  return node;
}

export function getParentPath(path: string): string {
  if (path === "/") return "/";
  const parts = path.split("/").filter(Boolean);
  parts.pop();
  return "/" + parts.join("/");
}
