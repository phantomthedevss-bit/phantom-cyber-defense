# Security policy

Report security concerns privately to the repository owner. Do not publish credentials, API keys, personal information or live incident evidence in public issues.

## Scope

The application is designed for defensive learning and public-data lookups. It does not provide arbitrary server-side URL fetches, shell access, port scanning, exploit execution, credential attacks or malware handling.

## Deployment checklist

- Set HTTPS-only custom domains and keep dependencies patched.
- Configure Supabase RLS before enabling database-backed features.
- Keep Gemini and service-role credentials in server-only Vercel environment variables.
- Add rate limiting / abuse monitoring at the edge for public API routes before exposing at scale.
- Configure provider quotas and monitor external API usage.
- Keep private evidence out of browser localStorage.
- Deploy any future active assessment worker in isolated infrastructure with egress allowlists, ownership proof, resource quotas and audit logs.
