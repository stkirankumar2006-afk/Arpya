/* =====================================================================
   Arpya – app.js
   Handles: Products, Cart, Login Modal, Dropdowns
   ===================================================================== */

// ────────── CART STATE ──────────
let cart = JSON.parse(localStorage.getItem('arpya_cart') || '[]');

function saveCart() {
    localStorage.setItem('arpya_cart', JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    if (total > 0) {
        badge.textContent = total > 99 ? '99+' : total;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// ────────── TOAST NOTIFICATION ──────────
function showToast(msg) {
    let toast = document.getElementById('arpyaToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'arpyaToast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

// ────────── ADD TO CART ──────────
function addToCart(btnElement, product) {
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();

    // Button feedback
    const original = btnElement.innerHTML;
    btnElement.innerHTML = '<i class="fa-solid fa-check"></i> ADDED';
    btnElement.style.background = '#ff9f00';
    btnElement.style.color = '#fff';
    btnElement.style.borderColor = '#ff9f00';

    showToast(`"${product.title}" added to cart!`);

    setTimeout(() => {
        btnElement.innerHTML = original;
        btnElement.style.background = '#fff';
        btnElement.style.color = 'var(--text-dark)';
        btnElement.style.borderColor = '#d7d7d7';
    }, 2000);
}

// ────────── CART SIDEBAR ──────────
function openCart(e) {
    if (e) e.preventDefault();
    closeAllDropdowns();
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartSidebar').classList.add('open');
    renderCartSidebar();
}

function closeCart() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartSidebar').classList.remove('open');
}

function renderCartSidebar() {
    const body   = document.getElementById('cartBody');
    const footer = document.getElementById('cartFooter');

    if (cart.length === 0) {
        body.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-cart-shopping"></i>
                <h4>Your cart is empty</h4>
                <p>Add items to it now.</p>
            </div>`;
        footer.style.display = 'none';
        return;
    }

    body.innerHTML = '';
    let total = 0;

    cart.forEach((item, idx) => {
        const lineTotal = item.price * item.qty;
        total += lineTotal;

        const formatPrice = (p) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(p);

        // Determine image src
        const imgSrc = getImageSrc(item.image);

        const div = document.createElement('div');
        div.className = 'cart-item';

        // Build image programmatically to avoid onerror escaping issues
        const cartImg = document.createElement('img');
        cartImg.className = 'cart-item-img';
        cartImg.alt = item.title;
        cartImg.onerror = function() { this.src = FALLBACK_IMG; };
        cartImg.src = imgSrc;

        const infoHtml = `
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">₹${formatPrice(lineTotal)}</div>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
                    <span class="qty-val">${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${idx})" title="Remove">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        div.appendChild(cartImg);
        div.insertAdjacentHTML('beforeend', infoHtml);
        body.appendChild(div);
    });

    document.getElementById('cartTotalAmt').textContent =
        '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(total);
    footer.style.display = 'block';
}

function changeQty(idx, delta) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart();
    renderCartSidebar();
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    saveCart();
    renderCartSidebar();
}

// ────────── HELPER: Resolve image source ──────────
function getImageSrc(image) {
    if (!image) return makePlaceholderSvg();
    // If it starts with http/data, use as-is
    if (image.startsWith('http') || image.startsWith('data:')) return image;
    // Local path — use relative from project root
    return image;
}

function makePlaceholderSvg(text = 'Gift') {
    const label = encodeURIComponent(text.substring(0, 12));
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23eef2f7' width='200' height='200'/%3E%3Crect x='70' y='55' width='60' height='55' rx='4' fill='%23274b6f' opacity='0.15'/%3E%3Crect x='65' y='50' width='70' height='12' rx='3' fill='%23274b6f' opacity='0.3'/%3E%3Cline x1='100' y1='50' x2='100' y2='110' stroke='%23274b6f' stroke-width='2' opacity='0.3'/%3E%3Ctext x='50%25' y='75%25' dominant-baseline='middle' text-anchor='middle' fill='%23274b6f' font-size='13' font-family='Arial' font-weight='600'%3E${label}%3C/text%3E%3C/svg%3E`;
}

const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23eef2f7' width='200' height='200'/%3E%3Crect x='70' y='55' width='60' height='55' rx='4' fill='%23274b6f' opacity='0.15'/%3E%3Crect x='65' y='50' width='70' height='12' rx='3' fill='%23274b6f' opacity='0.3'/%3E%3Cline x1='100' y1='50' x2='100' y2='110' stroke='%23274b6f' stroke-width='2' opacity='0.3'/%3E%3Ctext x='50%25' y='75%25' dominant-baseline='middle' text-anchor='middle' fill='%23274b6f' font-size='13' font-family='Arial'%3EGift%3C/text%3E%3C/svg%3E";

// ────────── PRODUCTS ──────────
const DEFAULT_PRODUCTS = [
    {
        id: Date.now().toString() + "1",
        title: "Arpya Executive Essentials Kit",
        category: "Corporate",
        mrp: 4999,
        price: 3499,
        rating: 4.8,
        description: "Premium Corporate Gift Box containing: Thermal Flask, Leather-bound Journal, Luxury Pen, and a 10000mAh Power Bank. Delivered in velvet-lined magnetic packaging.",
        image: "assets/products/executive_gift_box.png"
    },
    {
        id: Date.now().toString() + "2",
        title: "The Royal Wedding Hamper",
        category: "Wedding",
        mrp: 8999,
        price: 7499,
        rating: 4.9,
        description: "A lavish wedding collection featuring 24k gold-plated tea sets, artisanal dark chocolates, imported roasted nuts, and a personalized congratulatory scroll.",
        image: makePlaceholderSvg('Royal')
    },
    {
        id: Date.now().toString() + "3",
        title: "Festive Illumination Box",
        category: "Festive",
        mrp: 2999,
        price: 2199,
        rating: 4.7,
        description: "Handcrafted terracotta diyas, pure silver coin, organic dry fruits, and gourmet sweets housed in a traditional carved wooden box.",
        image: makePlaceholderSvg('Festive')
    },
    {
        id: Date.now().toString() + "4",
        title: "Bespoke Leather Desk Set",
        category: "Personalized",
        mrp: 5499,
        price: 4299,
        rating: 4.8,
        description: "Genuine leather desk mat, monogrammed cardholder, and an engraved metal pen. Personalize with up to 3 initials in gold foil.",
        image: makePlaceholderSvg('Leather')
    }
];

function loadProducts() {
    let storedProducts = localStorage.getItem('arpya_products');
    let products;

    if (!storedProducts || storedProducts === '[]') {
        localStorage.setItem('arpya_products', JSON.stringify(DEFAULT_PRODUCTS));
        products = DEFAULT_PRODUCTS;
    } else {
        products = JSON.parse(storedProducts);
        // Patch stale unsplash URLs
        let patched = false;
        products.forEach(p => {
            if (p.image && p.image.includes('unsplash')) {
                p.image = makePlaceholderSvg(p.title ? p.title.split(' ')[0] : 'Gift');
                patched = true;
            }
            if (p.image && p.image.includes('placeholder.com')) {
                p.image = makePlaceholderSvg(p.title ? p.title.split(' ')[0] : 'Gift');
                patched = true;
            }
        });
        if (patched) localStorage.setItem('arpya_products', JSON.stringify(products));
    }

    if (products.length === 0) { showEmptyState(); return; }
    renderProducts(products);
}

function showEmptyState() {
    document.getElementById('productsGrid').innerHTML = `
        <div class="empty-state">
            <i class="fa-solid fa-box-open" style="font-size:5rem;color:#d7d7d7;margin-bottom:1.5rem;display:block;"></i>
            <h3>No products found</h3>
            <p style="color:#878787;">Try adjusting your filters or check back later.</p>
        </div>`;
}

function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    const formatPrice = (p) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(p);

    products.forEach(product => {
        const sellingPrice = parseFloat(product.price);
        const mrpPrice     = parseFloat(product.mrp) || sellingPrice;
        const discount     = mrpPrice > sellingPrice
            ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100) : 0;

        const imgSrc = getImageSrc(product.image);
        const pFallback = makePlaceholderSvg(product.title ? product.title.split(' ')[0] : 'Gift');

        const card = document.createElement('div');
        card.className = 'fk-card';

        // Build image element programmatically to avoid onerror quote issues
        const cardImgEl = document.createElement('img');
        cardImgEl.className = 'fk-card-img';
        cardImgEl.alt = product.title;
        cardImgEl.onerror = function() { this.src = pFallback; };
        cardImgEl.src = imgSrc;

        card.appendChild(cardImgEl);
        card.insertAdjacentHTML('beforeend', `
            <div class="fk-card-title">${product.title}</div>
            <div class="fk-card-desc">${product.category || 'General'} | ${product.description.substring(0, 35)}...</div>

            <div>
                <span class="fk-rating">${product.rating || '4.5'} <i class="fa-solid fa-star" style="font-size:10px;"></i></span>
                <span class="fk-rating-count">(${(Math.floor(Math.random() * 900) + 100).toLocaleString()})</span>
            </div>

            <div class="fk-price-row">
                <span class="fk-price">₹${formatPrice(sellingPrice)}</span>
                ${discount > 0 ? `<span class="fk-mrp">₹${formatPrice(mrpPrice)}</span><span class="fk-discount">${discount}% off</span>` : ''}
            </div>

            <div class="fk-delivery">Free delivery <span>by Tomorrow</span></div>

            <button class="fk-add-cart" onclick='addToCart(this, ${JSON.stringify(product)})'>
                <i class="fa-solid fa-cart-plus"></i> ADD TO CART
            </button>
        `);

        document.getElementById('productsGrid').appendChild(card);
    });
}

