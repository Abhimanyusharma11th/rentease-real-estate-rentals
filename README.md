<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/14e8e0d1-ab49-40d2-950c-7aa62cd5da44

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the app and publishes it on every push to `main`.

1. Create a public repository named **`rentease-real-estate-rental`** (the name must match the `base` path in `vite.config.ts`).
2. Push this project to the `main` branch.
3. In the repository, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
4. The live site will be at `https://<username>.github.io/rentease-real-estate-rental/`.

On GitHub Pages only the React front end runs. The Flask and MySQL backend cannot run there, so the app uses its built-in in-browser simulator. The "backend offline" banner is expected on the live site.
