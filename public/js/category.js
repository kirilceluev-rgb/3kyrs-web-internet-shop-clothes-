function formatPrice(price) {
    return Math.round(price).toLocaleString('uk-UA');
}
function getBadge(product) {
    if (!product.in_stock) return '<div class="product-badge" style="background:#e07070">Немає</div>';
    if (product.id % 5 === 0) return '<div class="product-badge">Хіт</div>';
    if (product.id <= 5) return '<div class="product-badge">Новинка</div>';
    return '';
}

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

async function loadCategory() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('cat');
    if (!category) { window.location.href = '/'; return; }

    document.title = `VOGUE STORE — ${category}`;
    document.getElementById('cat-title').textContent = category;

    try {
        const res = await fetch(`/api/products?category=${encodeURIComponent(category)}`);
        const products = await res.json();
        const inStockCount = products.filter(p => p.in_stock).length;
        document.getElementById('cat-count').textContent = `${products.length} товарів · ${inStockCount} в наявності`;

        document.getElementById('cat-products-grid').innerHTML = products.map(p => `
      <div class="product-card fade-in" onclick="window.location.href='/product.html?id=${p.id}&back=${encodeURIComponent(window.location.href)}'"
           style="${!p.in_stock ? 'opacity:.7' : ''}">
        <div class="product-img" style="${!p.in_stock ? 'filter:grayscale(.5)' : ''}">
          ${p.image}
          ${getBadge(p)}
        </div>
        <div class="product-info">
          <div class="product-category">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-footer">
            <span class="product-price" style="${!p.in_stock ? 'color:var(--muted)' : ''}">${formatPrice(p.price)} грн</span>
            <button class="product-add" onclick="event.stopPropagation()" ${!p.in_stock ? 'disabled style="opacity:.4;cursor:not-allowed"' : ''}>
              ${p.in_stock ? 'До кошика' : 'Немає'}
            </button>
          </div>
        </div>
      </div>
    `).join('');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((e, i) => {
                if (e.isIntersecting) setTimeout(() => e.target.classList.add('visible'), i * 60);
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    } catch (err) {
        document.getElementById('cat-products-grid').innerHTML = '<div class="loading">Помилка завантаження</div>';
    }
}

document.addEventListener('DOMContentLoaded', loadCategory);