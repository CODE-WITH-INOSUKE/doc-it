!ICON=icon.svg
# Vercel

Deploy your static site with zero configuration on Vercel's edge network.

## Setup

1. Push your project to a GitHub, GitLab, or Bitbucket repository
2. Import it on [vercel.com](https://vercel.com)
3. Vercel auto-detects the static output — no configuration needed

## `vercel.json`

The project already includes a `vercel.json` — you can customise it:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": null,
  "devCommand": "npm run dev"
}
```

## Custom domain

1. Go to your project on Vercel → **Settings → Domains**
2. Enter your domain name
3. Follow the DNS instructions (Vercel manages SSL automatically)

## Environment variables

| Variable | Value | Description |
|----------|-------|-------------|
| `NODE_VERSION` | `20` | Pin the Node.js version used during builds |

## CLI deploy

Deploy without connecting a git repository:

```bash
npx vercel --prod
```

> :memo: Run `npx vercel login` first to authenticate.
