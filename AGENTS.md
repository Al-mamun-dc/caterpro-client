<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Commands

- `npm run dev` / `build` / `start`; `npm run lint` (eslint); `npm run typecheck` (`tsc --noEmit`); `npm run format` (prettier `--write` on `**/*.{ts,tsx}` only). No test framework or CI workflows are configured.
- `.prettierrc`: `semi: false`, `printWidth: 80`, `endOfLine: lf`, `prettier-plugin-tailwindcss` with `tailwindStylesheet: app/globals.css` and `cn`/`cva` class sorting — prefer `npm run format` over hand-formatting TSX.

## Auth / MongoDB

- `.env*` is gitignored and the local `.env` is empty. Better Auth expects `BETTER_AUTH_SECRET` (>= 32 chars; required in production) and `BETTER_AUTH_URL`; `lib/auth-client.ts` reads `BETTER_AUTH_URL`, and `lib/auth.ts` needs a MongoDB URI for `new MongoClient(...)`.
- `app/api/auth/[...all]/route.ts` is the only auth endpoint (`toNextJsHandler(auth)`); `lib/auth.ts` wires `@better-auth/mongo-adapter` with `emailAndPassword.enabled: true` and `client.db()` (database name comes from the URI).
- `lib/auth-client.ts` exports a single `authClient` (with `baseURL: process.env.BETTER_AUTH_URL` and `inferAdditionalFields<typeof auth>()`) plus `signIn`, `signUp`, `useSession`, `signOut` destructured from that same client.
- `lib/auth.ts` passes `process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/caterpro"` to `new MongoClient(...)`; Google OAuth is enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. New users always get `role: "Customer"` (non-input field + create hook).

## UI / shadcn setup

- `components.json` uses the `base-nova` shadcn style with `@base-ui/react` primitives (not Radix), `lucide` icons, `rsc: true`; add UI with `npx shadcn@latest add <name>`.
- Tailwind v4 CSS-first: no `tailwind.config.*`; tokens live in `app/globals.css` (`@import "shadcn/tailwind.css"` + `@theme inline`). Dark mode uses the `.dark` class via `next-themes` in `components/theme-provider.tsx`.
- `@/*` resolves to the repo root; `lib/utils.ts` just re-exports `cn` from the `cn` npm package (no local clsx/tailwind-merge helper).
- `CLAUDE.md` is only `@AGENTS.md`. Keep the two managed Next.js blocks above verbatim; `next dev` rewrites them.
