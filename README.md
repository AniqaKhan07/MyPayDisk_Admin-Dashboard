# MyPayDesk — Owner Dashboard

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · lucide-react.

```bash
npm run dev          # http://localhost:3000 → redirects to /owner/dashboard
npx tsc --noEmit     # type check
npm run lint
npm run build
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/app/(auth)/owner/` | Login and password reset (split brand-panel layout, no sidebar) |
| `src/app/(owner)/owner/` | All Owner screens, wrapped in the sidebar + header shell |
| `src/components/owner/layout/` | Sidebar, utility header, breadcrumbs, page header |
| `src/components/owner/shared/` | Placeholder panel, detail tabs/shell, state views, modal, stat card |
| `src/components/owner/<feature>/` | Feature-specific pieces |
| `src/config/owner-nav.ts` | Sidebar items, breadcrumb labels, detail-page tabs |
| `src/config/figma-frames.ts` | Figma frame (name + node ID) for every screen |
| `src/types/owner.ts` | Shared types |

Every unbuilt screen renders a `PlaceholderPanel` that links to its source frame in Figma.

## Cache Components notes

`cacheComponents` is on, so route `params` and `usePathname()` are request-time data on dynamic routes.
Read them inside `<Suspense>` — see `RecordIdLabel`, `DetailTabs`, `SidebarNav` and `Breadcrumbs` for the pattern.
Otherwise `next build` fails with "Uncached data was accessed outside of `<Suspense>`".
