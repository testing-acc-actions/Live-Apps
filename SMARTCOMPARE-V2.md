# SmartCompare V2

V2 is being rebuilt on the `smartcompare-v2` branch. The existing Lambda backend and the `lambda-url-validation` branch are retained.

## Planned architecture

- **Frontend:** static files in `frontend/`.
- **Hosting and API proxy:** Cloudflare Workers Static Assets, configured by `wrangler.toml`.
- **Backend:** the existing AWS Lambda Function URL in `us-east-1`.
- **AI credentials:** the existing Gemini API key in AWS Systems Manager Parameter Store.
- **CI/CD:** GitHub Actions deploys the Worker and static assets when Cloudflare credentials are configured.

The browser will call the same-origin endpoint `/api/compare`. The Worker forwards the request to Lambda and adds a server-side shared-secret header. The secret must never be placed in frontend code or committed to Git.

## Important rollout gate

The Worker proxy is scaffolding only until the Lambda validates the shared-secret header. Before enabling public comparisons:

1. Create a strong shared secret.
2. Store it as a Cloudflare Worker secret named `SMARTCOMPARE_PROXY_SECRET`.
3. Store the matching value securely for Lambda-side validation (prefer the existing SSM Parameter Store).
4. Update and test the Lambda so requests without the valid proxy secret are rejected.
5. Change the frontend API URL to `/api/compare`.
6. Configure GitHub repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
7. Deploy and test the V2 branch.

Do not enable public traffic through this proxy until both sides of the shared-secret check are configured and verified.

## Cost and resource boundaries

- This branch does not create or modify AWS resources.
- No Amplify deployment is used by V2.
- Cloudflare deployment is skipped by GitHub Actions until both Cloudflare GitHub secrets are configured.
- Cloudflare Workers Free has daily request limits; exceeding them can cause requests to fail. AWS Lambda, SSM, and Gemini usage can still incur charges depending on current account allowances and usage. This design is not a guarantee of zero cost.

## Legacy files

The existing `amplify.yml` is intentionally retained for now. Remove it only after V2 is deployed and verified, in a separate cleanup change.
