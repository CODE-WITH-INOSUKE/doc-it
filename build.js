const fs = require('fs');
const path = require('path');

const docsDir = path.join(__dirname, 'docs');
const srcDir = path.join(__dirname, 'src');
const distDir = path.join(__dirname, 'dist');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Read site config
const configPath = path.join(__dirname, 'docs.json');
let siteConfig = { title: 'Docs', logo: null };
if (fs.existsSync(configPath)) {
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    siteConfig = { ...siteConfig, ...JSON.parse(raw) };
    console.log('  ✓ docs.json');
  } catch {
    console.log('  ⚠ docs.json parse error, using defaults');
  }
}

// Copy local logo to dist
if (siteConfig.logo && !siteConfig.logo.startsWith('http')) {
  const logoPath = path.resolve(__dirname, siteConfig.logo);
  if (fs.existsSync(logoPath)) {
    const dest = path.join(distDir, path.basename(siteConfig.logo));
    fs.copyFileSync(logoPath, dest);
    siteConfig.logo = path.basename(siteConfig.logo);
    console.log(`  ✓ logo: ${siteConfig.logo}`);
  } else {
    console.log(`  ⚠ logo not found: ${siteConfig.logo}`);
    siteConfig.logo = null;
  }
}

// Copy favicon to dist
const faviconSrc = siteConfig.favicon || siteConfig.logo;
if (faviconSrc && !faviconSrc.startsWith('http')) {
  const favPath = path.resolve(__dirname, faviconSrc);
  if (fs.existsSync(favPath)) {
    const ext = path.extname(favPath);
    const dest = path.join(distDir, `favicon${ext}`);
    fs.copyFileSync(favPath, dest);
    siteConfig.favicon = `favicon${ext}`;
    console.log(`  ✓ favicon: favicon${ext}`);
  } else {
    console.log(`  ⚠ favicon not found: ${faviconSrc}`);
    if (!siteConfig.favicon) siteConfig.favicon = null;
  }
} else {
  siteConfig.favicon = null;
}

function scanDir(dir, baseDir) {
  const entries = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items.sort((a, b) => {
    if (a.name === 'index.md') return -1;
    if (b.name === 'index.md') return 1;
    return a.name.localeCompare(b.name);
  })) {
    if (item.name.startsWith('.')) continue;
    const fullPath = path.join(dir, item.name);
    const relPath = baseDir ? `${baseDir}/${item.name}` : item.name;
    if (item.isDirectory()) {
      const children = scanDir(fullPath, relPath);
      if (children.length) {
        entries.push({ name: item.name, path: relPath, type: 'dir', children });
      }
    } else if (item.name.endsWith('.md')) {
      const filePath = path.join(dir, item.name);
      const content = fs.readFileSync(filePath, 'utf-8');
      const firstLine = content.split('\n')[0].trim();
      const iconMatch = firstLine.match(/^!ICON=(.+)$/);
      const entry = { name: item.name, path: relPath, type: 'file' };
      if (iconMatch) entry.icon = iconMatch[1].trim().replace(/^\.\//, '');
      entries.push(entry);
    }
  }
  return entries;
}

function extractTitle(content) {
  const match = content.match(/^#\s+(.+)/m);
  return match ? match[1].trim() : null;
}

function stripMarkdown(md) {
  return md
    .replace(/^#+\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/___?(.+?)___?/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/!\[.*?\]\(.+?\)/g, '')
    .replace(/>\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[\-*+]\s+/gm, '')
    .replace(/\d+\.\s+/gm, '')
    .replace(/---+/g, '')
    .replace(/\|/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateSearchIndex(tree) {
  const pages = [];
  function walk(items) {
    for (const item of items) {
      if (item.type === 'file') {
        const filePath = path.join(docsDir, item.path);
        const content = fs.readFileSync(filePath, 'utf-8').replace(/^!ICON=.*\n?/m, '');
        const title = extractTitle(content) || item.name.replace('.md', '');
        const text = stripMarkdown(content);
        pages.push({
          path: item.path,
          title,
          text,
          excerpt: text.slice(0, 200),
        });
      } else if (item.type === 'dir') {
        walk(item.children);
      }
    }
  }
  walk(tree);
  return pages;
}

const tree = scanDir(docsDir, '');

const manifest = { site: siteConfig, tree };
fs.writeFileSync(path.join(distDir, 'docs-manifest.json'), JSON.stringify(manifest, null, 2));
console.log('  ✓ docs-manifest.json');

const searchIndex = generateSearchIndex(tree);
fs.writeFileSync(path.join(distDir, 'search-index.json'), JSON.stringify(searchIndex, null, 2));
console.log('  ✓ search-index.json');

const srcFiles = ['index.html', 'style.css', 'app.js'];
for (const file of srcFiles) {
  const srcPath = path.join(srcDir, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(distDir, file));
    console.log(`  ✓ ${file}`);
  }
}

function copyMdFiles(dir, baseDir) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    if (item.name.startsWith('.')) continue;
    const fullPath = path.join(dir, item.name);
    const relPath = baseDir ? `${baseDir}/${item.name}` : item.name;
    if (item.isDirectory()) {
      const targetDir = path.join(distDir, 'docs', relPath);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      copyMdFiles(fullPath, relPath);
    } else if (item.name.endsWith('.md')) {
      let content = fs.readFileSync(fullPath, 'utf-8');
      if (content.split('\n')[0].trim().match(/^!ICON=.+$/)) {
        content = content.split('\n').slice(1).join('\n');
      }
      const targetDir = path.join(distDir, 'docs', path.dirname(relPath));
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      fs.writeFileSync(path.join(distDir, 'docs', relPath), content);
    }
  }
}

copyMdFiles(docsDir, '');
console.log('  ✓ markdown files');
console.log('✅ Build complete. Output in dist/');
