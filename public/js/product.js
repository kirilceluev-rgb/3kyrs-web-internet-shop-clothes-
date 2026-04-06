function formatPrice(price) {
    return Math.round(price).toLocaleString('uk-UA');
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

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const back = params.get('back');
    if (back) window.location.href = back;
    else window.history.back();
}

function selectSize(btn) {
    if (btn.disabled) return;
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function parseSizesStock(sizesStock) {
    if (!sizesStock) return {};
    const result = {};
    sizesStock.split(',').forEach(pair => {
        const [size, val] = pair.split(':');
        if (size) result[size.trim()] = val === '1';
    });
    return result;
}

let currentProduct = null;

function handleAddToCart() {
    if (!currentProduct || !currentProduct.in_stock) return;
    const activeSize = document.querySelector('.size-btn.active');
    if (!activeSize) {
        showToast('Будь ласка, оберіть розмір!');
        return;
    }
    addToCart(currentProduct, activeSize.textContent);
}

function handleToggleWish() {
    if (!currentProduct) return;
    toggleWishlist(currentProduct);
}

async function loadProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) { window.location.href = '/'; return; }

    try {
        const res = await fetch(`/api/products/${id}`);
        const p = await res.json();
        currentProduct = p;
        document.title = `VOGUE STORE — ${p.name}`;

        const sizes = p.sizes ? p.sizes.split(',') : [];
        const stockMap = parseSizesStock(p.sizes_stock);
        const inStock = p.in_stock === 1 || p.in_stock === true;

        const sizesHTML = sizes.map(s => {
            const size = s.trim();
            const available = stockMap[size] !== false;
            if (!inStock || !available) {
                return `<button class="size-btn" disabled style="opacity:.35;cursor:not-allowed;text-decoration:line-through" title="Немає в наявності">${size}</button>`;
            }
            return `<button class="size-btn" onclick="selectSize(this)">${size}</button>`;
        }).join('');

        const stockBadge = inStock
            ? `<span style="display:inline-flex;align-items:center;gap:6px;font-size:.75rem;letter-spacing:.15em;text-transform:uppercase;color:#6dbf7e;margin-bottom:24px"><span style="width:7px;height:7px;border-radius:50%;background:#6dbf7e;display:inline-block"></span> В наявності</span>`
            : `<span style="display:inline-flex;align-items:center;gap:6px;font-size:.75rem;letter-spacing:.15em;text-transform:uppercase;color:#e07070;margin-bottom:24px"><span style="width:7px;height:7px;border-radius:50%;background:#e07070;display:inline-block"></span> Немає в наявності</span>`;

        const inWish = isInWishlist(p.id);

        document.getElementById('product-content').innerHTML = `
      <div class="product-detail">
        <div class="product-detail-img" style="position:relative;${!inStock ? 'opacity:.5;filter:grayscale(.4)' : ''}">
          ${p.image}
          ${!inStock ? '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.4)"><span style="font-family:\'Playfair Display\',serif;font-size:1.2rem;letter-spacing:.2em;color:#e07070;text-transform:uppercase;border:1px solid #e07070;padding:12px 24px">Немає в наявності</span></div>' : ''}
        </div>
        <div class="product-detail-info">
          <div class="product-detail-category" onclick="window.location.href='/category.html?cat=${encodeURIComponent(p.category)}'">← ${p.category}</div>
          <div class="product-detail-name">${p.name}</div>
          <div class="product-detail-price">${formatPrice(p.price)} грн</div>
          ${stockBadge}
          <div class="product-detail-desc">${p.description}</div>
          <div class="sizes-label">Оберіть розмір</div>
          <div class="sizes-grid">${sizesHTML}</div>
          ${Object.values(stockMap).some(v => !v) ? '<div style="font-size:.75rem;color:var(--muted);margin-top:-24px;margin-bottom:32px">⚠ Закреслені розміри — немає в наявності</div>' : ''}
          <div class="product-detail-btns">
            <button class="btn-primary" onclick="handleAddToCart()" ${!inStock ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>
              ${inStock ? 'До кошика' : 'Немає в наявності'}
            </button>
            <button class="btn-outline" id="wish-btn" onclick="handleToggleWish()" style="${inWish ? 'border-color:var(--accent);color:var(--accent)' : ''}">
              ${inWish ? '♥ В бажаннях' : 'Додати до бажань'}
            </button>
          </div>
        </div>
      </div>
    `;
    } catch (err) {
        document.getElementById('product-content').innerHTML = '<div class="loading">Помилка завантаження</div>';
    }
}

document.addEventListener('DOMContentLoaded', loadProduct);