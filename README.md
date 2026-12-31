# FRAYRE Remodels | atxremodels.com

Static website. GitHub main is the single source of truth. The root directory contains the deployable homepage, service pages, proposal, media, sitemap, and Cloudflare Pages configuration.

## Cloudflare Pages
- Framework preset: None
- Production branch: main
- Build command: exit 0 (or leave empty)
- Build output directory: . (repository root)
- Root directory: leave empty (repository root)

No Worker, npm installation, or build step is required. Do not upload an enclosing directory or duplicate the site.

The public homepage and five service pages are indexable. The proposal is excluded from the sitemap and uses a noindex meta tag and Pages headers. It is not password-protected.
