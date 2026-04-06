// ── HELPERS ──
function formatPrice(price) {
    return Math.round(price).toLocaleString('uk-UA');
}
function getBadge(product) {
    if (product.id % 5 === 0) return 'Хіт';
    if (product.id <= 5) return 'Новинка';
    return '';
}

// ── BURGER MENU ──
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
if (burger) {
    burger.addEventListener('click', () => {
        burger.classList.toggle('open');
        mobileMenu.classList.toggle('open');
    });
}
function closeMenu() {
    if (burger) burger.classList.remove('open');
    if (mobileMenu) mobileMenu.classList.remove('open');
}

// ── SCROLL ANIMATIONS ──
function observeFadeIn() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 80);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => observer.observe(el));
}

// ── КАТЕГОРІЇ (icons) ──
const categoryIcons = {
    'Футболки': '👕', 'Джинси': '👖', 'Сукні': '👗',
    'Верхній одяг': '🧥', 'Сорочки': '👔', 'Аксесуари': '🧣'
};

// ── ГОЛОВНА: завантаження товарів ──
async function loadFeaturedProducts() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    try {
        const res = await fetch('/api/products');
        const products = await res.json();
        document.getElementById('total-count').textContent = products.length + '+';
        grid.innerHTML = products.slice(0, 6).map(p => `
      <div class="product-card fade-in" onclick="window.location.href='/product.html?id=${p.id}'">
        <div class="product-img">${p.image}${getBadge(p) ? `<div class="product-badge">${getBadge(p)}</div>` : ''}</div>
        <div class="product-info">
          <div class="product-category">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-footer">
            <span class="product-price">${formatPrice(p.price)} грн</span>
            <button class="product-add" onclick="event.stopPropagation()">До кошика</button>
          </div>
        </div>
      </div>
    `).join('');
        observeFadeIn();
    } catch (err) {
        grid.innerHTML = '<div class="loading">Помилка завантаження</div>';
    }
}

// ── ГОЛОВНА: завантаження категорій ──
async function loadCategories() {
    const grid = document.getElementById('categories-grid');
    if (!grid) return;
    try {
        const res = await fetch('/api/categories');
        const categories = await res.json();
        grid.innerHTML = categories.map(c => `
      <div class="cat-card fade-in" onclick="window.location.href='/category.html?cat=${encodeURIComponent(c.category)}'">
        <div class="cat-icon">${categoryIcons[c.category] || '👕'}</div>
        <div class="cat-name">${c.category}</div>
        <div class="cat-count">${c.count} товарів</div>
      </div>
    `).join('');
        observeFadeIn();
    } catch (err) {
        grid.innerHTML = '<div class="loading">Помилка завантаження</div>';
    }
}

// ── AUTH ──
async function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const msg = document.getElementById('loginMsg');
    try {
        const res = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            msg.style.color = '#c9a96e';
            msg.textContent = '✓ Вхід успішний!';
            localStorage.setItem('token', data.token);
        } else {
            msg.style.color = '#e07070';
            msg.textContent = '✗ ' + data.message;
        }
    } catch {
        msg.style.color = '#e07070';
        msg.textContent = '✗ Помилка підключення до сервера';
    }
}

async function register() {
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirm').value;
    const msg = document.getElementById('regMsg');
    try {
        const res = await fetch('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, confirmPassword })
        });
        const data = await res.json();
        if (res.ok) {
            msg.style.color = '#c9a96e';
            msg.textContent = '✓ ' + data.message;
        } else {
            msg.style.color = '#e07070';
            msg.textContent = '✗ ' + data.message;
        }
    } catch {
        msg.style.color = '#e07070';
        msg.textContent = '✗ Помилка підключення до сервера';
    }
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProducts();
    loadCategories();
    observeFadeIn();
});