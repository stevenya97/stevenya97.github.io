const escapeHtml = (value = '') => value.replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

function setupMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('is-open')));
}

function setupLightbox() {
  const lightbox = document.querySelector('.lightbox');
  if (!lightbox) return;
  const image = lightbox.querySelector('img');
  const close = () => { lightbox.classList.remove('is-open'); lightbox.setAttribute('aria-hidden', 'true'); };
  document.querySelectorAll('[data-lightbox]').forEach((button) => button.addEventListener('click', () => {
    image.src = button.dataset.src;
    image.alt = button.dataset.alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.querySelector('.lightbox-close').focus();
  }));
  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
}

function markdownToHtml(markdown) {
  let html = escapeHtml(markdown.trim());
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>');
  html = html.replace(/^[-*] (.*)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (list) => `<ul>${list}</ul>`);
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  html = html.split(/\n{2,}/).map((block) => /^<(h[1-3]|ul|pre)/.test(block) ? block : `<p>${block.replace(/\n/g, '<br>')}</p>`).join('');
  return html;
}

async function loadBlog() {
  const list = document.querySelector('[data-blog-list]');
  const article = document.querySelector('[data-blog-article]');
  if (!list && !article) return;
  try {
    const response = await fetch(new URL('blog/index.json', document.baseURI));
    if (!response.ok) throw new Error('Blog index unavailable');
    const posts = (await response.json()).filter((item) => (
      item &&
      typeof item.title === 'string' &&
      typeof item.date === 'string' &&
      typeof item.slug === 'string' && /^[a-z0-9-]+$/.test(item.slug) &&
      typeof item.excerpt === 'string' &&
      typeof item.file === 'string' && /^[a-z0-9-]+\.md$/.test(item.file)
    ));
    const slug = new URLSearchParams(window.location.search).get('post');
    const post = posts.find((item) => item.slug === slug);
    if (article) {
      if (!post) { article.innerHTML = '<p class="empty-state">That post could not be found.</p>'; return; }
      article.hidden = false;
      const indexSection = document.querySelector('[data-blog-index]');
      if (indexSection) indexSection.hidden = true;
      article.querySelector('.post-date').textContent = post.date;
      article.querySelector('h1').textContent = post.title;
      const bodyResponse = await fetch(new URL(`blog/${post.file}`, document.baseURI));
      if (!bodyResponse.ok) throw new Error('Blog post unavailable');
      const body = await bodyResponse.text();
      article.querySelector('.markdown-body').innerHTML = markdownToHtml(body);
    }
    if (list) {
      list.innerHTML = posts.map((item) => `<a class="post-card" href="blog.html?post=${encodeURIComponent(item.slug)}"><time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date)}</time><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.excerpt)}</p></a>`).join('');
    }
  } catch (error) {
    if (article && new URLSearchParams(window.location.search).has('post')) {
      article.hidden = false;
      article.querySelector('.markdown-body').innerHTML = '<p class="empty-state">This post could not be loaded. Confirm that the site is running through a local web server and that the Markdown file exists in <code>site/blog/</code>.</p>';
    } else if (list) {
      list.innerHTML = '<p class="empty-state">Blog posts could not be loaded. Confirm that the site is running through a local web server and that <code>site/blog/index.json</code> exists.</p>';
    }
  }
}

setupMenu();
setupLightbox();
loadBlog();
