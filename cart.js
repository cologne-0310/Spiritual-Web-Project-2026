/**
 * Cart Logic for 源點身&心靈工作坊（升級版：精準解析多方案價格與諮詢報價）
 */

let cart = JSON.parse(localStorage.getItem('yuan_point_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    detectReferral();
    updateCartCount();
    renderCartItems();

    // Event Delegation for "Add to Cart" & Cart Sidebar Toggle
    document.body.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            const name = addBtn.dataset.name;
            const basePrice = parseInt(addBtn.dataset.price || '0', 10) || 0;
            const dmImage = addBtn.dataset.dm || '';

            const card = addBtn.closest('.course-card');
            const select = card ? card.querySelector('.option-select') : null;

            let optionText = '標準方案';
            let finalPrice = basePrice;

            if (select && select.options.length > 0) {
                const selectedOpt = select.options[select.selectedIndex];
                if (selectedOpt.dataset.price !== undefined) {
                    finalPrice = parseInt(selectedOpt.dataset.price, 10) || 0;
                    optionText = selectedOpt.dataset.label || selectedOpt.text;
                } else {
                    optionText = selectedOpt.text;
                    const extraMatch = optionText.match(/\+ NT\$ ([\d,]+)/);
                    if (extraMatch) {
                        finalPrice = basePrice + parseInt(extraMatch[1].replace(/,/g, ''), 10);
                    }
                }
            }

            addToCart({ name, option: optionText, price: finalPrice, dm: dmImage }, addBtn);
            return;
        }

        if (e.target.closest('#cart-toggle')) {
            const sidebar = document.getElementById('cart-sidebar');
            if (sidebar) sidebar.classList.add('active');
        }
        if (e.target.closest('#cart-close')) {
            const sidebar = document.getElementById('cart-sidebar');
            if (sidebar) sidebar.classList.remove('active');
        }
    });
});

function addToCart(item, triggerBtn) {
    const existingIdx = cart.findIndex(i => i.name === item.name && i.option === item.option);

    if (existingIdx > -1) {
        cart[existingIdx].quantity = (cart[existingIdx].quantity || 1) + 1;
    } else {
        cart.push({
            id: Date.now() + Math.floor(Math.random() * 1000),
            quantity: 1,
            ...item
        });
    }

    saveCart();
    updateCartCount();
    renderCartItems();

    const activeBtn = triggerBtn || document.querySelector(`.add-to-cart-btn[data-name="${item.name}"]`);
    if (activeBtn && !activeBtn.classList.contains('added')) {
        const originalHtml = activeBtn.innerHTML;
        activeBtn.innerHTML = '<span>✅ 已加入選購車</span>';
        activeBtn.classList.add('added');
        setTimeout(() => {
            activeBtn.innerHTML = originalHtml;
            activeBtn.classList.remove('added');
        }, 1600);
    }

    const sidebar = document.getElementById('cart-sidebar');
    if (sidebar) sidebar.classList.add('active');
}

function updateQuantity(id, delta) {
    const idx = cart.findIndex(item => item.id === id);
    if (idx > -1) {
        cart[idx].quantity = Math.max(1, (cart[idx].quantity || 1) + delta);
        saveCart();
        updateCartCount();
        renderCartItems();
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const totalQty = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const counts = document.querySelectorAll('.cart-count');
    counts.forEach(c => {
        c.textContent = totalQty;
    });
}

function saveCart() {
    localStorage.setItem('yuan_point_cart', JSON.stringify(cart));
}

function renderCartItems() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-amount');

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart-msg">購物車是空的，快去挑選喜歡的課程吧！</div>';
        if (totalEl) totalEl.textContent = 'NT$ 0';
        return;
    }

    let total = 0;
    let hasInquiry = false;

    container.innerHTML = cart.map(item => {
        const qty = item.quantity || 1;
        const unitPrice = Number(item.price) || 0;
        const itemTotal = unitPrice * qty;
        total += itemTotal;
        if (unitPrice === 0) hasInquiry = true;

        const priceLabel = unitPrice > 0
            ? `NT$ ${unitPrice.toLocaleString()}`
            : '諮詢報價（預約後專人聯繫）';

        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.option}</p>
                    <span class="cart-item-price">${priceLabel}</span>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button type="button" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${qty}</span>
                        <button type="button" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button type="button" class="remove-btn" onclick="removeFromCart(${item.id})">移除</button>
                </div>
            </div>
        `;
    }).join('');

    if (totalEl) {
        if (total > 0 && hasInquiry) {
            totalEl.textContent = `NT$ ${total.toLocaleString()} + 諮詢項目`;
        } else if (total > 0) {
            totalEl.textContent = `NT$ ${total.toLocaleString()}`;
        } else {
            totalEl.textContent = '預約後報價';
        }
    }
}

function detectReferral() {
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get('ref');
    if (ref) {
        localStorage.setItem('yuan_point_ref', ref);
    }
}

window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.addToCart = addToCart;
