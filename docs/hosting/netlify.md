!ICON=icon.svg
# Netlify

Deploy your static site on Netlify's global CDN with continuous deployment.

## Setup

1. Push your project to a GitHub, GitLab, or Bitbucket repository
2. Log in to [netlify.com](https://netlify.com)
3. Click **Add new site → Import an existing project**
4. Select your repository and configure:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Publish directory | `dist` |

5. Click **Deploy site**

## `netlify.toml`

The project already includes a `netlify.toml` — you can customise it:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"
```

## Custom domain

1. Go to your site → **Domain settings**
2. Click **Add a domain alias**
3. Enter your domain and follow the DNS instructions
4. Netlify provisions a free SSL certificate automatically

## CLI deploy

Deploy from your terminal:

```bash
npx netlify deploy --prod --dir=dist
```

> :memo: Run `npx netlify login` first. Use `--dir` to point to your `dist/` folder.