function filterCategory(e, cat) {
    e && e.preventDefault();
    const all = JSON.parse(localStorage.getItem('arpya_products') || '[]');
    const titleEl = document.getElementById('sectionTitle');
    if (cat === 'all') {
        titleEl.textContent = 'Deals of the Day';
        renderProducts(all);
    } else {
        const filtered = all.filter(p => p.category && p.category.toLowerCase().includes(cat.toLowerCase()));
        titleEl.textContent = `${cat} Gifts`;
        if (filtered.length === 0) showEmptyState();
        else renderProducts(filtered);
    }
}

function applyFilters() { /* expandable */ }

function updatePriceMax(val) {
    document.getElementById('priceMaxDisplay').value = val >= 10000 ? '₹10000+' : `₹${val}`;
}

// ────────── DROPDOWNS ──────────
function toggleLoginDropdown(e) {
    e.preventDefault();
    const menu = document.getElementById('loginDropdownMenu');
    const isOpen = menu.classList.contains('open');
    closeAllDropdowns();
    if (!isOpen) menu.classList.add('open');
}

function toggleMoreDropdown(e) {
    e.preventDefault();
    const menu = document.getElementById('moreDropdownMenu');
    const isOpen = menu.classList.contains('open');
    closeAllDropdowns();
    if (!isOpen) menu.classList.add('open');
}

