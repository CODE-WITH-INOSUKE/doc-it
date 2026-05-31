!ICON=icon.svg
# Cloudflare Pages

Deploy your static site on Cloudflare's global edge network.

## Setup via dashboard

1. Push your project to a GitHub or GitLab repository
2. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com)
3. Go to **Workers & Pages → Pages → Connect to Git**
4. Select your repository and configure:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Build output | `dist` |
| Node.js version | 20 |

5. Click **Save and Deploy**

## Environment variables

There are no required environment variables. Add any at **Settings → Environment variables** if needed.

## Custom domain

Cloudflare Pages automatically handles DNS and SSL. To use a custom domain:

1. Go to your project → **Custom domains**
2. Click **Set up a custom domain**
3. Enter your domain and follow the prompts

## Wrangler CLI

Deploy from your terminal using the Wrangler CLI:

```bash
npx wrangler pages deploy dist --project-name=my-docs
```

> :memo: Requires authentication via `npx wrangler login` on first use.
