# ATXRemodels.com

Cloudflare Workers source package. Use the full Worker project. The static public folder alone omits the private proposal. Configure the Worker before assigning the domain. Keep existing DNS records and mail routing intact.

Set PROPOSAL_PASSWORD as a long random printable ASCII secret. The username is javier. By default all pages require authentication. To publish the homepage alone, set PUBLIC_HOME to yes. The proposal remains private at /proposal. Share the invitation credentials separately.

Set STRIPE_SECRET_KEY as a Worker secret using a test account first. Set ENABLE_CHECKOUT to yes only for a configured account. Check both sessions in Stripe test mode before switching to live credentials. The two transactions are independent. The subscription starts immediately upon checkout and recurs monthly. Check the Stripe dashboard before fulfillment and manage cancellations there. This package does not include automated fulfillment, duplicate customer management or billing portal services. Disable checkout after both payments. No secrets are bundled.

Run node test.mjs for local tests using a mock Stripe response. Deploy with Wrangler from this directory after configuring the correct Cloudflare account. Bind the custom domain when ready. The website estimate form opens an email draft. The real estate link opens an SMS draft.
