# SmartCompare V2 — Personal Learning Project

## Goal

Build and test a personal product-comparison app while learning frontend development, API integration, AWS Lambda, Gemini and GitHub Actions. This is a learning project, not a production or public service.

## Current architecture — no hosting platform yet

- **Frontend:** static HTML, CSS and JavaScript in `frontend/`.
- **How to run initially:** download the repository branch and open `frontend/index.html` in a browser.
- **API:** existing AWS Lambda Function URL in `us-east-1`, called directly by the browser.
- **Backend:** existing `website-compare` Lambda function.
- **AI:** existing Gemini integration in Lambda.
- **Gemini API key:** existing AWS Systems Manager Parameter Store entry.
- **CI:** GitHub Actions checks frontend JavaScript and Lambda Python syntax.
- **Hosting:** deliberately not configured yet. No Cloudflare, Amplify, Worker, API Gateway, database or new AWS hosting resource is required for the initial test.

## Run the frontend locally

1. Open the repository: https://github.com/testing-acc-actions/Live-Apps/tree/smartcompare-v2
2. Select **Code → Download ZIP** and extract it.
3. Open the extracted folder, then open `frontend/index.html` in a browser.
4. Select a category, budget and priority.
5. Enter 2–5 valid Amazon India or Flipkart product URLs and click **Compare products**.

The frontend sends a POST request directly to the Lambda Function URL. It sends the JSON fields `action`, `category`, `budget`, `priority` and `productUrls`.

## Required existing AWS configuration

The existing Lambda Function URL must allow browser cross-origin requests for local testing. In the Lambda console, open `website-compare` in `us-east-1` → **Configuration → Function URL → Edit CORS** and set:

- Allowed origins: `*` (temporary personal testing only)
- Allowed methods: `POST`
- Allowed headers: `Content-Type`

Save the settings. Do not change the Function URL authentication setting or deploy new Lambda code as part of this step. The existing Lambda function must already contain the current backend code and have permission to read the Gemini API key from SSM.

If the browser reports a CORS error, verify these Function URL CORS settings first. Do not add CORS headers in the Lambda response code as a workaround; Function URL CORS is configured at the URL level.

## Current status

- V2 frontend calls the existing Lambda Function URL directly.
- No proxy secret or new Lambda environment variable is required.
- Existing Gemini key retrieval from SSM remains unchanged.
- GitHub Actions performs static syntax and configuration checks; a green workflow does not prove the live AWS API call works.
- No Cloudflare Pages project or other new hosting resource has been created.
- No live Lambda deployment has been performed by these V2 frontend changes.

## Privacy and cost

This direct-URL setup is not private: anyone who obtains the Lambda Function URL may be able to invoke it if Function URL authentication is set to NONE. Do not share the URL or expose the app publicly. The frontend code contains the endpoint, so it is not a secret.

No new hosting resources are created for local testing. AWS Lambda, SSM and Gemini usage may still incur charges depending on account credits, free-tier eligibility, quotas and usage. Check AWS Billing and Gemini usage regularly. Do not assume unlimited free usage.

## Later experiments

After the direct integration works, create separate branches to compare hosting and deployment approaches, such as Cloudflare Pages, Cloudflare Workers, and AWS S3 + CloudFront. Keep the working direct-Lambda branch unchanged as the baseline.

## Cleanup

Local frontend files can simply be deleted when no longer needed. If the existing Lambda and SSM parameter are dedicated to this project and you no longer need them, review dependencies before deleting them. Check AWS Billing for any remaining resources or usage. Do not delete shared resources.
