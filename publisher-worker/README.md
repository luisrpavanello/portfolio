# Secure profile publisher

This Cloudflare Worker accepts the parsed resume profile from `Resume_Luis_Pavanello.html`, updates only `public/profile.json` and `src/data/resumeProfile.ts`, and creates one commit on `main`. The existing GitHub Actions workflow then builds and deploys the portfolio.

## Deploy once

1. Install Wrangler and authenticate with the Cloudflare account that will host the Worker.
2. Set `ALLOWED_ORIGINS` in `wrangler.toml` to the exact origins that may upload a profile (for example, the final resume URL and `http://127.0.0.1:4187` for local use).
3. From this folder, run `npx wrangler secret put GITHUB_TOKEN` and paste a GitHub fine-grained token limited to this repository with **Contents: Read and write**.
4. Run `npx wrangler secret put UPDATE_SECRET` and create a long random publishing key. This key is requested by the resume page and remains only in that browser session.
5. Deploy with `npx wrangler deploy`.
6. Copy the resulting Worker URL into the `portfolio-publisher-endpoint` meta tag in `Resume_Luis_Pavanello.html`.

No GitHub credential is included in the resume page, the portfolio bundle, or the repository. The Worker validates the allowed origin, a publish key, and the shape/size of every submitted profile before writing the two generated profile files.
