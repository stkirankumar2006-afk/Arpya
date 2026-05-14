document.addEventListener('DOMContentLoaded', () => {
    const productForm = document.getElementById('productForm');
    const productsTableBody = document.getElementById('productsTableBody');
    let products = [];
    let editingId = null;

    function loadProducts() {
        let storedProducts = localStorage.getItem('arpya_products');
        
        // Auto-add default products if the store is empty
        if (!storedProducts || storedProducts === '[]') {
            const defaultProducts = [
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
                    image: ""
                },
                {
                    id: Date.now().toString() + "3",
                    title: "Festive Illumination Box",
                    category: "Festive",
                    mrp: 2999,
                    price: 2199,
                    rating: 4.7,
                    description: "Handcrafted terracotta diyas, pure silver coin, organic dry fruits, and gourmet sweets housed in a traditional carved wooden box.",
                    image: ""
                },
                {
                    id: Date.now().toString() + "4",
                    title: "Bespoke Leather Desk Set",
                    category: "Personalized",
                    mrp: 5499,
                    price: 4299,
                    rating: 4.8,
                    description: "Genuine leather desk mat, monogrammed cardholder, and an engraved metal pen. Personalize with up to 3 initials in gold foil.",
                    image: ""
                }
            ];
            localStorage.setItem('arpya_products', JSON.stringify(defaultProducts));
            storedProducts = JSON.stringify(defaultProducts);
        }
        
        if (storedProducts) {
            products = JSON.parse(storedProducts);
            
            let patched = false;
            products.forEach(p => {
                if (p.image && p.image.includes('unsplash')) {
                    p.image = 'assets/products/executive_gift_box.png';
                    patched = true;
                }
            });
            if (patched) {
                localStorage.setItem('arpya_products', JSON.stringify(products));
            }
        }
        renderTable();
        updateStats();
    }

    function saveProducts() {
        try {
            localStorage.setItem('arpya_products', JSON.stringify(products));
            renderTable();
            updateStats();
        } catch (e) {
            console.error("Error saving to localStorage:", e);
            if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                alert("Storage limit exceeded! The image you uploaded might be too large, or you have too many products. Please use a smaller image or delete some products.");
                // Revert the last added product to avoid inconsistent state
                products.pop(); 
            } else {
                alert("Failed to save product due to a storage error.");
            }
        }
    }
    
    function updateStats() {
        const totalProductsEl = document.getElementById('statTotalProducts');
        const totalValueEl = document.getElementById('statTotalValue');
        
        if (totalProductsEl && totalValueEl) {
            totalProductsEl.textContent = products.length;
            const totalValue = products.reduce((acc, curr) => acc + (parseFloat(curr.price) || 0), 0);
            totalValueEl.textContent = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalValue);
        }
    }

    function renderTable() {
        productsTableBody.innerHTML = '';
        
        if (products.length === 0) {
            productsTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 3rem; color: #94a3b8;">
                        <i class="fa-solid fa-box-open" style="font-size: 2rem; margin-bottom: 1rem; display: block; color: #cbd5e1;"></i>
                        No products found. Add products using the form above.
                    </td>
                </tr>
            `;
            return;
        }

        products.forEach(product => {
            const formatPrice = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${product.image || 'https://via.placeholder.com/80'}" alt="${product.title}" onerror="this.src='https://via.placeholder.com/80'"></td>
                <td>
                    <div style="font-weight: 500; color: #0f172a; margin-bottom: 4px;">${product.title}</div>
                    <div style="font-size: 0.85rem; color: #64748b;">${product.description.substring(0, 50)}...</div>
                    <div style="font-size: 0.75rem; margin-top: 4px; display: inline-block; background: #16a34a; color: white; padding: 2px 6px; border-radius: 3px;"><i class="fa-solid fa-star" style="font-size: 8px;"></i> ${product.rating || '4.5'}</div>
                </td>
                <td>
                    <div style="font-weight: 500; color: #0f172a;">${formatPrice(product.price)}</div>
                    <div style="font-size: 0.8rem; color: #94a3b8; text-decoration: line-through;">MRP: ${formatPrice(product.mrp || product.price)}</div>
                </td>
                <td>
                    <span style="background: #f1f5f9; color: #475569; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: 500;">${product.category || 'General'}</span>
                </td>
                <td>
                    <button class="action-btn edit-btn" onclick="editProduct('${product.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button class="action-btn delete-btn" onclick="deleteProduct('${product.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            productsTableBody.appendChild(tr);
        });
    }

    productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const category = document.getElementById('category').value;
        const mrp = document.getElementById('mrp').value;
        const price = document.getElementById('price').value;
        const rating = document.getElementById('rating').value;
        const description = document.getElementById('description').value;
        const image = document.getElementById('image').value; // set by handleImageUpload or editProduct

        if (editingId) {
            const index = products.findIndex(p => p.id === editingId);
            if (index !== -1) {
                products[index] = { ...products[index], title, category, mrp, price, rating, description, image };
            }
            editingId = null;
            document.getElementById('submitBtn').textContent = 'Save Product';
            document.getElementById('formTitle').textContent = 'Add New Product';
            document.getElementById('cancelBtn').style.display = 'none';
        } else {
            const newProduct = {
                id: Date.now().toString(),
                title,
                category,
                mrp: parseFloat(mrp),
                price: parseFloat(price),
                rating: parseFloat(rating),
                description,
                image
            };
            products.push(newProduct);
        }

        saveProducts();
        productForm.reset();
        resetImageUpload();
    });

    window.deleteProduct = function(id) {
        if (confirm('Are you sure you want to remove this product?')) {
            products = products.filter(p => p.id !== id);
            saveProducts();
        }
    };

    window.editProduct = function(id) {
        const product = products.find(p => p.id === id);
        if (product) {
            document.getElementById('title').value    = product.title;
            document.getElementById('category').value = product.category || 'Corporate';
            document.getElementById('mrp').value       = product.mrp || product.price;
            document.getElementById('price').value     = product.price;
            document.getElementById('rating').value    = product.rating || '4.5';
            document.getElementById('description').value = product.description;
            // Show existing image in upload area
            document.getElementById('image').value = product.image || '';
            if (product.image) {
                const preview = document.getElementById('imagePreview');
                const placeholder = document.getElementById('uploadPlaceholder');
                const area = document.getElementById('uploadArea');
                preview.src = product.image;
                preview.style.display = 'block';
                placeholder.style.display = 'none';
                area.classList.add('has-image');
            } else {
                resetImageUpload();
            }
            
            editingId = id;
            document.getElementById('submitBtn').textContent = 'Update Product';
            document.getElementById('formTitle').textContent = 'Edit Product';
            document.getElementById('cancelBtn').style.display = 'inline-block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    window.cancelEdit = function() {
        editingId = null;
        productForm.reset();
        resetImageUpload();
        document.getElementById('submitBtn').textContent = 'Save Product';
        document.getElementById('formTitle').textContent = 'Add New Product';
        document.getElementById('cancelBtn').style.display = 'none';
    };

    window.switchTab = function(e, tabId) {
        e.preventDefault();
        
        // Hide all tabs
        const tabs = document.querySelectorAll('.tab-content');
        tabs.forEach(tab => tab.style.display = 'none');
        
        // Remove active class from all nav items
        const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
        navItems.forEach(item => item.classList.remove('active'));
        
        // Show target tab
        document.getElementById(tabId).style.display = 'block';
        
        // Add active class to clicked item
        e.currentTarget.classList.add('active');
    };

    loadProducts();
});

/* ── Image Upload Handler ── */
function handleImageUpload(input) {
    const file = input.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
        alert('Image too large. Please choose a file under 2 MB to fit in local storage.');
        input.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        // Store in hidden field
        document.getElementById('image').value = dataUrl;
        // Show preview
        const preview = document.getElementById('imagePreview');
        const placeholder = document.getElementById('uploadPlaceholder');
        const area = document.getElementById('uploadArea');
        preview.src = dataUrl;
        preview.style.display = 'block';
        placeholder.style.display = 'none';
        area.classList.add('has-image');
    };
    reader.readAsDataURL(file);
}

function resetImageUpload() {
    document.getElementById('image').value = '';
    document.getElementById('imageFile').value = '';
    const preview = document.getElementById('imagePreview');
    const placeholder = document.getElementById('uploadPlaceholder');
    const area = document.getElementById('uploadArea');
    preview.src = '';
    preview.style.display = 'none';
    placeholder.style.display = 'flex';
    area.classList.remove('has-image');
}

/* ── Admin Authentication ── */
document.addEventListener('DOMContentLoaded', () => {
    // Check if already authenticated in this session
    if (sessionStorage.getItem('arpya_admin_auth') === 'true') {
        const overlay = document.getElementById('adminLoginOverlay');
        if (overlay) overlay.style.display = 'none';
    }
    
    // Add enter key support
    const passInput = document.getElementById('adminPassword');
    if (passInput) {
        passInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') checkAdminPassword();
        });
    }
});

window.checkAdminPassword = function() {
    const pass = document.getElementById('adminPassword').value;
    // Set your master password here
    if (pass === 'arpya123' || pass === 'admin') {
        sessionStorage.setItem('arpya_admin_auth', 'true');
        document.getElementById('adminLoginOverlay').style.display = 'none';
    } else {
        document.getElementById('adminLoginError').style.display = 'block';
        document.getElementById('adminPassword').value = '';
    }
};
