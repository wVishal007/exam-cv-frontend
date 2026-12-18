# Frontend — integration notes

## Run it

```bash
npm install
cp .env.example .env      # set VITE_API_BASE_URL to your FastAPI server
npm run dev               # http://localhost:5173
```

`VITE_API_BASE_URL` is baked in at **build** time, not read at runtime.

| Script | Does |
|--------|------|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | `tsc -b && vite build` → `dist/` |
| `npm run lint` | `eslint .` |
| `npm run test` | Vitest run (once) |
| `npm run test:watch` | Vitest watch mode |
| `npm run preview` | Serves the built `dist/` locally |

There is no `typecheck` script — type checking is the first half of `npm run
build`. Tests live in `tests/`, run under Vitest + jsdom + Testing Library, and
are outside the `tsc -b` graph (not type-checked by the build).

> ### ⚠️ `app.py` serves `frontend/dist`
>
> The backend mounts the **built** bundle at `/`:
>
> ```python
> app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="frontend")
> ```
>
> So if you open `http://127.0.0.1:8000` you are looking at the last
> `npm run build`, **not** the Vite dev server. Editing `src/` and refreshing
> that page shows no change until you rebuild. `npm run dev` (port 5173) is a
> separate origin and does hot-reload; it talks to the same API through
> `VITE_API_BASE_URL`, and CORS already allows `localhost:5173` / `127.0.0.1:5173`.

## The layering rule

```
pages/  →  hooks/  →  api/  →  lib/axios
```

Components never import from `api/` directly; they use the React Query hooks in
`src/hooks/useResume.ts`. `src/api/` is the **only** place that knows a URL or a
request body shape, and `src/types/index.ts` is the only place that mirrors a
response shape. Keep them in step with the backend.

### Response shapes the API actually returns

```jsonc
// POST /analyze_resume
{
  "resume_id": 12,
  "ats_score": 88,
  "feedback": "...",
  "suggestions": "...",
  "job_vs_resume_analysis": "...",   // STRING of prose, not an object
  "analysis_match_score": 69         // top-level sibling, not nested
}
```

`POST /rewrite_resume` returns the same object plus
`new_resume_id`, `pdf_url`, and `preview_img_url`.

Two traps this file exists to prevent:

1. **`job_vs_resume_analysis` is a string.** The analyzer's Pydantic model nests
   `{analysis_match_score, job_analysis_feed_back}`, but `graphs/nodes.py`
   flattens it. Reading `.analysis_match_score` off it yields `undefined`, which
   rendered a permanently blank score gauge.
2. **Download by generated id, not source id.** `api/resume.ts`
   (`getGeneratedResumePdf(newResumeId: number)`) sends
   `GET /generated-rewrites/{newResumeId}/pdf` with `responseType: "blob"`. The
   backend queries `generated_resumes.new_resume_id` and joins `resumes` to
   enforce `user_id`, so each History card downloads its own PDF. The older
   `GET /generated-resumes/{resume_id}/pdf` route still exists for deployed
   clients, but it returns the newest render for that source and must not be
   used by new code.

### Endpoints the frontend calls

| Endpoint | Status |
|----------|--------|
| `POST /add/user`, `POST /login/user`, `GET /my/profile` | implemented |
| `POST /analyze_resume`, `POST /rewrite_resume` | implemented |
| `GET /templates` | implemented — `{template_id, preview_img, name}` on the Landing gallery |
| `GET /generated-rewrites/{new_resume_id}/pdf` | implemented; canonical download |
| `GET /generated-resumes/{resume_id}/pdf` | deprecated compatibility alias |
| `GET /analysis-history` | implemented — analysis rows on the History page |
| `GET /rewrite-history` | implemented — rewrite rows on the History page |

`GET /my/profile` returns `{ "user_id": <int> }` only — no name, no email. The
navbar account menu labels the session as `user #<id>` for this reason.

## Auth

Tokens live in `localStorage` (`access_token`, `refresh_token`) and are attached
to every request by the axios interceptor in `src/lib/axios.ts`. `AuthContext`
derives `isAuthenticated` from the token plus the absence of a 401.

**There is a refresh flow.** A background 401 is retried once after `POST
/auth/refresh`:

1. The axios interceptor refreshes the access token and replays the original
   request. Auth requests and already-retried requests are excluded.
2. If refresh fails, tokens are cleared and `window` event `auth:unauthorized`
   is dispatched (suppressed for `POST /login/user` and `POST /add/user`, whose
   401s mean bad credentials).
3. `AuthContext` hears the event, drops the account-scoped query cache
   (`["profile"]`, `["analysis-history"]`, `["rewrite-history"]`,
   `["templates"]` — keys centralised in `src/lib/accountData.ts`), flips to
   signed-out, and redirects to `/login` with `state.reason = "expired"` so the
   login page shows a "your session expired" banner.
