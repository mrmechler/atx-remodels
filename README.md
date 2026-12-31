# FRAYRE Remodels | atxremodels.com

Extract this archive into the root of your GitHub repository (upload the extracted files, not the ZIP itself). Replace existing files at the same paths. Old proposal/brand0.webp through brand3.webp assets are unused and may be removed from the existing repository. Both pages are publicly accessible. The proposal at /proposal requests exclusion from search engines. Anyone with its URL can see the pricing.

## Run and deploy

Use Node 22 or newer. Run `npm test` to build the site and test the public routes, media and checkout conditions. The build produces dist/server/index.js. Connect the repository to Cloudflare Workers and use `npx wrangler deploy` with the included wrangler.jsonc in the project root. GitHub upload triggers deployment only if the repository is connected to your Cloudflare project and automatic deployments are configured; otherwise run the deployment command or trigger a build in Cloudflare. Leave the existing DNS in place until the replacement is verified.

## Payments

The proposal links directly to Stripe in src/pages/proposal/index.html. The link charges $2,500 once plus $149 monthly, with $2,649 due immediately. Verify payment in Stripe. To deploy as a static site, publish the contents of src/pages at the domain root.
