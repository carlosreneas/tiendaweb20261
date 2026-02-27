document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});

function renderCart() {
    const listContainer = document.getElementById('cart-items');
    const totalContainer = document.getElementById('cart-total');
    if (!listContainer) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        listContainer.innerHTML = '<p class="text-center py-10 text-slate-500">Your cart is empty.</p>';
        if (totalContainer) totalContainer.textContent = '$0.00';
        return;
    }

    listContainer.innerHTML = cart.map((item, index) => `
        <div class="flex items-center gap-4 py-4 border-b border-slate-100 dark:border-slate-800 animate-fade-in" style="animation-delay: ${index * 0.1}s">
            <img src="${item.imagen_url || 'https://via.placeholder.com/80'}" class="w-16 h-16 object-contain rounded bg-slate-50 dark:bg-slate-800" alt="${item.nombre}">
            <div class="flex-1">
                <h6 class="font-bold text-slate-900 dark:text-white">${item.nombre}</h6>
                <p class="text-sm text-slate-500">$${parseFloat(item.precio).toFixed(2)}</p>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="changeQuantity('${item.id_producto}', -1)" class="w-8 h-8 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800">-</button>
                <span class="w-8 text-center text-sm font-bold">${item.quantity}</span>
                <button onclick="changeQuantity('${item.id_producto}', 1)" class="w-8 h-8 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800">+</button>
            </div>
            <div class="text-right min-w-[80px]">
                <p class="font-bold">$${(parseFloat(item.precio) * item.quantity).toFixed(2)}</p>
            </div>
            <button onclick="removeFromCart('${item.id_producto}')" class="text-slate-400 hover:text-red-500">
                <span class="material-symbols-outlined">delete</span>
            </button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (parseFloat(item.precio) * item.quantity), 0);
    if (totalContainer) totalContainer.textContent = `$${total.toFixed(2)}`;
}

window.changeQuantity = function (id, delta) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(i => i.id_producto == id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id_producto != id);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        // Update header count if it exists in this page too
        if (window.updateCartCount) window.updateCartCount();
    }
}

window.removeFromCart = function (id) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(i => i.id_producto != id);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    if (window.updateCartCount) window.updateCartCount();
}

window.checkout = function () {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    alert('Thank you for your purchase! (Checkout simulation)');
    localStorage.removeItem('cart');
    renderCart();
}
