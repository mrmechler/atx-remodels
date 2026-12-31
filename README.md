# FRAYRE Remodels | atxremodels.com

## Source and deployment

`src/pages/` is the only source of truth for the public pages, proposal and media. `src/entry.mjs` implements the Worker. No duplicate root-level pages or legacy Stripe worker are needed.

Use Node 22 or newer. Run `npm test` to build and validate all public routes, service-page indexing, media, proposal privacy headers and Stripe checkout. `npm run build` generates `dist/server/index.js` (ignored by Git).

Connect this repository's main branch to Cloudflare Workers. The root `wrangler.jsonc` specifies the Worker entry point and build command. Deploy with `npx wrangler deploy`, or trigger the configured Cloudflare deployment from main. Commit uploads alone do not guarantee deployment; verify the correct worker and custom domain before changing DNS. If using static hosting instead, publish `src/pages/` as the static document root.

## SEO and proposal

The homepage and five service pages are indexable, have canonical URLs and are included in sitemap.xml. The proposal is omitted from the sitemap and has noindex and no-store headers. The proposal is not password protected; anyone with its URL may view it, and a public GitHub repository also exposes the pricing.

## Payments

The proposal uses one Stripe payment link: $2,500 one-time plus $149/month, or $2,649 due initially. Verify payments in Stripe.
