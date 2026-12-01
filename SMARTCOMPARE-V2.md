# SmartCompare V2

## What this project is

SmartCompare V2 is a rebuild of the existing product-comparison website. It keeps the existing AWS Lambda comparison logic and Gemini integration. It does not use AWS Amplify.

## Architecture

- **Frontend:** static HTML, CSS and JavaScript in `frontend/`.
- **Hosting and same-origin API proxy:** Cloudflare Workers Static Assets, configured by `wrangler.toml`.
- **Backend:** existing AWS Lambda Function URL in `us-east-1`.
- **AI credentials:** existing Gemini API key in AWS Systems Manager Parameter Store.
- **CI/CD:** GitHub Actions tests the code and can deploy the Worker and static assets after Cloudflare credentials are configured.

The browser sends comparison requests to `/api/compare`. The Worker forwards the JSON request to Lambda and adds a server-side shared-secret header. The browser never receives that secret.

## Current implementation status

- V2 frontend, CSS and JavaScript are committed.
- Worker proxy and Wrangler configuration are committed.
- Frontend, Worker and Lambda syntax/authentication tests are in GitHub Actions.
- Frontend request keys match Lambda input: `action`, `category`, `budget`, `priority`, and `productUrls`.
- Frontend response rendering uses the Lambda response fields: `products`, `comparison`, `recommendations`, and `data_limitations`.
- Lambda proxy-secret validation is committed on this branch.
- The latest CI test workflow passed.
- **No AWS Lambda deployment or Cloudflare deployment has been performed.**
- **The running AWS Lambda and public website have not been switched to V2.**

## Required steps before public launch

1. Create a strong random shared secret. Do not put it in source code, GitHub commits, or the frontend.
2. Deploy the updated `backend/lambda_function.py` to the existing `website-compare` Lambda in `us-east-1`.
3. Add a Lambda environment variable named `SMARTCOMPARE_PROXY_SECRET` with the generated value. The current code reads this environment variable; it does not read the proxy secret from SSM.
4. Add a Cloudflare Worker secret named `SMARTCOMPARE_PROXY_SECRET` with the exact same value.
5. Configure GitHub repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
6. Run the deploy workflow and test the Cloudflare URL end-to-end using real product URLs.
7. Confirm that direct requests to the Lambda URL without the secret are rejected, and requests through the Worker succeed.

Do not configure the Cloudflare deployment or switch public traffic until the Lambda and Worker secrets match. Direct Lambda console test events also need the secret header after the protection code is deployed.

## Costs and resource boundaries

- No AWS resources have been created by the V2 branch work.
- No Amplify hosting is used by V2.
- Cloudflare deployment is skipped until both Cloudflare GitHub Actions secrets are configured.
- Cloudflare Workers Free has usage limits. AWS Lambda, SSM and Gemini usage may still incur charges depending on account allowances and actual usage. This architecture is cost-conscious, not a guarantee of zero cost.
- Check AWS Billing and current Cloudflare plan limits before enabling public traffic.

## Legacy files and branches

- The original `lambda-url-validation` branch remains the preserved baseline.
- The old `amplify.yml` is retained for now. Remove it only after V2 is deployed and verified, as a separate cleanup.