4. After sign-in you land wherever you were headed: `Login` trusts
   `location.state.from` when it is an internal path (e.g. `/app/rewrite`),
   otherwise it defaults to `/app/analyze`. Register routes to `/login` with
   `state.registered = true` to show a success note.

Route guarding: `RequireAuth` wraps `/app/*` (loading skeleton → redirect to
`/login`), and `RedirectIfAuthed` keeps signed-in users off `/login` and
`/register`. `/privacy`, `/terms`, and `/contact` are fully public and are
linked from the footer, so the legal pages appear on both the landing page and
the `/app` layout.

## Errors

`getErrorMessage(error, fallback)` in `src/lib/axios.ts` unwraps FastAPI's
`detail` (both the string and the 422 `detail[]` form) and, because the PDF
request uses `responseType: "blob"`, parses the error body out of the Blob first.
Use it instead of a hardcoded string whenever you need to show a failure.

## Tests

`npm run test` runs Vitest (jsdom). Suites: route guards, login/register flows,
the auth-expiry purge, the landing page (incl. /templates data + authed CTA + the
AI section + the sample-report preview), the legal/contact pages (incl. footer
links), a form-context-aware `getErrorMessage`, and `useGeneratedResumePdf`.
Tests assert semantics, roles, and copy — never class names — so restyling the
design system does not break them.

- `tests/testUtils.tsx` — `renderApp` wraps a component in the full provider
  stack (fresh `QueryClient` with `retry: false`, `ThemeProvider`,
  `MemoryRouter` seeded with `route`/`state`, `AuthProvider`) and returns the
  client for cache assertions; `makeAxiosError` builds a shaped `AxiosError`.
- `tests/probes.tsx` — `LocationProbe`/`StateProbe` render `location.pathname`
  and `location.state` so navigation can be asserted.
- The `@/api/*` modules are `vi.mock`ed per suite; components keep making real
  React Query calls against the mocked api layer, so hooks, keys, and effects
  are exercised for real.
- Note: `@testing-library/dom` matchers such as `toHaveTextContent` are used
  with vitest's default globals disabled — import `describe/it/expect` from
  `"vitest"` in each suite (the eslint config exposes no vitest globals).

## Where things live

- `src/context/` — Auth (tokens, expiry event, cache purge) and Theme
  (light/dark, persisted + system-aware)
- `src/components/guards/` — `RequireAuth`, `RedirectIfAuthed`
- `src/components/layout/` — `AppLayout`, `Navbar`, `MobileNav` (Sheet),
  `PublicHeader`, `Footer`, `PageHeader` (title + actions slot), `LegalLayout`,
  `SkipToContent`
- `src/components/rewrite/` — `UploadStep`, `TemplatePicker` (accessible
  radiogroup), `ResultPanel`
- `src/components/auth/` — `AuthShell` shared by Login/Register; composes
  `PublicHeader` + `Footer` around a split brand-panel/form layout
- `src/components/ui/` — Button, Card, Input, Textarea, PasswordInput, Label,
  Badge, Skeleton, Separator, Tabs, DropdownMenu, Dialog, Sheet, Table,
  ThemeToggle, FileDropzone, ScoreGauge, CopyButton, EmptyState, InlineMessage,
  LongTaskProgress

## Known lint debt

`npm run lint` is green except for two accepted
`react-refresh/only-export-components` errors on the hook exports in
`src/context/AuthContext.tsx` (`useAuth`) and `src/context/ThemeContext.tsx`
(`useTheme`). Do not add more; fix these by extracting the hooks to their own
files when convenient.

## Design

Warm editorial voice with a "soft but defined" surface: serif headings, mono for
scores, soft extruded panels — but controls and panels now carry a **hairline
border**, because a same-colour surface plus shadow tops out around 1.2:1 and
fails WCAG 1.4.11 (3:1 for non-text UI). Soft shadows stay; they support the
boundary instead of being the only thing defining it. Tokens, shadow utilities,
and keyframes live in `src/index.css`.

### Why the border

The old pure-neumorphism look relied on `--color-surface === --color-paper` with
zero fill contrast, so only the shadow edge separated a card from the page. The
shadow's lightest edge measures ~1.05–1.36:1 — invisible to anyone who needs the
3:1 minimum. The fix is a second line token:

- `--color-line` — decorative hairline dividers only (unchanged).
- `--color-line-strong` — the boundary of anything you can **type into or click**:
  `#928b7b` light (3.22:1 on paper), `#69707f` dark (3.64:1 on paper). Use it at
  **full opacity** for controls. Blending it (/70 → ~2.1–2.4:1) drops below 3:1,
  so `/50`–`/60` is only for decorative panel edges, never controls.

