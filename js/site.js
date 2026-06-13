/* ============================================================
   SizhuAtelier — Site JavaScript
   Cart · Navigation · Language · Animations
   ============================================================ */

/* ── Cart State ──────────────────────────────────────────── */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('sizhu_cart') || '[]'); } catch(e) { cart = []; }

function saveCart() {
  try { localStorage.setItem('sizhu_cart', JSON.stringify(cart)); } catch(e) {}
}

function renderCart() {
  const body = document.getElementById('cart-body');
  const counts = document.querySelectorAll('.cart-count');
  const subtotalEl = document.getElementById('cart-subtotal-val');

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

  counts.forEach(el => {
    el.textContent = totalQty;
    el.style.display = totalQty > 0 ? 'flex' : 'none';
  });
  if (subtotalEl) subtotalEl.textContent = '€\u00a0' + totalPrice.toFixed(2);

  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">四柱</div>
        <p>${t('cart.empty')}</p>
        <a href="shop.html" class="btn btn-ghost" style="margin-top:1.5rem">${t('cart.browse')}</a>
      </div>`;
    return;
  }

  body.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-thumb">${item.char || '◈'}</div>
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">${item.meta || ''}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateQty(${i},-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${i},1)">+</button>
        </div>
        <span class="cart-item-remove" onclick="removeItem(${i})">${t('cart.remove')}</span>
      </div>
      <div class="cart-item-price">€\u00a0${(item.price * item.qty).toFixed(2)}</div>
    </div>`).join('');
}

function addToCart(product) {
  const existing = cart.find(i => i.id === product.id && i.meta === product.meta);
  if (existing) existing.qty++;
  else cart.push({ ...product, qty: 1 });
  saveCart(); renderCart(); openCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart(); renderCart();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) removeItem(index);
  else { saveCart(); renderCart(); }
}

window.addToCart = addToCart;
window.removeItem = removeItem;
window.updateQty = updateQty;

/* ── Cart Drawer ─────────────────────────────────────────── */
function openCart() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}
window.openCart = openCart;
window.closeCart = closeCart;

/* ── Translations ────────────────────────────────────────── */
const TRANSLATIONS = {
  de: {
    'announce':        '✦ Kostenloser Versand ab €80\u2002·\u2002Handgefertigt in Deutschland\u2002·\u2002Druck auf Premium-Papier ✦',
    'nav.col':         'Kollektionen',
    'nav.occ':         'Anlass',
    'nav.atelier':     'Atelier',
    'nav.inspiration': 'Inspiration',
    'nav.about':       'Über uns',
    'nav.contact':     'Kontakt',
    'cart.title':      'Warenkorb',
    'cart.empty':      'Dein Warenkorb ist leer.',
    'cart.browse':     'Kollektion entdecken',
    'cart.remove':     'Entfernen',
    'cart.subtotal':   'Zwischensumme',
    'cart.checkout':   'Zur Kasse',
    'cart.note':       'Versandkosten werden im Checkout berechnet.',
    'footer.claim':    'Astrologische Kunst für deine kosmische Geschichte.'
  },
  en: {
    'announce':        '✦ Free shipping from €80\u2002·\u2002Handcrafted in Germany\u2002·\u2002Premium paper print ✦',
    'nav.col':         'Collections',
    'nav.occ':         'Occasion',
    'nav.atelier':     'Atelier',
    'nav.inspiration': 'Inspiration',
    'nav.about':       'About',
    'nav.contact':     'Contact',
    'cart.title':      'Cart',
    'cart.empty':      'Your cart is empty.',
    'cart.browse':     'Explore Collection',
    'cart.remove':     'Remove',
    'cart.subtotal':   'Subtotal',
    'cart.checkout':   'Checkout',
    'cart.note':       'Shipping costs calculated at checkout.',
    'footer.claim':    'Astrological art for your cosmic story.'
  }
};

let lang = 'de';
try { lang = localStorage.getItem('sizhu_lang') || 'de'; } catch(e) {}

function t(key) { return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || (TRANSLATIONS['de'][key]) || key; }

function applyLang() {
  const translations = TRANSLATIONS[lang];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (translations[key]) el.textContent = translations[key];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.dataset.i18nPh;
    if (translations[key]) el.placeholder = translations[key];
  });
  document.querySelectorAll('.lang-toggle button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
  document.documentElement.lang = lang;
}

function setLang(l) {
  lang = l;
  try { localStorage.setItem('sizhu_lang', l); } catch(e) {}
  applyLang();
  renderCart();
}
window.setLang = setLang;

/* ── Mobile Menu ─────────────────────────────────────────── */
function initMobileMenu() {
  const btn  = document.querySelector('.menu-btn');
  const menu = document.querySelector('.mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-nav-group-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const sub = toggle.nextElementSibling;
      const isOpen = sub.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
    });
  });
}

/* ── Scroll Animations ───────────────────────────────────── */
function initScrollAnim() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.fade-up,.fade-in').forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -32px 0px' });
  document.querySelectorAll('.fade-up,.fade-in').forEach(el => obs.observe(el));
}

/* ── FAQ Accordion ───────────────────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

/* ── Filter Tags ─────────────────────────────────────────── */
function initFilters() {
  document.querySelectorAll('.filter-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      const cat = tag.dataset.cat || 'all';
      document.querySelectorAll('.product-card[data-cat]').forEach(card => {
        card.style.display = (cat === 'all' || card.dataset.cat === cat) ? '' : 'none';
      });
    });
  });
}

/* ── Product Gallery ─────────────────────────────────────── */
function initProductGallery() {
  const thumbs = document.querySelectorAll('.gallery-thumb');
  const mainImg = document.getElementById('gallery-main-img');
  if (!thumbs.length || !mainImg) return;

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      // In production: swap the main SVG/image here
    });
  });
}

/* ── Product Form ────────────────────────────────────────── */
function initProductForm() {
  const form = document.getElementById('product-form');
  if (!form) return;

  document.querySelectorAll('.size-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.size-opt').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data  = new FormData(form);
    const name  = (data.get('person-name') || '').trim() || 'Personalisiert';
    const date  = (data.get('birth-date') || '').trim();
    const size  = document.querySelector('.size-opt.active')?.textContent.trim() || 'A3';
    const meta  = [size, name, date].filter(Boolean).join(' · ');

    addToCart({
      id:    form.dataset.productId   || 'product',
      name:  form.dataset.productName || 'Poster',
      price: parseFloat(form.dataset.price || '69'),
      char:  form.dataset.char        || '四',
      meta:  meta
    });
  });
}

/* ── Newsletter Form ─────────────────────────────────────── */
function initNewsletterForm() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.newsletter-submit');
      if (btn) { btn.textContent = '✓'; btn.disabled = true; }
    });
  });
}

/* ── Sticky header shadow on scroll ─────────────────────── */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 8
      ? '0 2px 20px rgba(42,36,32,0.08)'
      : '';
  }, { passive: true });
}

/* ── Init ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  applyLang();
  initMobileMenu();
  initScrollAnim();
  initFAQ();
  initFilters();
  initProductGallery();
  initProductForm();
  initNewsletterForm();
  initHeaderScroll();

  document.querySelectorAll('[data-open-cart]').forEach(btn =>
    btn.addEventListener('click', openCart)
  );
  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
});
