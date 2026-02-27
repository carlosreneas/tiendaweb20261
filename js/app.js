document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProducts();
    updateCartCount();
});

let allCategories = [];

async function loadCategories() {
    const container = document.getElementById('categories-container');
    if (!container) return;

    try {
        const categories = await window.api.supabaseFetch('tipo_producto');
        allCategories = categories;

        // Keep the "All Products" link as the first item
        const allLink = container.querySelector('a');
        container.innerHTML = '';
        container.appendChild(allLink);

        categories.forEach(cat => {
            if (!cat.estado) return; // Only show active categories

            const link = document.createElement('a');
            link.href = '#';
            link.className = 'flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';
            link.innerHTML = `
                <span class="material-symbols-outlined text-sm">label</span>
                <span>${cat.nombre}</span>
            `;
            link.onclick = (e) => {
                e.preventDefault();
                // Update active state in UI
                container.querySelectorAll('a').forEach(a => {
                    a.classList.remove('bg-primary/10', 'text-primary', 'font-medium');
                    a.classList.add('text-slate-600', 'dark:text-slate-400');
                });
                link.classList.add('bg-primary/10', 'text-primary', 'font-medium');
                link.classList.remove('text-slate-600', 'dark:text-slate-400');

                loadProducts(cat.id_tipo_producto);
            };
            container.appendChild(link);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function loadProducts(categoryId = null) {
    const container = document.getElementById('products-container');
    if (!container) return;

    container.innerHTML = '<div class="col-span-full py-20 text-center"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div></div>';

    try {
        let endpoint = 'producto';
        if (categoryId) {
            endpoint = `producto?id_tipo_producto=eq.${categoryId}`;
        }

        const products = await window.api.supabaseFetch(endpoint);

        if (products.length === 0) {
            container.innerHTML = `
                <div class="col-span-full py-20 text-center text-slate-500">
                    <p>No se encontraron productos en esta categoría.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = products.map(product => renderProductCard(product)).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = `
            <div class="col-span-full py-20 text-center text-red-500">
                <p>Error al cargar productos.</p>
                <p class="text-xs text-slate-400 mt-2">${error.message}</p>
            </div>
        `;
    }
}

function renderProductCard(product) {
    const categoryName = allCategories.find(c => c.id_tipo_producto === product.id_tipo_producto)?.nombre || 'General';

    return `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden group animate-fade-in shadow-sm hover:shadow-md transition-shadow">
            <div class="aspect-square bg-slate-50 dark:bg-slate-800 relative">
                <img class="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-300" 
                     src="${product.imagen_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'}" 
                     alt="${product.nombre}">
            </div>
            <div class="p-4">
                <p class="text-[10px] text-primary font-bold uppercase tracking-wider mb-1">${categoryName}</p>
                <h5 class="font-bold text-slate-900 dark:text-white truncate" title="${product.nombre}">${product.nombre}</h5>
                <div class="flex items-center justify-between mt-3">
                    <span class="text-lg font-black">$${parseFloat(product.precio || 0).toFixed(2)}</span>
                    <button onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})" 
                            class="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
                        <span class="material-symbols-outlined text-xl">add_shopping_cart</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id_producto === product.id_producto);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    showToast(`${product.nombre} añadido al carrito`);
}

function showToast(message) {
    Swal.fire({
        toast: true,
        position: 'bottom-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        icon: 'success',
        title: message,
        background: '#fff',
        color: '#1e293b',
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer)
            toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
    });
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElements = document.querySelectorAll('#cart-count');
    countElements.forEach(el => el.textContent = count);
}
