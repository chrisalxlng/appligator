# Appligator

Monorepo built with [Vite+](https://viteplus.dev).

## Structure

| Path              | Description                                                     |
| ----------------- | --------------------------------------------------------------- |
| `apps/web`        | Web client: client-side rendered React app with TanStack Router |
| `apps/api`        | Backend: Fastify app with PostgreSQL via Drizzle ORM            |
| `apps/extension`  | Chrome extension to import job ads from the browser             |
| `packages/ui`     | UI components based on Base UI and Tiptap, tokens and Storybook |
| `packages/shared` | Schemas, types and helpers shared between the apps              |
| `tools/release`   | Task that tags the next release                                 |

## Development

The app requires a login via Keycloak. Locally, the Keycloak of the [cl-dev](https://github.com/chrisalxlng/cl-dev) setup must run at http://localhost:8080 with the `appligator-app` client in the `apps` realm. The web app reads its Keycloak settings from `apps/web/.env.development`; the API requires `KEYCLOAK_ISSUER` and `KEYCLOAK_CLIENT_ID`, which `vp run dev` loads from `apps/api/.env.development`. Like `DATABASE_URL`, values set in the environment take precedence and the API fails to start if one is missing.

The web app calls the API directly at `VITE_API_URL` (http://localhost:3001 in development, https://api.appligator.christopherlang.dev in production). The API therefore allows cross-origin requests from the web app's origin, which it requires as `WEB_APP_ORIGIN` (http://localhost:5173 in `apps/api/.env.development`).

`VITE_APP_URL` is the web app's own URL (http://localhost:5173 in development, https://appligator.christopherlang.dev in production). Link previews need it, as they only accept absolute URLs.

The web app stores file attachments in [stash](https://github.com/chrisalxlng/stash) at `VITE_STASH_URL` (http://localhost:3000 in development, run by cl-dev), under the client ID `appligator`. Stash only accepts tokens with its audience, which the `appligator-app` client adds with an audience mapper, and requires the web app's origin in its `ALLOWED_ORIGINS`. The API only stores the IDs, names and types of the files.

The API stores its data in PostgreSQL. Locally, the `appligator-db` database of the cl-dev setup must run at `localhost:5433`. The API requires `DATABASE_URL`; `vp run dev` and the database tasks load it from `apps/api/.env.development`, and a `DATABASE_URL` set in the environment takes precedence. Tests run against an in-memory PostgreSQL ([PGlite](https://pglite.dev)) and need no database.

The API applies pending migrations from `apps/api/drizzle` on startup, before it accepts requests, and doesn't start if one fails. A deployment therefore needs `apps/api/drizzle` next to `apps/api/dist`.

Jobs belong to an application phase, i.e. one search for a job, and applications belong to the phase of their job. A user has at most one active phase. Jobs can only be added, and emails only be assigned, in the active phase. Completing a phase is final: its pending applications get the status "no response", and the API rejects every further change to its jobs and applications with 409.

Users connect their own AI API key (OpenAI, Anthropic, Google or Mistral) on the settings page. The API encrypts these keys with AES-256-GCM using a key derived from `AI_API_KEY_ENCRYPTION_KEY`. `vp run dev` loads the placeholder `dev-only-example-key` from `apps/api/.env.development`; production must set a long random secret instead (e.g. `openssl rand -base64 32`) and keep it stable, because changing it makes stored API keys unreadable. The selectable models come from the [models.dev](https://models.dev) catalog, which the API caches for a day.

Users connect a mailbox via IMAP on the settings page. The API encrypts the passwords with AES-256-GCM using a key derived from `MAIL_CREDENTIAL_ENCRYPTION_KEY`, for which the same rules apply as for `AI_API_KEY_ENCRYPTION_KEY`. It only connects to port 993 with TLS and a valid certificate, and refuses hosts that resolve to a non-public address. For local tests, `MAIL_LOCAL_DEV_PORT` (set in `apps/api/.env.development`) exempts the host `localhost` on that port from both rules, certificate included, so production leaves it unset. A local IMAP server for it, which accepts test emails via SMTP on port 3025:

```bash
docker run --rm -p 3993:3993 -p 3025:3025 -e GREENMAIL_OPTS="-Dgreenmail.setup.test.imaps -Dgreenmail.setup.test.smtp -Dgreenmail.hostname=0.0.0.0 -Dgreenmail.users=bewerbung:secret@example.com -Dgreenmail.users.login=email" greenmail/standalone
```

Once a mailbox is connected, the API checks it every 10 minutes for new emails in its inbox and sent folder, read-only and starting from the moment of connecting; users can also trigger a check on the emails page. The web app asks for the number of emails every 30 seconds, so new ones appear and get announced without a reload. Failed attempts back off up to 6 hours, and repeatedly rejected logins pause the retrieval until the user updates the access. Multiple API instances can run side by side, because each claims an account with a lease. The emails appear on the emails page, from where users assign them to an application or dismiss them; the API deletes all of them after 30 days. New emails are assigned automatically where possible: replies through their `In-Reply-To` and `References` headers, then senders known from exactly one application, with services shared by many companies excluded. If the user consents on the settings page, the AI of the user decides about the rest: confident results create an activity, with the dates the email states, or dismiss the email, unsure ones become a suggestion. Users can also have a single email looked at again from the assignment popover, including a dismissed one. The email is untrusted input, so the model only answers with a structured result that is checked against the user's applications, and automatic activities don't change the details of an application. A separate table remembers assigned message IDs beyond the 30 days, to still recognize replies. File attachments of emails aren't imported yet, because stash only accepts tokens of a logged-in user.

Everyone can try the app with a shared Keycloak account, whose tokens have the claim `is_demo`. The API keeps the data of each login session apart by using the session ID (`sid`) of the token as the user ID, and fills a new session with demo data in the language of the browser, with dates relative to the current day (`apps/api/src/demo`). It deletes this data after 24 hours and keeps at most 100 sessions. Routes that store access data or call an external service respond to demo users with 403 (`blockedInDemo` in the route config), and so does creating more records than `demoLimits` in `packages/shared` allows (`createsInDemo`). File attachments are the exception: stash only knows the shared account, so it limits their number and deletes them itself.

With `API_DOCS=true` (set in `apps/api/.env.development`), the API serves its OpenAPI document and a Swagger UI at http://localhost:3001/docs, generated from the Zod schemas of the routes. The `Authorize` button logs in via Keycloak, which requires `http://localhost:3001/docs/static/oauth2-redirect.html` as a redirect URI of the `appligator-app` client (set up by cl-dev in development). Production leaves `API_DOCS` unset.

- Install dependencies:

```bash
vp install
```

- Generate a migration in `apps/api/drizzle` after changing the schema in `apps/api/src/db/schema.ts`; the API applies it on its next start:

```bash
vp run @appligator/api#db:generate
```

- Start the web app (http://localhost:5173) and the API (http://localhost:3001):

```bash
vp run dev
```

- Start Storybook (http://localhost:6006):

```bash
vp run storybook
```

- Format, lint, type check, test and build everything:

```bash
vp run ready
```

## Deployment

The [cl-dev](https://github.com/chrisalxlng/cl-dev) setup runs the web app and the API in production from the images `ghcr.io/chrisalxlng/appligator-web` and `ghcr.io/chrisalxlng/appligator-api`. Both are built from the `Dockerfile` in the root (targets `web` and `api`):

- `web` serves the build of the web app with nginx. Its URLs come from `apps/web/.env.production` at build time.
- `api` listens on port 3000, applies the migrations on startup and requires `DATABASE_URL`, `KEYCLOAK_ISSUER`, `KEYCLOAK_CLIENT_ID`, `WEB_APP_ORIGIN`, `AI_API_KEY_ENCRYPTION_KEY` and `MAIL_CREDENTIAL_ENCRYPTION_KEY`.

The version tag is the only source of the version: the web app and the extension read it from `VITE_APP_VERSION` at build time, which is `0.0.0` in development, as are the versions in the `package.json` files. Pushing a tag like `v1.2.3` runs the release workflow: it checks and tests everything, pushes both images for `linux/amd64` and `linux/arm64` tagged with the version tag (e.g. `v1.2.3`) and `latest`, and creates a GitHub release with the extension package.

- Release the current `origin/master`: the task raises the major, minor or patch version of the latest tag, asks for confirmation, then creates and pushes the tag:

```bash
vp run release minor
```

## Chrome extension

The extension submits the job ad in the active tab to the API (`POST /ai/job-import`). The API reduces the page to the job ad (the schema.org `JobPosting` data if the page has one, otherwise numbered text blocks of which the AI picks the job ad), lets the AI extract the job and creates it. Pages can be several megabytes, so a reverse proxy in front of the API must accept request bodies of up to 20 MB on this route (and up to 4 MB on the routes that save activities with email attachments). Users log in with the `appligator-app` Keycloak client, which must allow the redirect URI `chrome-extension://ikefecjehkhnchneifagjlnepkmikdan/auth-callback.html`. The `key` in the manifest (`apps/extension/vite.config.ts`) pins this extension ID for every installation.

The extension reads its URLs from `apps/extension/.env.development` (`vp run @appligator/extension#dev`, local web app, API and Keycloak) or `.env.production` (`vp run @appligator/extension#build` and `#zip`).

- Build the extension into `apps/extension/dist` and rebuild it on every change:

```bash
vp run @appligator/extension#dev
```

- Package the production build as `apps/extension/appligator-extension.zip`:

```bash
vp run @appligator/extension#zip
```

### Installation

The extension is not published in the Chrome Web Store. To install it in Chrome (or Edge, Brave and other Chromium browsers):

1. Download `appligator-extension.zip` from the latest [GitHub release](https://github.com/chrisalxlng/appligator/releases/latest) and unzip it into a folder that stays in place, as the browser loads the extension from there.
2. Open `chrome://extensions` and turn on **Developer mode** in the top right corner.
3. Click **Load unpacked** and select the unzipped folder (or `apps/extension/dist` during development).
4. Pin Appligator via the puzzle icon in the toolbar, click it and log in.

For an update, replace the folder's content with the new version and click the reload icon of Appligator on `chrome://extensions`.