### Tokens added this pass

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| `--color-surface-raised` | `#ffffff` | `#1b1e24` | `--card` / `--popover` (panels lift off paper) |
| `--color-surface-sunken` | `#f2f0e9` | `#0f1114` | inputs, table heads, empty/error insets |
| `--color-ink-muted` | `#67675f` | `#9a9a94` | secondary text (≥ 5:1 on paper/sunken/raised) |
| `--color-line-strong` | `#928b7b` | `#69707f` | control boundaries (≥ 3:1) |
| `--muted` (semantic fill) | `#efece3` | `#1f232b` | hover/active fills, tab-track |

`--color-accent` stays out of `@theme inline` (its light literal `#1f6d57` is
emitted directly); every `bg-accent` / `text-accent` is paired with a
`dark:*-dark` variant.

### Soft shadow utilities

Registered with `@utility` so Tailwind variants work:

- `.soft` / `.soft-sm` — raised panels; `.soft-raised` is the tighter card lift
  (`3px 3px 8px -3px` + highlight) — the shadow supports, the border defines.
- `.soft-hover` — the hover lift; pair with `hover:soft-hover` + `transition-all`.
- `.soft-inset` / `.soft-inset-sm` — pressed (inputs, active buttons, `active:`).
- `.soft-band` — a subtle full-width band (landing "how it works" band).

### Primitives added

- `Tabs` — dependency-free WAI-ARIA `tablist`/`tab`/`tabpanel` with roving
  tabindex and arrow/Home/End keys (the report sections). Do not pull in
  `@radix-ui/react-tabs`.
- `CopyButton` — clipboard copy with a self-resetting "Copied" state; fails
  quietly when the clipboard is blocked.
- `EmptyState` — the inset dashed placeholder (History, templates, report panel).
- `InlineMessage` — inline status/error (`error` = `role="alert"`, others
  `role="status"`), optional trailing action.
- `LongTaskProgress` — indeterminate bar + a stage label that advances on a
  timer for multi-second jobs (analysis, PDF compile); `role="progressbar"` with
  `aria-valuetext`.
- `PasswordInput` — password field with a show/hide toggle (Login/Register).

### Conventions to keep

- **Panels**: `soft-raised rounded-xl border border-line-strong/60 bg-card`
  (`Card`). Decorative /60 is intentional — see "Why the border".
- **Inputs / textareas**: `soft-inset border border-line-strong bg-surface-sunken`
  with `focus:border-accent` on top of the global focus ring. `FileDropzone` uses
  a visible `border-dashed border-line-strong` (becomes `border-solid border-accent`
  while dragging).
- **Never `outline-none` on an input or a focusable menu item.** It beats the
  global `:focus-visible` ring on specificity. Menu items instead highlight via
  Radix state — `data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent
  data-[highlighted]:ring-1 data-[highlighted]:ring-inset data-[highlighted]:ring-accent`.
- **Status is never colour alone** (WCAG 1.4.1): `ScoreGauge` derives a word
  (Strong ≥ 80 / Good 60–79 / Needs work < 60), renders it, and folds it into the
  `aria-label`; the gauge colour reinforces, it doesn't carry the meaning.
- **Use theme tokens**, not raw Tailwind palette values. Raw `gray-*` reads cool
  against the warm paper palette. (Overlays `bg-ink/40` / `dark:bg-black/60` and
  the image-hover `bg-black/5` scrim are the deliberate exceptions.)
- **Inside a `Card`, don't override the background** with `dark:bg-paper-dark` —
  `Card` is `bg-card` (raised), and swapping it breaks the soft shadow.
- **Layout widths**: `AppLayout`, `Navbar`, `Footer`, and `PublicHeader` all use
  `max-w-6xl`; `PageHeader` `h1` is `text-2xl sm:text-3xl`; legal prose caps at
  `max-w-[68ch]`.
- **The template picker** is a single-select group: `role="radiogroup"` +
  `role="radio"` / `aria-checked`, roving `tabIndex`, arrow-key navigation, and
  `aria-label` (never a dangling `aria-labelledby`). Selected =
  `soft-inset-sm ring-2 ring-accent/30`.
- **`Button` with `asChild`** renders a single child through Radix `Slot`. Do not
  combine `loading` with `asChild`.
- **Empty / error / message states** use `EmptyState` / `InlineMessage`, not a
  bespoke dashed box.
- Keyframes in `index.css` are referenced with Tailwind's arbitrary
  `animate-[...]` syntax: `fadeIn` (entrances), `nudge` (looping arrows toward the
  hero CTA), `halo` (breathing glow behind the primary CTA), `indeterminate`
  (`LongTaskProgress`), plus dialog `contentIn`/`contentOut` and overlay
  `overlayIn`/`overlayOut`. All decorative motion is `aria-hidden`, and the global
  `prefers-reduced-motion: reduce` block zeroes animation/transition durations.