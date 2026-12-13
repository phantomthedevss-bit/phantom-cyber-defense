# PHANTOM CYBER DEFENSE

**SEE THREATS. UNDERSTAND RISKS. DEFEND SMARTER.**  
Made with 💜 by Phantom · **PHΛNTOM_0x404**

A mobile-friendly defensive cybersecurity workstation built with Next.js. It provides real public-data lookups and local analysis utilities. It is not a general-purpose scanner and does not expose a server shell.

## What works in this release

| Module | Functionality | Execution |
|---|---|---|
| DNS Explorer | A, AAAA, MX, TXT, NS, CNAME, CAA and SOA records | Google Public DNS API |
| IP Intelligence | Public IPv4 registration / ASN / ISP context | ipwho.is; private and reserved IPv4 blocked |
| CVE Search | Keyword search and severity details | NIST NVD CVE API |
| MITRE ATT&CK Explorer | Curated technique references, detection ideas and mitigations | Local reference set + official MITRE links |
| Hash Lab | SHA-256, SHA-1 and legacy MD5 | Browser Web Crypto + local MD5 implementation |
| Encoding Studio | Base64 and URL encode/decode | Local browser |
| JWT Inspector | Decode JWT header and payload | Local browser; no signature verification |
| Header Analyzer | Check pasted headers for common controls | Local browser; no remote target contacted |
| IOC Extractor | Candidate IPv4, domain, URL and hash extraction | Local browser |
| Log Analyzer | Heuristic authentication / HTTP event summaries | Local browser |
| JSON Formatter / Regex Tester | Validate and format JSON; test regex | Local browser |
| Password Lab | Cryptographically random password generation | Browser Web Crypto |
| File Inspector | File metadata and SHA-256 | Local browser; no upload or execution |
| AI Security Analyst | Defensive explanations and remediation suggestions | Optional Gemini API; server-side key |
| Controlled Terminal | Allow-listed DNS and CVE commands | Fixed API route registry; no shell |
| Casebook | Local investigation notes and status tracking | Browser localStorage; not an evidence vault |
| Learning Lab | Guided remediation-first learning modules | Built-in content |

The dashboard intentionally shows em dashes for metrics that have no connected database records. It does not fabricate incidents, findings, assets or scans.

## Requirements

- Node.js 20.9 or later
- npm 10 or compatible package manager
- Optional Supabase project
- Optional Google Gemini API key

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables the AI analyst. Keep it server-side only. |
| `GEMINI_MODEL` | No | Gemini model name. Defaults to `gemini-3.8-flash`; choose a currently enabled model in your Google AI project. |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase publishable/anon key. Safe to expose only when RLS is configured. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only elevated key. Never prefix with `NEXT_PUBLIC_`; not used by the browser app. |
| `OWNER_USER_ID` | No | Reserved for a future owner-only server administration module. No admin UI is exposed in this release. |

## Publish this folder to GitHub (Windows)

The repository is expected to be empty on first publish. Extract this ZIP, open PowerShell in the `phantom-cyber-defense` folder, and run:

```powershell
 powershell -ExecutionPolicy Bypass -File .\publish-to-github.ps1
```

The script uses your local Git installation and Git Credential Manager sign-in. It never asks for or stores a personal access token. `.env.local` and other secrets are excluded by `.gitignore`.

## Deploy to Vercel

1. Import `https://github.com/phantomthedevss-bit/phantom-cyber-defense` into Vercel.
2. Framework preset: **Next.js**. Build command: `npm run build`.
3. Add only the environment variables you have configured. Do not put API secrets in `NEXT_PUBLIC_` variables.
4. Deploy and verify `/api/status`, DNS Explorer and CVE Search.
5. Set a custom domain only after the deployment has been checked.

Vercel does not provide a persistent Linux host, unrestricted shell, or reliable long-running worker. The isolated Linux lab and scheduled monitoring worker must be deployed as separate services with network isolation, quotas and session controls.

## Supabase database (optional)

The initial SQL migration is in `supabase/migrations/0001_initial.sql`. Apply it to a fresh Supabase project, then add the project URL and publishable key to Vercel. The migration enables row-level security and user ownership policies. Review it with your organisation's security requirements before production use. The current UI does not yet persist Casebook records to Supabase; Casebook is browser-local by design.

## Security design

- No arbitrary shell execution or terminal command passthrough.
- No active website scanner, port scanner, brute force, exploit runner or arbitrary URL fetch endpoint.
- DNS and CVE handlers use fixed upstream hosts, strict input schemas, request timeouts and no redirects.
- IP lookup accepts public IPv4 only and rejects private, loopback, link-local, shared and reserved ranges.
- API errors do not disclose upstream stack traces.
- Gemini key stays on the server. The UI warns users not to submit secrets or confidential logs.
- File inspection occurs in the browser; files are never uploaded or executed.
- Service worker caches static same-origin assets only. `/api/*` is never cached.
- Casebook uses localStorage and is not appropriate for sensitive evidence.

## Known limitations / next phase

This release establishes the working foundation and core defensive utilities. It does **not** claim that every module in the master specification is complete. Production authentication screens, Supabase-backed case management, verified asset ownership, PDF reports, scheduled monitoring workers, full MITRE dataset synchronisation, VirusTotal/AbuseIPDB integrations, forensic evidence vaults, owner administration and the isolated Linux lab require additional implementation and/or service credentials. Active target checks are not enabled until scope verification and SSRF-safe isolated infrastructure exist.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Credits

© 2026 PHANTOM CYBER DEFENSE — Made with 💜 by Phantom.  
**PHΛNTOM_0x404**
