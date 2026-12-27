# Anonymous Feedback Relay (Cloudflare Worker)

Allows players **without a GitHub account** to submit anonymous feedback that automatically creates an issue in `ryanmark1867/strategy-game-harness2`, without exposing any GitHub token in client-side JavaScript.

## Setup (~2 minutes, free tier)

1. **Create a fine-grained GitHub Personal Access Token (PAT):**
   - Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - **Repository access:** Only select repositories → `ryanmark1867/strategy-game-harness2`.
   - **Repository permissions:** **Issues → Read and write** (leave everything else off).
   - Copy the token.

2. **Deploy the Worker:**
   ```bash
   cd feedback-worker
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN   # paste your fine-grained PAT
   npx wrangler deploy
   ```
   Copy the deployed URL printed by Wrangler (e.g., `https://europe-aflame2-feedback.<your-subdomain>.workers.dev`).

3. **Connect the game:**
   Paste that URL into `FEEDBACK_CONFIG.endpointUrl` in `js/feedback.js`, commit, and push to `main`. GitHub Pages updates automatically.
