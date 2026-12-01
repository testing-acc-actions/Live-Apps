# SmartCompare V2 — Personal Learning Project

## Goal

A small personal showcase project to learn frontend development, APIs, AWS Lambda, GitHub Actions and static-site deployment. It is not intended to be a public production service.

## Simple architecture

- **Frontend:** static HTML, CSS and JavaScript in `frontend/`.
- **Hosting:** Cloudflare Pages Free plan, connected directly to this GitHub repository.
- **Backend:** existing AWS Lambda Function URL in `us-east-1`.
- **AI:** existing Gemini integration in Lambda.
- **Gemini API key:** existing AWS Systems Manager Parameter Store entry.
- **CI:** GitHub Actions runs syntax and configuration checks.
- **CD:** Cloudflare Pages Git integration automatically publishes the selected branch.

The browser calls the existing Lambda Function URL directly. There is no Worker proxy, proxy secret, API Gateway, database, Amplify or new AWS hosting service.

## Cloudflare Pages setup

Create a Pages project and connect this repository:

- Repository: `testing-acc-actions/Live-Apps`
- Production branch: `smartcompare-v2`
- Framework preset: `None`
- Build command: leave blank
- Build output directory: `frontend`
- Root directory: leave as `/`

Cloudflare Pages will publish the static files from `frontend/` whenever changes are pushed to `smartcompare-v2`. No GitHub deployment secrets are needed.

## AWS Lambda Function URL CORS

The frontend and Lambda are on different origins. In the existing `website-compare` Lambda Function URL settings in `us-east-1`, configure CORS for personal testing:

- Allowed origins: `*`
- Allowed methods: `POST`
- Allowed headers: `Content-Type`

If the console requires it, also allow `OPTIONS` for preflight requests. Save the CORS settings. Do not change the Function URL authentication setting as part of this frontend setup.

## Current status

- V2 frontend is in `frontend/`.
- Frontend calls the existing Lambda Function URL directly.
- Lambda proxy-secret authentication has been removed from this branch; no Lambda environment variable is required for the proxy.
- Existing Gemini key retrieval from SSM remains unchanged.
- GitHub Actions validates frontend JavaScript and Lambda Python syntax.
- No Cloudflare Pages project has been created or deployed by these code changes.
- No live AWS Lambda code deployment has been performed by these code changes.

## Important privacy and cost notes

This is a learning setup, not a private or production deployment. The Lambda Function URL is directly callable by anyone who obtains the URL if its authentication is set to NONE. Do not put sensitive data into requests or share the site/endpoint publicly. Cloudflare Pages may make the site publicly reachable unless access controls are added.

Cloudflare Pages Free and GitHub Actions included usage can support small learning projects within their current limits. AWS Lambda, SSM and Gemini usage may still incur charges depending on current account credits, free-tier eligibility, quotas and usage. Check AWS Billing and Gemini usage regularly. No architecture can guarantee zero cost.

## Cleanup

When finished:
1. Delete the Cloudflare Pages project.
2. If no longer needed, delete the existing Lambda Function URL or disable its public access only after checking whether anything else uses it.
3. Delete the existing Lambda function and its related SSM parameter only if they are dedicated to this project and you no longer need them.
4. Review AWS Billing and Cost Explorer for remaining resources or usage.

Do not delete the existing Lambda or SSM parameter until you have confirmed they are not used by another project.
