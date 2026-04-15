# Workspace

## PROJECT RULE — CRITICAL
**Always apply ALL future changes to the existing CyberLearn artifact (`artifacts/cyberlearn`).
NEVER create a new project or artifact. This is the single source of truth for the CyberLab Red Team Simulator.**

## Project: CyberLab Red Team Simulator

A full cybersecurity learning platform at `artifacts/cyberlearn/` (preview path: `/`).

### Features
- macOS-style dark terminal window with neon green/cyan accents
- Tabbed interface: Basics, Recon, Enum, Exploit, Post-Exploit, Labs
- Stateful terminal simulation engine (ls, cd, cat, pwd, nmap, ping, whoami, etc.)
- Mission system with strict objective validation (no auto-complete), progress tracking, XP awards
- Beginner modules: digital literacy → OS basics → networking → recon → exploitation
- Visual learning panel: packet transfer, DNS resolution, TCP handshake, filesystem animations, permissions
- Command explanation popups, mistake debugger, hints system, command journal
- Simulated filesystem (/home, /etc, /var with realistic files)
- Gamification: XP, rank system, skill bars
- All state is in-memory (no backend needed)

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/cyberlearn)
- **API framework**: Express 5 (artifacts/api-server — not used by CyberLearn)
- **Database**: PostgreSQL + Drizzle ORM (not used by CyberLearn)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/cyberlearn run dev` — run CyberLearn locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