function closeLoginDropdown() {
    document.getElementById('loginDropdownMenu').classList.remove('open');
}

function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu').forEach(m => m.classList.remove('open'));
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('#loginDropdown') && !e.target.closest('#moreDropdown')) {
        closeAllDropdowns();
    }
});

// ────────── LOGIN MODAL ──────────
function openLoginModal() {
    document.getElementById('loginModalOverlay').classList.add('open');
    document.getElementById('loginModal').classList.add('open');
}

function closeLoginModal() {
    document.getElementById('loginModalOverlay').classList.remove('open');
    document.getElementById('loginModal').classList.remove('open');
}

function switchTab(tab) {
    document.getElementById('loginForm').style.display   = tab === 'login'  ? 'block' : 'none';
    document.getElementById('signupForm').style.display  = tab === 'signup' ? 'block' : 'none';
    document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
    document.getElementById('tabSignup').classList.toggle('active', tab === 'signup');
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const pass  = document.getElementById('loginPassword').value;
    if (!email || !pass) { showToast('Please fill in all fields.'); return; }
    showToast('Welcome back! Logged in successfully.');
    closeLoginModal();
    const btn = document.getElementById('loginTriggerBtn');
    btn.innerHTML = `<i class="fa-regular fa-user" style="font-size:14px;"></i> Account`;
}

function handleSignup() {
    const name  = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const phone = document.getElementById('signupPhone').value.trim();
    const pass  = document.getElementById('signupPass').value;
    if (!name || !email || !phone || !pass) { showToast('Please fill in all fields.'); return; }
    showToast('Account created! Welcome to Arpya.');
    closeLoginModal();
}

// ────────── SEARCH ──────────
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartBadge();

    document.getElementById('searchBtn').addEventListener('click', () => {
        const query = document.getElementById('searchInput').value.trim().toLowerCase();
        if (!query) { loadProducts(); return; }
        const all = JSON.parse(localStorage.getItem('arpya_products') || '[]');
        const filtered = all.filter(p =>
            p.title.toLowerCase().includes(query) ||
            (p.category && p.category.toLowerCase().includes(query)) ||
            (p.description && p.description.toLowerCase().includes(query))
        );
        document.getElementById('sectionTitle').textContent = `Results for "${query}"`;
        if (filtered.length === 0) showEmptyState();
        else renderProducts(filtered);
    });

    document.getElementById('searchInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('searchBtn').click();
    });

    // Re-render if admin updates products in another tab
    window.addEventListener('storage', (e) => {
        if (e.key === 'arpya_products') loadProducts();
        if (e.key === 'arpya_cart') {
            cart = JSON.parse(localStorage.getItem('arpya_cart') || '[]');
            updateCartBadge();
        }
    });
});
