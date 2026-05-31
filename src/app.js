const app = {
  manifest: null,
  searchIndex: null,
  pageList: [],
  currentPath: null,

  async init() {
    if (typeof mermaid !== 'undefined') {
      mermaid.initialize({ startOnLoad: false, theme: 'default' });
    }
    await this.loadManifest();
    await this.loadSearchIndex();
    this.buildPageList();
    this.renderSidebar();
    this.setupTheme();
    this.setupFavicon();
    this.setupUI();
    this.loadPageFromURL();
  },

  /* ===== Data loading ===== */
  async loadManifest() {
    const res = await fetch('docs-manifest.json');
    this.manifest = await res.json();
  },

  async loadSearchIndex() {
    try {
      const res = await fetch('search-index.json');
      this.searchIndex = await res.json();
    } catch {
      this.searchIndex = [];
    }
  },

  /* ===== Page list for prev/next ===== */
  buildPageList() {
    this.pageList = [];
    function walk(items) {
      for (const item of items) {
        if (item.type === 'file') {
          this.pageList.push(item);
        } else if (item.type === 'dir') {
          walk.call(this, item.children);
        }
      }
    }
    walk.call(this, this.manifest.tree);
  },

  /* ===== Sidebar ===== */
  renderSidebar() {
    this.renderBrand();
    const container = document.getElementById('sidebar-content');
    container.innerHTML = '';

    for (const item of this.manifest.tree) {
      if (item.type === 'file') {
        const displayName = item.name === 'index.md' ? 'Home' : this.toTitle(item.name.replace(/\.md$/, ''));
        container.appendChild(this.createLink(item.path, displayName, item.icon));
      } else if (item.type === 'dir') {
        this.renderSidebarSection(container, item);
      }
    }
  },

  renderSidebarSection(container, dir) {
    const title = document.createElement('div');
    title.className = 'sidebar-section-title';
    const titleText = document.createElement('span');
    titleText.textContent = this.toTitle(dir.name);
    const collapseIcon = document.createElement('span');
    collapseIcon.className = 'collapse-icon';
    collapseIcon.textContent = '\u25BC';
    title.appendChild(titleText);
    title.appendChild(collapseIcon);

    const itemsWrap = document.createElement('div');
    itemsWrap.className = 'sidebar-section-items';

    const saved = localStorage.getItem('sidebar-collapse-' + dir.path);
    const isCollapsed = saved === 'true';

    for (const child of dir.children) {
      if (child.type === 'file') {
        const displayName = this.toTitle(child.name.replace(/\.md$/, ''));
        itemsWrap.appendChild(this.createLink(child.path, displayName, child.icon));
      }
    }

    title.addEventListener('click', () => {
      const collapsed = itemsWrap.style.maxHeight === '0px' || itemsWrap.style.maxHeight === '';
      if (collapsed || itemsWrap.style.maxHeight === '') {
        itemsWrap.style.maxHeight = itemsWrap.scrollHeight + 'px';
        collapseIcon.classList.remove('collapsed');
        localStorage.setItem('sidebar-collapse-' + dir.path, 'false');
      } else {
        itemsWrap.style.maxHeight = '0px';
        collapseIcon.classList.add('collapsed');
        localStorage.setItem('sidebar-collapse-' + dir.path, 'true');
      }
    });

    container.appendChild(title);
    container.appendChild(itemsWrap);

    requestAnimationFrame(() => {
      if (isCollapsed) {
        itemsWrap.style.maxHeight = '0px';
        collapseIcon.classList.add('collapsed');
      } else {
        itemsWrap.style.maxHeight = itemsWrap.scrollHeight + 'px';
      }
    });
  },

  renderBrand() {
    const brand = document.getElementById('sidebar-brand');
    const site = this.manifest.site || {};
    const title = site.title || 'Docs';
    const logo = site.logo;
    const a = document.createElement('a');
    a.href = '?page=index';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      this.navigate('index.md');
    });
    if (logo) {
      const img = document.createElement('img');
      img.src = logo;
      img.alt = title;
      a.appendChild(img);
    }
    const span = document.createElement('span');
    span.className = 'brand-title';
    span.textContent = title;
    a.appendChild(span);
    brand.innerHTML = '';
    brand.appendChild(a);
  },

  createLink(path, label, icon) {
    const a = document.createElement('a');
    if (icon) {
      a.className = 'sidebar-link-with-icon';
      const img = document.createElement('img');
      img.className = 'sidebar-link-icon';
      img.src = icon;
      img.alt = '';
      img.loading = 'lazy';
      a.appendChild(img);
      const span = document.createElement('span');
      span.textContent = label;
      a.appendChild(span);
    } else {
      a.textContent = label;
    }
    a.href = `?page=${encodeURIComponent(path.replace(/\.md$/, ''))}`;
    a.dataset.path = path;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      this.navigate(path);
    });
    return a;
  },

  toTitle(str) {
    return str.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  },

  themes: {
    light: 'github.min.css',
    dark: 'github-dark.min.css',
    sepia: 'github.min.css',
    'solarized-light': 'solarized-light.min.css',
    nord: 'nord.min.css',
    dracula: 'dracula.min.css',
    monokai: 'monokai.min.css',
    'one-dark': 'atom-one-dark.min.css',
    'one-light': 'atom-one-light.min.css',
    'gruvbox-dark': 'gruvbox-dark.min.css',
    'a11y-dark': 'a11y-dark.min.css',
    'github-light': 'github.min.css',
    'github-dark': 'github-dark.min.css',
    'amoled-dark': 'github-dark.min.css',
  },

  /* ===== Theme ===== */
  setupTheme() {
    const saved = localStorage.getItem('docs-theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    const sel = document.getElementById('theme-select');
    sel.value = saved;
    this.updateHighlightTheme(saved);
    sel.addEventListener('change', () => {
      const theme = sel.value;
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('docs-theme', theme);
      this.updateHighlightTheme(theme);
    });
  },

  updateHighlightTheme(theme) {
    const file = this.themes[theme] || 'github.min.css';
    document.getElementById('hljs-theme').href =
      'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/' + file;
  },

  /* ===== UI setup ===== */
  setupUI() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const closeSidebar = () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    };

    document.getElementById('menu-toggle').addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    });

    overlay.addEventListener('click', closeSidebar);
    document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
    window.addEventListener('popstate', () => this.loadPageFromURL());

    this.setupSearch();
    this.setupSidebarSearch();
    this.setupBackToTop();
    this.setupAnchorScrolling();
  },

  /* ===== Search bar (current page only) ===== */
  setupSearch() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    let selectedIdx = -1;

    input.addEventListener('input', () => {
      const query = input.value.trim().toLowerCase();
      if (!query) {
        results.classList.add('hidden');
        results.innerHTML = '';
        return;
      }
      const content = document.getElementById('markdown-content');
      const headings = content.querySelectorAll('h1, h2, h3, h4, h5, h6');
      const matches = [];
      headings.forEach((h) => {
        const headingText = h.textContent.toLowerCase();
        const sectionEls = [];
        let el = h.nextElementSibling;
        while (el && !/^h[1-6]$/i.test(el.tagName)) {
          sectionEls.push(el);
          el = el.nextElementSibling;
        }
        const sectionText = sectionEls.map((e) => e.textContent).join(' ').toLowerCase();
        if (headingText.includes(query) || sectionText.includes(query)) {
          matches.push({ el: h, text: h.textContent, excerpt: sectionEls.map((e) => e.textContent).join(' ').slice(0, 200) });
        }
      });

      selectedIdx = -1;
      results.classList.remove('hidden');
      this.renderSearchResults(matches, query, results);
    });

    input.addEventListener('keydown', (e) => {
      const items = results.querySelectorAll('.search-result-item');
      if (e.key === 'Escape') {
        input.value = '';
        results.classList.add('hidden');
        results.innerHTML = '';
        input.blur();
        return;
      }
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(selectedIdx + 1, items.length - 1);
        this.highlightSearchItem(items, selectedIdx);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(selectedIdx - 1, 0);
        this.highlightSearchItem(items, selectedIdx);
      } else if (e.key === 'Enter' && selectedIdx >= 0) {
        items[selectedIdx].click();
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.header-search')) {
        results.classList.add('hidden');
      }
    });
  },

  renderSearchResults(matches, query, container) {
    container.innerHTML = '';
    if (!matches.length) {
      container.innerHTML = '<div class="search-no-results">No results found</div>';
      return;
    }
    for (const match of matches) {
      const div = document.createElement('div');
      div.className = 'search-result-item';
      const title = document.createElement('div');
      title.className = 'search-result-title';
      title.textContent = match.text;
      if (match.excerpt) {
        const excerpt = document.createElement('div');
        excerpt.className = 'search-result-excerpt';
        excerpt.textContent = this.highlightMatch(match.excerpt, query);
        div.appendChild(title);
        div.appendChild(excerpt);
      } else {
        div.appendChild(title);
      }
      div.addEventListener('click', () => {
        const searchInput = document.getElementById('search-input');
        const searchResults = document.getElementById('search-results');
        searchInput.value = '';
        searchResults.classList.add('hidden');
        searchResults.innerHTML = '';
        if (match.el && match.el.id) {
          match.el.scrollIntoView({ behavior: 'smooth' });
          history.replaceState(null, '', '#' + match.el.id);
        }
      });
      container.appendChild(div);
    }
  },

  highlightSearchItem(items, idx) {
    items.forEach((el, i) => el.classList.toggle('selected', i === idx));
  },

  highlightMatch(text, query) {
    const lower = text.toLowerCase();
    const idx = lower.indexOf(query);
    if (idx === -1) return text.slice(0, 200);
    const start = Math.max(0, idx - 60);
    const end = Math.min(text.length, idx + query.length + 60);
    return (start > 0 ? '\u2026' : '') + text.slice(start, end) + (end < text.length ? '\u2026' : '');
  },

  /* ===== Sidebar filter ===== */
  setupSidebarSearch() {
    const input = document.getElementById('sidebar-search-input');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      const links = document.querySelectorAll('#sidebar-content > a, #sidebar-content .sidebar-section-items a');
      links.forEach((a) => {
        if (!q) {
          a.style.display = '';
          return;
        }
        const text = a.textContent.toLowerCase();
        const words = text.split(/\s+/);
        const match = words.some((w) => w.startsWith(q));
        a.style.display = match ? '' : 'none';
      });
      document.querySelectorAll('#sidebar-content .sidebar-section-title').forEach((title) => {
        const wrap = title.nextElementSibling;
        if (!wrap || !wrap.classList.contains('sidebar-section-items')) return;
        const visible = Array.from(wrap.querySelectorAll('a')).some((a) => a.style.display !== 'none');
        if (q && !visible) {
          title.style.display = 'none';
        } else {
          title.style.display = '';
        }
      });
    });
  },

  /* ===== Anchor scrolling ===== */
  setupAnchorScrolling() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        history.replaceState(null, '', a.href);
      }
    });
  },

  /* ===== Back to top ===== */
  setupBackToTop() {
    const btn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  },

  /* ===== Navigation ===== */
  async navigate(path) {
    this.currentPath = path;
    const urlPath = path.replace(/\.md$/, '');
    history.pushState(null, '', `?page=${encodeURIComponent(urlPath)}`);
    await this.loadPage(path);
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('open');
    this.updateActiveLink(path);
    window.scrollTo({ top: 0 });
  },

  loadPageFromURL() {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page') || 'index';
    const path = page.endsWith('.md') ? page : `${page}.md`;
    this.currentPath = path;
    this.loadPage(path).then(() => {
      if (window.location.hash) {
        const id = window.location.hash.slice(1);
        const el = document.getElementById(id);
        if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    });
    this.updateActiveLink(path);
  },

  async loadPage(path) {
    const contentDiv = document.getElementById('markdown-content');
    contentDiv.innerHTML = '<p style="color:var(--text-muted)">Loading\u2026</p>';

    try {
      const res = await fetch(`docs/${path}`);
      if (!res.ok) throw new Error('Not found');
      let md = await res.text();
      md = this.processCustomBlocks(md);
      md = this.replaceEmojis(md);
      const html = marked.parse(md, { gfm: true });
      contentDiv.innerHTML = html;
      this.afterRender(path);
      this.updateHeaderTitle(path);
      document.title = this.getPageTitle(path);
    } catch {
      contentDiv.innerHTML = '<h1>Page Not Found</h1><p>The requested page could not be found.</p>';
      document.getElementById('toc-content').innerHTML = '';
      document.getElementById('page-nav').classList.add('hidden');
    }
  },

  afterRender(path) {
    this.addAnchorLinks();
    this.addCopyButtons();
    this.renderTOC();
    this.renderPageNav(path);
    this.setupTabHandlers();
    document.querySelectorAll('#markdown-content pre code:not(.language-mermaid)').forEach((block) => {
      hljs.highlightElement(block);
    });
    this.initMermaid();
  },

  updateHeaderTitle(path) {
    const el = document.getElementById('header-page-title');
    const name = path.replace(/\.md$/, '').split('/').pop();
    if (name === 'index') {
      el.textContent = '';
    } else {
      el.textContent = this.toTitle(name);
    }
  },

  emojiMap: {
    // Smileys & People
    ':smile:': '\u{1F604}', ':smiley:': '\u{1F603}', ':grinning:': '\u{1F600}',
    ':blush:': '\u{1F60A}', ':wink:': '\u{1F609}', ':heart_eyes:': '\u{1F60D}',
    ':kissing_heart:': '\u{1F618}', ':kissing:': '\u{1F617}', ':relaxed:': '\u{263A}\u{FE0F}',
    ':sweat_smile:': '\u{1F605}', ':joy:': '\u{1F602}', ':laughing:': '\u{1F606}',
    ':innocent:': '\u{1F607}', ':satisfied:': '\u{1F606}', ':stuck_out_tongue:': '\u{1F61B}',
    ':stuck_out_tongue_winking_eye:': '\u{1F61C}', ':yum:': '\u{1F60B}',
    ':relieved:': '\u{1F60C}', ':pensive:': '\u{1F614}', ':confused:': '\u{1F615}',
    ':neutral_face:': '\u{1F610}', ':expressionless:': '\u{1F611}', ':unamused:': '\u{1F612}',
    ':disappointed:': '\u{1F61E}', ':worried:': '\u{1F61F}', ':cry:': '\u{1F622}',
    ':sob:': '\u{1F62D}', ':frowning:': '\u{1F626}', ':anguished:': '\u{1F627}',
    ':fearful:': '\u{1F628}', ':weary:': '\u{1F629}', ':sleepy:': '\u{1F62A}',
    ':grimacing:': '\u{1F62C}', ':cold_sweat:': '\u{1F630}', ':scream:': '\u{1F631}',
    ':astonished:': '\u{1F632}', ':flushed:': '\u{1F633}', ':sleeping:': '\u{1F634}',
    ':dizzy_face:': '\u{1F635}', ':rage:': '\u{1F621}', ':angry:': '\u{1F620}',
    ':triumph:': '\u{1F624}', ':imp:': '\u{1F47F}', ':skull:': '\u{1F480}',
    ':ghost:': '\u{1F47B}', ':alien:': '\u{1F47D}', ':robot:': '\u{1F916}',
    ':smiley_cat:': '\u{1F63A}', ':smile_cat:': '\u{1F638}', ':heart_eyes_cat:': '\u{1F63B}',
    ':kissing_cat:': '\u{1F63D}', ':smirk_cat:': '\u{1F63C}', ':scream_cat:': '\u{1F640}',
    ':crying_cat_face:': '\u{1F63F}', ':pouting_cat:': '\u{1F63E}',
    ':sunny:': '\u{2600}\u{FE0F}', ':umbrella:': '\u{2602}\u{FE0F}', ':cloud:': '\u{2601}\u{FE0F}',
    ':rainbow:': '\u{1F308}', ':zap:': '\u{26A1}', ':snowflake:': '\u{2744}\u{FE0F}',
    ':fire:': '\u{1F525}', ':sparkles:': '\u{2728}', ':star2:': '\u{1F31F}',
    ':dizzy:': '\u{1F4AB}', ':boom:': '\u{1F4A5}', ':collision:': '\u{1F4A5}',
    ':anger:': '\u{1F4A2}', ':sweat_drops:': '\u{1F4A6}', ':droplet:': '\u{1F4A7}',
    ':dash:': '\u{1F4A8}', ':poop:': '\u{1F4A9}', ':muscle:': '\u{1F4AA}',
    ':ok_hand:': '\u{1F44C}', ':wave:': '\u{1F44B}', ':hand:': '\u{270B}',
    ':v:': '\u{270C}\u{FE0F}', ':crossed_fingers:': '\u{1F91E}', ':clap:': '\u{1F44F}',
    ':pray:': '\u{1F64F}', ':point_up:': '\u{261D}\u{FE0F}', ':point_down:': '\u{1F447}',
    ':point_left:': '\u{1F448}', ':point_right:': '\u{1F449}',
    '+1': '\u{1F44D}', ':thumbsup:': '\u{1F44D}', '-1': '\u{1F44E}', ':thumbsdown:': '\u{1F44E}',
    ':fist:': '\u{270A}', ':facepunch:': '\u{1F44A}', ':punch:': '\u{1F44A}',
    ':raised_hands:': '\u{1F64C}', ':hugs:': '\u{1F917}', ':writing_hand:': '\u{270D}\u{FE0F}',
    ':nail_care:': '\u{1F485}',
    // People
    ':baby:': '\u{1F476}', ':boy:': '\u{1F466}', ':girl:': '\u{1F467}',
    ':man:': '\u{1F468}', ':woman:': '\u{1F469}', ':older_man:': '\u{1F474}',
    ':older_woman:': '\u{1F475}', ':cop:': '\u{1F46E}', ':princess:': '\u{1F478}',
    ':santa:': '\u{1F385}', ':angel:': '\u{1F47C}', ':bride_with_veil:': '\u{1F470}',
    ':dancer:': '\u{1F483}', ':speaking_head:': '\u{1F5E3}\u{FE0F}',
    // Hearts
    ':heart:': '\u{2764}\u{FE0F}', ':yellow_heart:': '\u{1F49B}', ':green_heart:': '\u{1F49A}',
    ':blue_heart:': '\u{1F499}', ':purple_heart:': '\u{1F49C}', ':black_heart:': '\u{1F5A4}',
    ':broken_heart:': '\u{1F494}', ':two_hearts:': '\u{1F495}', ':sparkling_heart:': '\u{1F496}',
    ':heartpulse:': '\u{1F497}', ':heartbeat:': '\u{1F493}', ':revolving_hearts:': '\u{1F49E}',
    ':cupid:': '\u{1F498}', ':love_letter:': '\u{1F48C}', ':kiss:': '\u{1F48B}',
    ':100:': '\u{1F4AF}', ':1234:': '\u{1F522}',
    // Animals
    ':dog:': '\u{1F436}', ':cat:': '\u{1F431}', ':mouse:': '\u{1F42D}',
    ':hamster:': '\u{1F439}', ':rabbit:': '\u{1F430}', ':fox:': '\u{1F98A}',
    ':bear:': '\u{1F43B}', ':panda_face:': '\u{1F43C}', ':koala:': '\u{1F428}',
    ':tiger:': '\u{1F42F}', ':lion:': '\u{1F981}', ':cow:': '\u{1F42E}',
    ':pig:': '\u{1F437}', ':frog:': '\u{1F438}', ':monkey:': '\u{1F435}',
    ':chicken:': '\u{1F414}', ':bird:': '\u{1F426}', ':baby_chick:': '\u{1F424}',
    ':hatching_chick:': '\u{1F423}', ':hatched_chick:': '\u{1F425}',
    ':duck:': '\u{1F986}', ':eagle:': '\u{1F985}', ':owl:': '\u{1F989}',
    ':bat:': '\u{1F987}', ':wolf:': '\u{1F43A}', ':boar:': '\u{1F417}',
    ':horse:': '\u{1F434}', ':unicorn:': '\u{1F984}', ':bee:': '\u{1F41D}',
    ':bug:': '\u{1F41B}', ':butterfly:': '\u{1F98B}', ':snail:': '\u{1F40C}',
    ':shell:': '\u{1F41A}', ':crab:': '\u{1F980}', ':spider:': '\u{1F577}\u{FE0F}',
    ':turtle:': '\u{1F422}', ':snake:': '\u{1F40D}', ':dragon:': '\u{1F409}',
    ':whale:': '\u{1F433}', ':dolphin:': '\u{1F42C}', ':fish:': '\u{1F41F}',
    ':octopus:': '\u{1F419}', ':tropical_fish:': '\u{1F420}',
    // Food
    ':apple:': '\u{1F34E}', ':green_apple:': '\u{1F34F}', ':banana:': '\u{1F34C}',
    ':cherries:': '\u{1F352}', ':grapes:': '\u{1F347}', ':lemon:': '\u{1F34B}',
    ':melon:': '\u{1F348}', ':orange:': '\u{1F34A}', ':peach:': '\u{1F351}',
    ':pear:': '\u{1F350}', ':pineapple:': '\u{1F34D}', ':strawberry:': '\u{1F353}',
    ':watermelon:': '\u{1F349}', ':pizza:': '\u{1F355}', ':hamburger:': '\u{1F354}',
    ':fries:': '\u{1F35F}', ':hotdog:': '\u{1F32D}', ':taco:': '\u{1F32E}',
    ':burrito:': '\u{1F32F}', ':egg:': '\u{1F95A}', ':bread:': '\u{1F35E}',
    ':cheese:': '\u{1F9C0}', ':coffee:': '\u{2615}', ':tea:': '\u{1F375}',
    ':beer:': '\u{1F37A}', ':beers:': '\u{1F37B}', ':wine_glass:': '\u{1F377}',
    ':cocktail:': '\u{1F378}', ':tropical_drink:': '\u{1F379}', ':champagne:': '\u{1F37E}',
    ':cake:': '\u{1F370}', ':cookie:': '\u{1F36A}', ':chocolate_bar:': '\u{1F36B}',
    ':candy:': '\u{1F36C}', ':lollipop:': '\u{1F36D}', ':icecream:': '\u{1F366}',
    ':ice_cream:': '\u{1F368}',
    // Activities
    ':soccer:': '\u{26BD}', ':basketball:': '\u{1F3C0}', ':football:': '\u{1F3C8}',
    ':baseball:': '\u{26BE}', ':tennis:': '\u{1F3BE}', ':golf:': '\u{26F3}',
    ':swimmer:': '\u{1F3CA}', ':runner:': '\u{1F3C3}', ':ski:': '\u{1F3BF}',
    ':bicyclist:': '\u{1F6B4}', ':video_game:': '\u{1F3AE}', ':game_die:': '\u{1F3B2}',
    ':dart:': '\u{1F3AF}', ':guitar:': '\u{1F3B8}', ':musical_note:': '\u{1F3B5}',
    ':notes:': '\u{1F3B6}', ':headphones:': '\u{1F3A7}', ':microphone:': '\u{1F3A4}',
    ':clapper:': '\u{1F3AC}', ':trophy:': '\u{1F3C6}', ':medal:': '\u{1F3C5}',
    ':rocket:': '\u{1F680}', ':airplane:': '\u{2708}\u{FE0F}', ':car:': '\u{1F697}',
    ':taxi:': '\u{1F695}', ':bus:': '\u{1F68C}', ':train:': '\u{1F686}',
    ':bike:': '\u{1F6B2}', ':anchor:': '\u{2693}', ':ship:': '\u{1F6A2}',
    // Objects
    ':watch:': '\u{231A}', ':iphone:': '\u{1F4F1}', ':computer:': '\u{1F4BB}',
    ':keyboard:': '\u{2328}\u{FE0F}', ':desktop:': '\u{1F5A5}\u{FE0F}',
    ':printer:': '\u{1F5A8}\u{FE0F}', ':mouse_three_button:': '\u{1F5B1}\u{FE0F}',
    ':trackball:': '\u{1F5B2}\u{FE0F}', ':joystick:': '\u{1F579}\u{FE0F}',
    ':compression:': '\u{1F5DC}\u{FE0F}', ':minidisc:': '\u{1F4BD}',
    ':floppy_disk:': '\u{1F4BE}', ':cd:': '\u{1F4BF}', ':dvd:': '\u{1F4C0}',
    ':camera:': '\u{1F4F7}', ':video_camera:': '\u{1F4F9}',
    ':movie_camera:': '\u{1F3A5}', ':telephone:': '\u{260E}\u{FE0F}',
    ':pager:': '\u{1F4DF}', ':fax:': '\u{1F4E0}', ':satellite:': '\u{1F4E1}',
    ':bulb:': '\u{1F4A1}', ':flashlight:': '\u{1F526}', ':books:': '\u{1F4DA}',
    ':book:': '\u{1F4D6}', ':notebook:': '\u{1F4D3}', ':notebook_with_decorative_cover:': '\u{1F4D4}',
    ':ledger:': '\u{1F4D2}', ':scroll:': '\u{1F4DC}', ':page_facing_up:': '\u{1F4C4}',
    ':newspaper:': '\u{1F4F0}', ':envelope:': '\u{2709}\u{FE0F}',
    ':email:': '\u{2709}\u{FE0F}', ':inbox_tray:': '\u{1F4E5}',
    ':outbox_tray:': '\u{1F4E4}', ':package:': '\u{1F4E6}',
    ':label:': '\u{1F3F7}\u{FE0F}', ':moneybag:': '\u{1F4B0}',
    ':money_with_wings:': '\u{1F4B8}', ':credit_card:': '\u{1F4B3}',
    ':gem:': '\u{1F48E}', ':wrench:': '\u{1F527}', ':hammer:': '\u{1F528}',
    ':pick:': '\u{26CF}\u{FE0F}', ':nut_and_bolt:': '\u{1F529}',
    ':gear:': '\u{2699}\u{FE0F}', ':chains:': '\u{26D3}\u{FE0F}',
    ':microscope:': '\u{1F52C}', ':telescope:': '\u{1F52D}', ':satellite_antenna:': '\u{1F4E1}',
    ':syringe:': '\u{1F48A}', ':pill:': '\u{1F48A}',
    ':door:': '\u{1F6AA}', ':bed:': '\u{1F6CF}\u{FE0F}', ':couch:': '\u{1F6CB}\u{FE0F}',
    ':toilet:': '\u{1F6BD}', ':shower:': '\u{1F6BF}', ':bathtub:': '\u{1F6C1}',
    // Symbols
    ':warning:': '\u{26A0}\u{FE0F}', ':no_entry:': '\u{26D4}',
    ':no_entry_sign:': '\u{1F6AB}', ':no_smoking:': '\u{1F6AD}',
    ':checkered_flag:': '\u{1F3C1}', ':triangular_flag_on_post:': '\u{1F6A9}',
    ':crossed_flags:': '\u{1F38C}', ':flag_black:': '\u{1F3F4}',
    ':check:': '\u{2705}', ':x:': '\u{274C}', ':exclamation:': '\u{2757}',
    ':question:': '\u{2753}', ':grey_exclamation:': '\u{2755}', ':grey_question:': '\u{2754}',
    ':bangbang:': '\u{203C}\u{FE0F}', ':interrobang:': '\u{2049}\u{FE0F}',
    ':copyright:': '\u{00A9}\u{FE0F}', ':registered:': '\u{00AE}\u{FE0F}', ':tm:': '\u{2122}\u{FE0F}',
    ':information_source:': '\u{2139}\u{FE0F}', ':m:': '\u{24C2}\u{FE0F}',
    ':white_check_mark:': '\u{2705}', ':heavy_check_mark:': '\u{2714}\u{FE0F}',
    ':arrows_clockwise:': '\u{1F503}', ':arrows_counterclockwise:': '\u{1F504}',
    ':arrow_up:': '\u{2B06}\u{FE0F}', ':arrow_down:': '\u{2B07}\u{FE0F}',
    ':arrow_left:': '\u{2B05}\u{FE0F}', ':arrow_right:': '\u{27A1}\u{FE0F}',
    ':arrow_upper_right:': '\u{2197}\u{FE0F}', ':arrow_lower_right:': '\u{2198}\u{FE0F}',
    ':arrow_upper_left:': '\u{2196}\u{FE0F}', ':arrow_lower_left:': '\u{2199}\u{FE0F}',
    ':leftwards_arrow_with_hook:': '\u{21A9}\u{FE0F}', ':arrow_right_hook:': '\u{21AA}\u{FE0F}',
    ':hash:': '\u{0023}\u{20E3}', ':keycap_star': '\u{002A}\u{20E3}',
    ':zero:': '\u{0030}\u{20E3}', ':one:': '\u{0031}\u{20E3}',
    ':two:': '\u{0032}\u{20E3}', ':three:': '\u{0033}\u{20E3}',
    ':four:': '\u{0034}\u{20E3}', ':five:': '\u{0035}\u{20E3}',
    ':six:': '\u{0036}\u{20E3}', ':seven:': '\u{0037}\u{20E3}',
    ':eight:': '\u{0038}\u{20E3}', ':nine:': '\u{0039}\u{20E3}',
    ':new:': '\u{1F195}', ':free:': '\u{1F193}', ':cool:': '\u{1F192}',
    ':top:': '\u{1F51D}', ':soon:': '\u{1F51C}', ':back:': '\u{1F519}',
    ':on:': '\u{1F51B}', ':end:': '\u{1F51A}', ':beginner:': '\u{1F530}',
    ':trident:': '\u{1F531}', ':recycle:': '\u{267B}\u{FE0F}',
    ':wheelchair:': '\u{267F}', ':parking:': '\u{1F17F}\u{FE0F}',
    ':part_alternation_mark:': '\u{303D}\u{FE0F}', ':congratulations:': '\u{3297}\u{FE0F}',
    ':secret:': '\u{3299}\u{FE0F}', ':wavy_dash:': '\u{3030}\u{FE0F}',
    ':curly_loop:': '\u{27B0}', ':loop:': '\u{27BF}',
    ':spider_web:': '\u{1F578}\u{FE0F}',
    // Nature
    ':seedling:': '\u{1F331}', ':herb:': '\u{1F33F}', ':palm_tree:': '\u{1F334}',
    ':evergreen_tree:': '\u{1F332}', ':deciduous_tree:': '\u{1F333}',
    ':cactus:': '\u{1F335}', ':tulip:': '\u{1F337}', ':cherry_blossom:': '\u{1F338}',
    ':rose:': '\u{1F339}', ':hibiscus:': '\u{1F33A}', ':sunflower:': '\u{1F33B}',
    ':blossom:': '\u{1F33C}', ':bouquet:': '\u{1F490}',
    // Misc useful
    ':memo:': '\u{1F4DD}', ':pencil2:': '\u{270F}\u{FE0F}', ':pen:': '\u{1F58A}\u{FE0F}',
    ':paintbrush:': '\u{1F58C}\u{FE0F}', ':crayon:': '\u{1F58D}\u{FE0F}',
    ':mag:': '\u{1F50D}', ':mag_right:': '\u{1F50E}', ':lock:': '\u{1F512}',
    ':unlock:': '\u{1F513}', ':key:': '\u{1F511}', ':bell:': '\u{1F514}',
    ':no_bell:': '\u{1F515}', ':bookmark:': '\u{1F516}',
    ':link:': '\u{1F517}', ':paperclip:': '\u{1F4CE}',
    ':scissors:': '\u{2702}\u{FE0F}', ':triangular_ruler:': '\u{1F4D0}',
    ':straight_ruler:': '\u{1F4CF}', ':pushpin:': '\u{1F4CC}',
    ':round_pushpin:': '\u{1F4CD}', ':bar_chart:': '\u{1F4CA}',
    ':chart_with_upwards_trend:': '\u{1F4C8}', ':chart_with_downwards_trend:': '\u{1F4C9}',
    ':date:': '\u{1F4C5}', ':calendar:': '\u{1F4C6}',
    ':alarm_clock:': '\u{23F0}', ':stopwatch:': '\u{23F1}\u{FE0F}',
    ':timer_clock:': '\u{23F2}\u{FE0F}', ':hourglass:': '\u{231B}',
    ':hourglass_flowing_sand:': '\u{23F3}',
    ':mailbox:': '\u{1F4EB}', ':mailbox_closed:': '\u{1F4EA}',
    ':mailbox_with_mail:': '\u{1F4EC}', ':mailbox_with_no_mail:': '\u{1F4ED}',
    ':postbox:': '\u{1F4EE}', ':postal_horn:': '\u{1F4EF}',
    ':globe_with_meridians:': '\u{1F310}', ':earth_africa:': '\u{1F30D}',
    ':earth_americas:': '\u{1F30E}', ':earth_asia:': '\u{1F30F}',
    ':smoking:': '\u{1F6AC}', ':gun:': '\u{1F52B}', ':bomb:': '\u{1F4A3}',
    ':hole:': '\u{1F573}\u{FE0F}', ':eye:': '\u{1F441}\u{FE0F}',
    ':speech_balloon:': '\u{1F4AC}', ':thought_balloon:': '\u{1F4AD}',
  },

  replaceEmojis(text) {
    return text.replace(/:[\w+\-]+:/g, (match) => this.emojiMap[match] || match);
  },

  /* ===== Custom block processing ===== */
  processCustomBlocks(md) {
    md = this.processMermaidBlocks(md);
    md = this.processDownloads(md);
    md = this.processTabs(md);
    md = this.processSteps(md);
    return md;
  },

  processMermaidBlocks(md) {
    const lines = md.split('\n');
    const result = [];
    let inCode = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!inCode && line.trimStart().startsWith('```mermaid') && !line.startsWith(' ') && !line.startsWith('\t')) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        result.push(`<div class="mermaid">\n${codeLines.join('\n').trim()}\n</div>`);
        continue;
      }
      if (/^```/.test(line)) inCode = !inCode;
      result.push(line);
    }
    return result.join('\n');
  },

  processTabs(md) {
    const lines = md.split('\n');
    const result = [];
    let i = 0;
    let inCode = false;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) inCode = !inCode;
      if (!inCode && line.startsWith('+++')) {
        const tabs = [];
        while (i < lines.length && lines[i].startsWith('+++')) {
          const title = lines[i].slice(3).trim();
          if (!title) { i++; break; }
          i++;
          const contentLines = [];
          while (i < lines.length && !lines[i].startsWith('+++')) {
            contentLines.push(lines[i]);
            i++;
          }
          tabs.push({ title, content: contentLines.join('\n').trim() });
        }
        if (tabs.length) result.push(this.buildTabsHTML(tabs));
      } else {
        result.push(lines[i]);
        i++;
      }
    }
    return result.join('\n');
  },

  buildTabsHTML(tabs) {
    let html = '<div class="tabs"><div class="tab-nav">';
    tabs.forEach((t, i) => {
      html += `<button class="tab-btn${i === 0 ? ' active' : ''}">${t.title}</button>`;
    });
    html += '</div>';
    tabs.forEach((t, i) => {
      let inner = t.content;
      inner = this.processCustomBlocks(inner);
      inner = this.replaceEmojis(inner);
      const rendered = marked.parse(inner, { gfm: true });
      html += `<div class="tab-panel${i === 0 ? ' active' : ''}">${rendered}</div>`;
    });
    html += '</div>';
    return html;
  },

  processSteps(md) {
    const lines = md.split('\n');
    const result = [];
    let i = 0;
    let inCode = false;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) inCode = !inCode;
      if (!inCode && line.startsWith('>>>')) {
        const steps = [];
        while (i < lines.length && lines[i].startsWith('>>>')) {
          const title = lines[i].slice(3).trim();
          i++;
          const contentLines = [];
          while (i < lines.length) {
            const l = lines[i];
            if (l.startsWith('>>>')) break;
            if (/^#{1,6}\s/.test(l) || /^-{3,}\s*$/.test(l)) break;
            contentLines.push(l);
            i++;
          }
          steps.push({ title, content: contentLines.join('\n').trim() });
        }
        if (steps.length) result.push(this.buildStepsHTML(steps));
      } else {
        result.push(line);
        i++;
      }
    }
    return result.join('\n');
  },

  buildStepsHTML(steps) {
    let html = '<div class="steps">';
    steps.forEach((s, i) => {
      let inner = s.content;
      inner = this.processCustomBlocks(inner);
      inner = this.replaceEmojis(inner);
      const rendered = marked.parse(inner, { gfm: true });
      html += `<div class="step"><div class="step-header"><span class="step-number">${i + 1}</span>${s.title}</div><div class="step-content">${rendered}</div></div>`;
    });
    html += '</div>';
    return html;
  },

  processDownloads(md) {
    const lines = md.split('\n');
    const result = [];
    let inCode = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^```/.test(line)) inCode = !inCode;
      if (!inCode && line.startsWith('!DOWNLOAD ')) {
        const args = line.slice(10).trim();
        const parts = args.split(/\s+/);
        const filePath = parts[0];
        const name = parts.slice(1).join(' ') || filePath.split('/').pop();
        result.push(`<div class="file-download"><a href="${filePath}" download>${name}</a></div>`);
      } else {
        result.push(line);
      }
    }
    return result.join('\n');
  },

  initMermaid() {
    const els = document.querySelectorAll('.mermaid');
    if (!els.length || typeof mermaid === 'undefined') return;
    try {
      const visible = [];
      els.forEach((el) => {
        if (!el.hasAttribute('data-source')) {
          el.setAttribute('data-source', el.textContent.trim());
        }
        el.removeAttribute('data-processed');
        if (el.offsetParent !== null) {
          visible.push(el);
        }
      });
      if (visible.length) {
        mermaid.run({ nodes: visible });
      }
    } catch (e) {
      console.warn('Mermaid init failed:', e);
    }
  },

  setupTabHandlers() {
    document.querySelectorAll('.tabs').forEach((tabs) => {
      const nav = tabs.querySelector('.tab-nav');
      if (!nav) return;
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;
        const btns = Array.from(nav.children);
        const idx = btns.indexOf(btn);
        const panels = tabs.querySelectorAll('.tab-panel');
        btns.forEach((b) => b.classList.remove('active'));
        panels.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        if (panels[idx]) {
          panels[idx].classList.add('active');
          const mermaids = panels[idx].querySelectorAll('.mermaid');
          if (mermaids.length && typeof mermaid !== 'undefined') {
            mermaids.forEach((el) => {
              const src = el.getAttribute('data-source');
              if (src) el.textContent = src;
              el.removeAttribute('data-processed');
            });
            mermaid.run({ nodes: Array.from(mermaids) }).catch(() => {});
          }
        }
      });
    });
  },

  setupFavicon() {
    const favicon = this.manifest.site?.favicon;
    if (favicon) {
      const link = document.getElementById('favicon');
      const ext = favicon.split('.').pop().toLowerCase();
      const mime = ext === 'png' ? 'image/png' : ext === 'ico' ? 'image/x-icon' : 'image/svg+xml';
      link.type = mime;
      link.href = favicon;
    }
  },

  getPageTitle(path) {
    const siteTitle = this.manifest.site?.title || 'Docs';
    const name = path.replace(/\.md$/, '').split('/').pop();
    if (name === 'index') return siteTitle;
    return `${this.toTitle(name)} \u2014 ${siteTitle}`;
  },

  updateActiveLink(path) {
    document.querySelectorAll('#sidebar-content a').forEach((a) => a.classList.remove('active'));
    const active = document.querySelector(`#sidebar-content a[data-path="${path}"]`);
    if (active) active.classList.add('active');
  },

  /* ===== Anchor links ===== */
  addAnchorLinks() {
    const content = document.getElementById('markdown-content');
    content.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
      if (!h.id) {
        h.id = h.textContent
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'heading-link';
      h.parentNode.insertBefore(wrapper, h);
      wrapper.appendChild(h);
      const anchor = document.createElement('a');
      anchor.className = 'anchor-link';
      anchor.href = `#${h.id}`;
      anchor.textContent = '#';
      wrapper.appendChild(anchor);
    });
  },

  /* ===== Copy code button ===== */
  addCopyButtons() {
    const content = document.getElementById('markdown-content');
    content.querySelectorAll('pre').forEach((pre) => {
      if (pre.parentElement.classList.contains('code-block-wrapper')) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);
      const btn = document.createElement('button');
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      btn.addEventListener('click', async () => {
        const code = pre.querySelector('code');
        try {
          await navigator.clipboard.writeText(code ? code.textContent : pre.textContent);
          btn.textContent = 'Copied!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = 'Copy';
            btn.classList.remove('copied');
          }, 2000);
        } catch {
          btn.textContent = 'Failed';
        }
      });
      wrapper.appendChild(btn);
    });
  },

  /* ===== Table of Contents ===== */
  renderTOC() {
    const tocContent = document.getElementById('toc-content');
    tocContent.innerHTML = '';
    const headings = document.querySelectorAll('#markdown-content h2, #markdown-content h3');
    if (!headings.length) return;

    const links = [];
    headings.forEach((h) => {
      const tag = h.tagName.toLowerCase();
      const link = document.createElement('a');
      link.className = `toc-link toc-${tag}`;
      link.href = `#${h.id}`;
      link.textContent = h.textContent;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById(h.id).scrollIntoView({ behavior: 'smooth' });
      });
      tocContent.appendChild(link);
      links.push(link);
    });

    this.setupTOCScrollspy(links);
  },

  setupTOCScrollspy(links) {
    const headings = [];
    document.querySelectorAll('#markdown-content h2, #markdown-content h3').forEach((h) => {
      headings.push({ el: h, top: 0 });
    });

    const update = () => {
      const scrollY = window.scrollY + 100;
      let activeIdx = -1;
      for (let i = headings.length - 1; i >= 0; i--) {
        const rect = headings[i].el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        if (scrollY >= top) {
          activeIdx = i;
          break;
        }
      }
      links.forEach((l, i) => l.classList.toggle('active', i === activeIdx));
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  },

  /* ===== Prev / Next ===== */
  renderPageNav(path) {
    const nav = document.getElementById('page-nav');
    const idx = this.pageList.findIndex((p) => p.path === path);
    if (idx === -1 || this.pageList.length <= 1) {
      nav.classList.add('hidden');
      return;
    }
    nav.classList.remove('hidden');
    nav.innerHTML = '';

    const prev = idx > 0 ? this.pageList[idx - 1] : null;
    const next = idx < this.pageList.length - 1 ? this.pageList[idx + 1] : null;

    if (prev) {
      const a = document.createElement('a');
      a.className = 'nav-link nav-prev';
      a.href = `?page=${encodeURIComponent(prev.path.replace(/\.md$/, ''))}`;
      a.innerHTML = '<div class="nav-label">Previous</div><div class="nav-title">' +
        this.getNavTitle(prev) + '</div>';
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(prev.path);
      });
      nav.appendChild(a);
    } else {
      const div = document.createElement('div');
      div.style.flex = '1';
      nav.appendChild(div);
    }

    if (next) {
      const a = document.createElement('a');
      a.className = 'nav-link nav-next';
      a.href = `?page=${encodeURIComponent(next.path.replace(/\.md$/, ''))}`;
      a.innerHTML = '<div class="nav-label">Next</div><div class="nav-title">' +
        this.getNavTitle(next) + '</div>';
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(next.path);
      });
      nav.appendChild(a);
    }
  },

  getNavTitle(item) {
    const name = item.name.replace(/\.md$/, '');
    return name === 'index' ? 'Home' : this.toTitle(name);
  },
};

document.addEventListener('DOMContentLoaded', () => app.init());
