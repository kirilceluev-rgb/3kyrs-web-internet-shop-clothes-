// ── КОШИК ──
function getCart() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
}
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}
function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = total;
        el.style.display = total > 0 ? 'inline-flex' : 'none';
    });
}
function addToCart(product, size) {
    const cart = getCart();
    const key = `${product.id}_${size}`;
    const existing = cart.find(i => i.key === key);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({
            key, id: product.id, name: product.name,
            price: product.price, image: product.image,
            category: product.category, size, qty: 1
        });
    }
    saveCart(cart);
    showToast(`"${product.name}" додано до кошика!`);
}
function removeFromCart(key) {
    const cart = getCart().filter(i => i.key !== key);
    saveCart(cart);
    renderCartPanel();
}
function changeQty(key, delta) {
    const cart = getCart();
    const item = cart.find(i => i.key === key);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) return removeFromCart(key);
    }
    saveCart(cart);
    renderCartPanel();
}

function openCart() {
    document.getElementById('cart-overlay').classList.add('open');
    renderCartPanel();
}
function closeCart() {
    document.getElementById('cart-overlay').classList.remove('open');
}

function renderCartPanel() {
    const cart = getCart();
    const body = document.getElementById('cart-body');
    const footer = document.getElementById('cart-footer');
    if (!body) return;
    if (cart.length === 0) {
        body.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--muted)"><div style="font-size:3rem;margin-bottom:16px">🛒</div><p style="letter-spacing:.1em;text-transform:uppercase;font-size:.8rem">Кошик порожній</p></div>';
        footer.innerHTML = '';
        return;
    }
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    body.innerHTML = cart.map(item => `
    <div style="display:flex;gap:16px;padding:20px 0;border-bottom:1px solid var(--border)">
      <div style="width:70px;height:90px;background:var(--surface);display:flex;align-items:center;justify-content:center;font-size:2rem;flex-shrink:0">${item.image}</div>
      <div style="flex:1;min-width:0">
        <div style="font-family:'Playfair Display',serif;font-size:.95rem;margin-bottom:4px">${item.name}</div>
        <div style="font-size:.7rem;color:var(--muted);letter-spacing:.15em;text-transform:uppercase;margin-bottom:8px">Розмір: ${item.size}</div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div style="display:flex;align-items:center;gap:8px">
            <button onclick="changeQty('${item.key}',-1)" style="background:transparent;border:1px solid var(--border);color:var(--text);width:28px;height:28px;cursor:pointer;font-size:1rem">−</button>
            <span style="font-size:.9rem;min-width:20px;text-align:center">${item.qty}</span>
            <button onclick="changeQty('${item.key}',1)" style="background:transparent;border:1px solid var(--border);color:var(--text);width:28px;height:28px;cursor:pointer;font-size:1rem">+</button>
          </div>
          <span style="color:var(--accent);font-weight:500">${Math.round(item.price * item.qty).toLocaleString('uk-UA')} грн</span>
        </div>
      </div>
      <button onclick="removeFromCart('${item.key}')" style="background:transparent;border:none;color:var(--muted);cursor:pointer;font-size:1.2rem;align-self:flex-start;padding:4px">×</button>
    </div>
  `).join('');
    footer.innerHTML = `
    <div style="border-top:1px solid var(--border);padding-top:20px;margin-top:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
        <span style="font-size:.75rem;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)">Разом</span>
        <span style="font-family:'Playfair Display',serif;font-size:1.6rem;color:var(--accent)">${Math.round(total).toLocaleString('uk-UA')} грн</span>
      </div>
      ${total >= 1500 ? '<div style="font-size:.75rem;color:#6dbf7e;margin-bottom:16px;letter-spacing:.1em">✓ Безкоштовна доставка</div>' : `<div style="font-size:.75rem;color:var(--muted);margin-bottom:16px">До безкоштовної доставки: ${Math.round(1500 - total).toLocaleString('uk-UA')} грн</div>`}
      <button class="btn-primary" style="width:100%">Оформити замовлення</button>
    </div>
  `;
}

// ── СПИСОК БАЖАНЬ ──
function getWishlist() {
    return JSON.parse(localStorage.getItem('wishlist') || '[]');
}
function saveWishlist(list) {
    localStorage.setItem('wishlist', JSON.stringify(list));
    updateWishlistCount();
}
function updateWishlistCount() {
    const count = getWishlist().length;
    document.querySelectorAll('.wish-count').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'inline-flex' : 'none';
    });
}
function toggleWishlist(product) {
    const list = getWishlist();
    const idx = list.findIndex(i => i.id === product.id);
    if (idx >= 0) {
        list.splice(idx, 1);
        showToast(`"${product.name}" видалено зі списку бажань`);
    } else {
        list.push({ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category });
        showToast(`"${product.name}" додано до бажань! ♥`);
    }
    saveWishlist(list);
    updateWishBtn(product.id);
}
function isInWishlist(id) {
    return getWishlist().some(i => i.id === id);
}
function updateWishBtn(id) {
    const btn = document.getElementById('wish-btn');
    if (btn) {
        const inList = isInWishlist(id);
        btn.textContent = inList ? '♥ В бажаннях' : 'Додати до бажань';
        btn.style.borderColor = inList ? 'var(--accent)' : '';
        btn.style.color = inList ? 'var(--accent)' : '';
    }
}

function openWishlist() {
    document.getElementById('wish-overlay').classList.add('open');
    renderWishlistPanel();
}
function closeWishlist() {
    document.getElementById('wish-overlay').classList.remove('open');
}
function renderWishlistPanel() {
    const list = getWishlist();
    const body = document.getElementById('wish-body');
    if (!body) return;
    if (list.length === 0) {
        body.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--muted)"><div style="font-size:3rem;margin-bottom:16px">♡</div><p style="letter-spacing:.1em;text-transform:uppercase;font-size:.8rem">Список бажань порожній</p></div>';
        return;
    }
    body.innerHTML = list.map(item => `
    <div style="display:flex;gap:16px;padding:20px 0;border-bottom:1px solid var(--border);cursor:pointer" onclick="window.location.href='/product.html?id=${item.id}'">
      <div style="width:70px;height:90px;background:var(--surface);display:flex;align-items:center;justify-content:center;font-size:2rem;flex-shrink:0">${item.image}</div>
      <div style="flex:1">
        <div style="font-family:'Playfair Display',serif;font-size:.95rem;margin-bottom:4px">${item.name}</div>
        <div style="font-size:.7rem;color:var(--muted);letter-spacing:.15em;text-transform:uppercase;margin-bottom:8px">${item.category}</div>
        <div style="color:var(--accent);font-weight:500">${Math.round(item.price).toLocaleString('uk-UA')} грн</div>
      </div>
      <button onclick="event.stopPropagation();removeFromWishlist(${item.id})" style="background:transparent;border:none;color:var(--muted);cursor:pointer;font-size:1.2rem;align-self:flex-start;padding:4px">×</button>
    </div>
  `).join('');
}
function removeFromWishlist(id) {
    const list = getWishlist().filter(i => i.id !== id);
    saveWishlist(list);
    renderWishlistPanel();
}

// ── TOAST ──
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    updateWishlistCount();
});