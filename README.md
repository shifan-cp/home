# Shifan C P

[Visit the homepage](https://home.olog2n.workers.dev/) to browse my personal and team projects or send me a message.

The site uses plain HTML, CSS and JavaScript. Cloudflare Workers serves the static files and handles the contact form. There is no frontend build step.

## Run locally

Use Node.js 22 or 24 with npm. From the repository root, run:

    npm ci
    npm run dev

Open the localhost URL printed by Wrangler. Opening public/index.html directly gives a static preview with a link to the live form.

For local form testing, create an untracked file named .dev.vars containing the following [Cloudflare test secret](https://developers.cloudflare.com/turnstile/troubleshooting/testing/):

    TURNSTILE_SECRET=1x0000000000000000000000000000000AA

Restart Wrangler after changing this file. Use localhost or 127.0.0.1. Local development uses a test widget and local KV storage. Never deploy the test credentials.

## Update and check the site

- Edit public/index.html for the bio, project cards and contact links.
- Edit public/style.css for layout and public/landscape.js for the canvas illustration.
- public/motion.js handles transitions, previews, Turnstile and form submission.
- public/_headers sets the Content Security Policy and other browser protections for static responses.
- Run `node --test worker.test.mjs` to test verification and storage with mocked services.
- Run `npm run deploy -- --dry-run` to check the Worker bundle.

## Messages

POST /message checks the origin, payload size, fields, honeypot and rate limit. The Worker verifies the Turnstile token, hostname and contact action with [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) before writing to KV.

Read messages in the Cloudflare dashboard under Workers KV, namespace **shifan-home-inbox**. Each entry contains the submission time, name, email, optional phone, subject and message. Entries expire after 90 days. The site has no inbox read endpoint or email forwarding. The footer email link opens the visitor's email app.

## Deploy

For the existing site, sign in to the correct Cloudflare account with `npx wrangler login`, check it with `npx wrangler whoami`, then run `npm run deploy`. A Git push alone does not deploy the Worker.

For a separate installation:

1. Choose a Worker name in wrangler.toml. Create a namespace with `npx wrangler kv namespace create my-inbox` and put its ID in the INBOX binding. Choose a separate rate limit namespace ID.
2. Create a managed Turnstile widget for your deployed hostname. Update the production hostname, preview link and public site key in public/motion.js.
3. Deploy the Worker and run `npx wrangler secret put TURNSTILE_SECRET`. Paste the widget secret at the prompt. The form rejects submissions until the secret is configured. Keep secrets out of Git and public assets.
4. Open the deployed page, submit a test message and confirm it appears in your own KV namespace.

## Dependencies

Dependabot checks npm dependencies weekly on Mondays. Review its pull requests and run the checks above before merging.
