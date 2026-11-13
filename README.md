# Wishlist

A personal wishlist app. Users sign in with Google, keep several lists (for example "Travel" or "Birthday"), and add items to each list with a name, description, link, price, priority, and purchased state.

The app is built with Next.js (App Router), React 19, styled-components, and Supabase (Postgres, auth, and client SDK). It is deployed to Netlify.

## Contents

- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Supabase](#supabase)
  - [Client setup](#client-setup)
  - [Authentication](#authentication)
  - [Data model](#data-model)
  - [CRUD operations](#crud-operations)
- [Next.js](#nextjs)
  - [Routes](#routes)
  - [Server rendering](#server-rendering)
  - [Client components](#client-components)
  - [Configuration](#configuration)
- [Deployment](#deployment)
- [Known issues](#known-issues)
- [Todos](#todos)

## Getting started

Requirements: Node.js 20 or newer, npm, and access to a Supabase project.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` in the project root:

   ```bash
   NEXT_PUBLIC_DATABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_KEY=<supabase-key>
   ```

   See [Environment variables](#environment-variables).

3. Start the dev server on port 3000:

   ```bash
   npm run dev
   ```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | `next dev -p 3000`, development server with hot reload |
| `npm run build` | `next build`, production build (also type checks) |
| `npm start` | `next start -p 3000`, serves the production build (run `build` first) |

### Environment variables

| Name | Used in | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_DATABASE_URL` | `src/utilities/supabase.ts` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_KEY` | `src/utilities/supabase.ts` | Supabase API key. Anything prefixed `NEXT_PUBLIC_` is bundled into browser JavaScript, so this key is public. It must be the anon key, not the service-role key. See [Known issues](#known-issues). |

`.env` is gitignored. Set the same variables in the Netlify site settings for deployed builds.

## Project structure

```
src/
  app/                      Next.js App Router: routes, layouts, route handlers
    layout.tsx              Root layout: metadata, global styles, TopBar, main wrapper
    page.tsx                /  (home, list of lists)
    lists/[list]/
      page.tsx              /lists/:id  (one list and its items)
      not-found.tsx         Shown when the list id does not exist
    set-login-state/
      page.tsx              /set-login-state  (client page, OAuth token handoff)
    api/login/route.ts      POST /api/login  (sets the sbat cookie)
    logout/route.ts         GET /logout  (clears the sbat cookie)
  components/               React components (all marked 'use client')
    StyledComponentsRegistry.tsx  styled-components SSR style collection
    TopBar.tsx, AuthWidget.tsx    Header and login/logout UI
    ListMenu.tsx              Home page: lists, add/edit/delete list
    ListView.tsx              List page: items, sort, add/edit/delete item, priority
    ListViewItemForm.tsx      Item form used in the side pane
    types.ts                  Shared TypeScript types
    store.tsx                 React context and reducer (logged-in flag, priority changes)
    ...                       Layout primitives (Layout*), buttons, modal, icons (SVG*)
  styles/                     Global SCSS (settings, resets, utilities)
  utilities/
    supabase.ts               Supabase client
    vars.ts                   Shared constants: sort/filter options, priority map
public/                       Static assets (favicons, manifest.json)
next.config.mjs               Next.js config
netlify.toml                  Netlify build and dev settings
```

## Supabase

Supabase provides the Postgres database, Google OAuth, and the JavaScript SDK (`@supabase/supabase-js`). The app talks to Supabase in two places:

- **Browser:** client components import the shared client and run queries directly (CRUD and sign-in).
- **Server:** Server Components in `src/app` run the same client to read data before rendering. Route handlers use it only for the login cookie.

### Client setup

`src/utilities/supabase.ts` creates one client and exports it as the default:

```ts
const supabase = createClient(url, key, {
  auth: { persistSession: typeof window !== 'undefined' },
});
```

- `persistSession` is `true` in the browser, so the session is stored in `localStorage` by the SDK and survives reloads.
- On the server it is `false`, so no session is stored on the shared module-level client. Server code reads only public data (the anon role plus row-level security). Never call `auth.setSession` on this shared client on the server, because the session would leak between requests.

### Authentication

Sign-in uses Google OAuth through Supabase.

**Login flow**

1. The user clicks the sign-in control in `AuthWidget.tsx`. It calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/` } })`.
2. Google redirects back to Supabase, which redirects to the app with the tokens in the URL hash (`#access_token=…&refresh_token=…&expires_in=…`).
3. The browser SDK picks up the hash and stores the session in `localStorage`. Components read it with `supabase.auth.getSession()`. `AuthWidget`, `ListMenu`, and `ListView` each call this in a `useEffect` to show the logged-in state and to decide what to render.
4. Server-side handoff (optional, for a `sbat` cookie): `app/set-login-state/page.tsx` reads the tokens from the hash and POSTs them to `/api/login`. `app/api/login/route.ts` validates `access_token` and sets the cookie:

   | Attribute | Value |
   | --- | --- |
   | Name | `sbat` |
   | Value | Supabase access token |
   | `path` | `/` |
   | `httpOnly` | `true` (not readable from JavaScript) |
   | `secure` | `true` in production |
   | `sameSite` | `lax` |
   | `maxAge` | `expires_in` from the request, default 3600 |

   Then the page sends the user to `/`.

   The current OAuth redirect goes to `/`, not `/set-login-state`, so this handoff runs only if the Supabase redirect allow-list and `redirectTo` point at `/set-login-state`. Nothing in `src/` reads the `sbat` cookie yet. It is in place for future server-side auth checks.

**Logout**

- `AuthWidget` calls `supabase.auth.signOut()` (clears `localStorage`), then `window.location.href = '/'`.
- `GET /logout` (`app/logout/route.ts`) deletes the `sbat` cookie and redirects to `/`. It is not linked from the UI.

### Data model

The schema is inferred from the queries and TypeScript types in the code. Check it against the Supabase dashboard.

**`lists`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | number (PK) | Used in `/lists/:id` |
| `list_name` | text | |

**`list_items`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | number (PK) | |
| `list_id` | number (FK to `lists.id`) | Required when inserting |
| `list_item_name` | text | Required |
| `list_item_description` | text, nullable | |
| `list_item_url` | text, nullable | Link button is hidden when empty |
| `list_item_price` | number, nullable | |
| `list_item_is_priority` | boolean | `true` = high priority |
| `list_item_is_purchased` | boolean | Purchased items are hidden from the main list |

The home query embeds items in their lists: `select('*, list_items ( * )')`. This requires the foreign key `list_items.list_id → lists.id`.

### CRUD operations

All writes run from the browser with the shared client. Access control depends on Row Level Security (RLS) policies in Supabase. See [Known issues](#known-issues).

**Lists** (`ListMenu.tsx`, home page)

| Operation | Call | Where |
| --- | --- | --- |
| Read | `supabase.from('lists').select('*, list_items ( * )')` | `app/page.tsx` (server), passed to `ListMenu` as `lists_server_side` |
| Create | `.from('lists').insert([{ list_name }]).select()` | `ListMenu.addList` |
| Update name | `.from('lists').update({ list_name }).eq('id', id)` | `ListMenu.editList` |
| Delete | `.from('lists').delete().eq('id', id)` | `ListMenu.deleteList` |

**List items** (`ListView.tsx`, `/lists/:id` page)

| Operation | Call | Where |
| --- | --- | --- |
| Read | `.from('lists').select('*, list_items ( * )').eq('id', id).single()` | `app/lists/[list]/page.tsx` (server). Missing list returns `notFound()`. |
| Create | `.from('list_items').insert(formData).select()` | `ListView.addListItemSubmit`. `list_id` is required. Returned row is prepended to local state. |
| Update | `.from('list_items').update(formData).eq('id', id)` | `ListView.editListItemSubmit`, from the edit side pane |
| Priority toggle | `.from('list_items').update({ list_item_is_priority }).eq('id', id)` | `ListView.handlePriorityChange`. Local state updates first, then the write runs. |
| Delete | `.from('list_items').delete().eq('id', id)` | `ListView.deleteListItem`, after confirm modal |

Client state is updated after each successful write, so the page does not re-fetch. Errors are logged with `console.error` and are not shown to the user.

Sorting and filtering happen in memory on `list_items` in `ListView` (see `sortHandler`). They do not change the query.

## Next.js

### Routes

| URL | File | Rendering | Purpose |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | Server, per request (`force-dynamic`) | Lists all lists with their items |
| `/lists/:list` | `src/app/lists/[list]/page.tsx` | Server, per request (`force-dynamic`) | One list. Unknown id renders `not-found.tsx`. |
| `/set-login-state` | `src/app/set-login-state/page.tsx` | Client (`'use client'`) | Reads OAuth tokens from the hash and calls `/api/login` |
| `POST /api/login` | `src/app/api/login/route.ts` | Route handler | Sets the `sbat` cookie |
| `GET /logout` | `src/app/logout/route.ts` | Route handler | Clears the `sbat` cookie and redirects to `/` |

`params` is a Promise in Next.js 15 and later, so the list page uses `const { list } = await params`.

### Server rendering

- `src/app/layout.tsx` is a Server Component. It sets `<html>` and `<body>`, exports `metadata` and `viewport`, imports the global SCSS (`@/styles/index.scss`), and wraps everything in `StyledComponentsRegistry`.
- `export const dynamic = 'force-dynamic'` on `/` and `/lists/[list]` makes each request render on the server with fresh data. Without it, Next would prerender these pages once at build time.
- Pages call Supabase directly with `await`. The results are plain JSON and are passed to client components as props:

  ```tsx
  // src/app/page.tsx (Server Component)
  const { data: lists } = await supabase.from('lists').select(`*, list_items ( * )`);
  return <ListMenu lists_server_side={lists ?? []} />;
  ```

  Props passed from a Server Component to a Client Component must be serializable (no functions, class instances, or `Date` objects).
- `StyledComponentsRegistry` collects styled-components CSS during SSR and injects it into the HTML stream, so there is no flash of unstyled content. On the client it passes children through unchanged.

### Client components

- Every file in `src/components/` starts with `'use client'`. They use hooks, refs, `window`, and the browser Supabase client, so they must run in the browser. They are still pre-rendered on the server for the first HTML response.
- Data flow: a server page fetches data → passes it as props → the client component copies it into `useState` → user actions update state and write to Supabase. Props are the initial state only.
- Don't read `localStorage`, `window`, or `document` during render. Put it in `useEffect`. Supabase's session is read in `useEffect` for this reason.
- Client-side navigation: use `next/link` (as `TopBar` does) for internal links. Plain `<a href>` causes a full page load.

### Configuration

- **`next.config.mjs`**: enables `compiler.styledComponents`, which adds SSR-friendly class names and display names for styled-components.
- **`tsconfig.json`**: `moduleResolution: bundler`, the `next` TypeScript plugin, and the `@/*` → `src/*` path alias. Next.js updates this file automatically on first run.
- **Path alias**: `@/components/ListView`, `@/utilities/supabase`, `@/styles/index.scss`.
- **Styling**: global SCSS is imported in `app/layout.tsx`. Component styles use styled-components. CSS custom properties (`--s1`…`--s12`, `--gutter`, `--bp-40`) come from the SCSS settings and are used in both.
- **`netlify.toml`**: `npm run build` for production. `netlify dev` uses `npm run dev` on port 3000.

## Deployment

The site is deployed to Netlify. Netlify detects Next.js and deploys it with its Next.js runtime (no adapter needed).

1. Set `NEXT_PUBLIC_DATABASE_URL` and `NEXT_PUBLIC_SUPABASE_KEY` in the Netlify site's environment variables.
2. Push to the connected branch. Netlify runs `npm run build` (from `netlify.toml`).
3. In Supabase, add the deployed origin to Auth → URL Configuration (Site URL and Redirect URLs).

## Known issues

- **Public key (security):** `NEXT_PUBLIC_SUPABASE_KEY` is sent to every browser. If it is the service-role key, every visitor can read and modify all data. Use the anon key and rely on RLS. Make sure each table has policies for the operations above.
- **Purchased checkbox:** `ListViewItemForm.tsx` sets `list_item_is_purchased: Boolean(e.target.value)`. A checkbox's `value` is always `"on"`, so the flag is `true` even when unchecked. Use `e.target.checked`.
- **Errors are silent:** failed writes only log to the console.
- **`sbat` cookie is unused:** it is set on login and cleared on logout, but no server code reads it.
- **OAuth redirect target:** see [Authentication](#authentication). Confirm the redirect and allow-list match the intended flow.
- **`ListViewFilterSort.tsx`** is not rendered anywhere. Remove it or wire it in.

## Todos

- Sidebar
  - fixed and scrollable
  - add gradient to price button
  - make price button shiny like the logo, on hover, the "shine" shifts slightly, maybe expands slightly?
- make sidebar fixed and scrollable (add gradient)
- (low priority) animated sorting / filtering (try isotope)
- limit number of characters in title
- limit number of characters in info window

CRUD todos:
- Lists
  - Add List
  - Delete List
  - Update List name
- List Item
  - Add List Item
  - Delete List item
  - Update list item
    - name
    - url
    - priority
    - price
    - description

### Complete
- ~~add default for priority and needs~~
- ~~filter out $ sign~~
- ~~make url optional, hide button if not present~~
- ~~set required fields~~
- ~~Add price field~~
- ~~row card design: https://dribbble.com/shots/18115059-LaunchPad-Todo~~
- ~~default sort will go by index value~~
- ~~remove netlify function~~
- ~~add image field~~

Future idea: (maybe just codepen?): have new item input name placeholder pull from Favorite Things lyrics
