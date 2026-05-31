!ICON=icon.svg
# GitHub Pages

Deploy your static site directly from a GitHub repository using GitHub Pages.

## Setup

1. Push your project to a GitHub repository
2. Go to **Settings → Pages** on your repository
3. Under **Source**, select **GitHub Actions**

## GitHub Actions workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
```

## Custom domain

1. Add a `CNAME` file to your `docs/` directory with your domain (e.g. `docs.example.com`)
2. In your DNS provider, create a `CNAME` record pointing to `<user>.github.io`
3. Enable **Enforce HTTPS** in the Pages settings
