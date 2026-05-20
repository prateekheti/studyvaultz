# StudyVault for Netlify

StudyVault is now structured as a Netlify-ready app with:

- static frontend in [index.html](./index.html) and [assets/app.js](./assets/app.js)
- Netlify Functions in [netlify/functions](./netlify/functions)
- Netlify Identity for signup/login/logout
- Netlify Blobs for user file storage and metadata

## What this version does

- lets each user create an account and log in
- keeps files linked to the logged-in user
- keeps files saved on the server even after logout
- keeps files safe even if the user clears browser cache or cookies
- supports upload, search, preview, download, and delete
- includes a calm light/night theme switch

## Important hosting note

This version is designed for Netlify, not Live Preview and not plain static file opening.

## Before deploy

1. Install Node.js 18 or newer on your machine.
2. Install dependencies:

```bash
npm install
```

3. For local development, install Netlify CLI if needed:

```bash
npm install -g netlify-cli
```

## Run locally

```bash
netlify dev
```

Then open:

```text
http://localhost:8888
```

## Deploy to Netlify

1. Push this project to GitHub.
2. Import the repo into Netlify.
3. Keep these settings:
   - Publish directory: `.`
   - Functions directory: `netlify/functions`
4. In the Netlify dashboard, enable `Identity`.
5. Deploy the site.

## Storage behavior

- User files are stored on the server side in Netlify Blobs.
- Login is handled by Netlify Identity.
- Clearing browser cache does not delete saved files.
- If the user clears cookies, they will be logged out, but their files will still exist after they log in again.

## Current limitation

Netlify Functions have request size limits for binary uploads, so this version keeps uploads under about `4 MB` per file.

If you want, the next upgrade I can do is:

- larger uploads with direct object storage flow
- admin dashboard for your friend
- subject folders and favorites
- share links or public notes mode
# StudyVault
# studyvaultz
# studyvaultz
