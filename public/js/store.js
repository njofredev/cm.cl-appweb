// Interactividad de la Tienda Comercial Melgarejo (Drawer, AJAX Cart, Filtros)
(function () {
  const formatCLP = (num) => '$' + Number(num || 0).toLocaleString('es-CL');

  // Elementos del Drawer
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  const panel = document.getElementById('cart-panel');
  const openBtns = document.querySelectorAll('[data-open-cart]');
  const closeBtns = document.querySelectorAll('[data-close-cart]');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.remove('hidden');
    requestAnimationFrame(() => {
      backdrop.classList.remove('opacity-0');
      panel.classList.remove('translate-x-full');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer) return;
    backdrop.classList.add('opacity-0');
    panel.classList.add('translate-x-full');
    setTimeout(() => {
      drawer.classList.add('hidden');
      document.body.style.overflow = '';
    }, 280);
  }

  openBtns.forEach((btn) => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  }));
  closeBtns.forEach((btn) => btn.addEventListener('click', closeDrawer));
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  // Toast Notification
  let toastTimeout;
  function showToast(message) {
    const toast = document.getElementById('store-toast');
    const toastText = document.getElementById('store-toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.remove('translate-y-4', 'opacity-0', 'pointer-events-none');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('translate-y-4', 'opacity-0', 'pointer-events-none');
    }, 2800);
  }

  // Renderizar contenido del Drawer con respuesta del servidor
  function syncCartUI(data) {
    const badges = document.querySelectorAll('[data-cart-count]');
    badges.forEach((b) => {
      b.textContent = data.cartCount;
      if (data.cartCount > 0) {
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    });

    const navTotals = document.querySelectorAll('[data-cart-total]');
    navTotals.forEach((el) => {
      el.textContent = formatCLP(data.total);
    });

    const drawerBody = document.getElementById('drawer-cart-items');
    const drawerFooter = document.getElementById('drawer-cart-footer');
    if (!drawerBody) return;

    if (!data.cart || data.cart.length === 0) {
      drawerBody.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full text-center py-12 px-4">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mb-4">
            <i class="fa-solid fa-basket-shopping"></i>
          </div>
          <p class="font-bold text-slate-800 text-base">Tu carrito está vacío</p>
          <p class="text-slate-500 text-xs mt-1">Agrega productos del catálogo para armar tu pedido mayorista.</p>
        </div>
      `;
      if (drawerFooter) drawerFooter.classList.add('hidden');
      return;
    }

    if (drawerFooter) drawerFooter.classList.remove('hidden');

    drawerBody.innerHTML = data.cart
      .map(
        (item) => `
      <div class="flex gap-3 py-4 border-b border-slate-100 last:border-0">
        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200/60">
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-bold text-slate-900 truncate">${item.name}</h4>
          <p class="text-xs text-slate-500 mt-0.5">${formatCLP(item.price)} c/u</p>
          <div class="flex items-center justify-between mt-2">
            <div class="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
              <button type="button" data-drawer-qty="${item.id}" data-next-qty="${item.quantity - 1}" class="px-2 py-1 text-xs text-slate-600 hover:text-emerald-800 font-bold">-</button>
              <span class="px-2 text-xs font-bold text-slate-800">${item.quantity}</span>
              <button type="button" data-drawer-qty="${item.id}" data-next-qty="${item.quantity + 1}" class="px-2 py-1 text-xs text-slate-600 hover:text-emerald-800 font-bold">+</button>
            </div>
            <span class="text-sm font-extrabold text-emerald-800">${formatCLP(item.price * item.quantity)}</span>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  // Delegación para botones de +/- dentro del Drawer
  const drawerBody = document.getElementById('drawer-cart-items');
  if (drawerBody) {
    drawerBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-drawer-qty]');
      if (!btn) return;
      const productId = btn.getAttribute('data-drawer-qty');
      const quantity = btn.getAttribute('data-next-qty');
      try {
        const res = await fetch('/cart/update', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ productId, quantity })
        });
        const data = await res.json();
        if (data.ok) syncCartUI(data);
      } catch (err) {
        console.error(err);
      }
    });
  }

  // Interceptar formularios "Agregar al carrito" con clase .js-add-to-cart
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('.js-add-to-cart');
    if (!form) return;
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHTML = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Agregando</span>';
    }

    const formData = new FormData(form);
    const payload = {
      productId: formData.get('productId'),
      quantity: formData.get('quantity') || 1
    };

    try {
      const res = await fetch('/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok) {
        syncCartUI(data);
        showToast(`Agregado: ${data.addedProduct || 'Producto al carrito'}`);
      }
    } catch (err) {
      form.submit(); // Fallback tradicional
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHTML;
      }
    }
  });

  // Controles de cantidad en tarjetas y detalle de producto
  document.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-step]');
    if (!qtyBtn) return;
    const step = parseInt(qtyBtn.getAttribute('data-qty-step'), 10);
    const wrapper = qtyBtn.closest('[data-qty-wrapper]');
    const input = wrapper ? wrapper.querySelector('input[name="quantity"]') : null;
    if (!input) return;
    const nextVal = Math.max(1, (parseInt(input.value, 10) || 1) + step);
    input.value = nextVal;
  });

  // Filtros, búsqueda y ordenamiento del catálogo
  const productGrid = document.getElementById('products-grid');
  if (productGrid) {
    const cards = Array.from(productGrid.querySelectorAll('[data-product-card]'));
    const categoryBtns = document.querySelectorAll('[data-category-btn]');
    const searchInputs = document.querySelectorAll('[data-catalog-search]');
    const sortSelect = document.getElementById('catalog-sort');
    const emptyState = document.getElementById('catalog-empty');
    const countLabel = document.getElementById('catalog-count');

    let activeCategory = 'Todos';
    let searchTerm = '';

    function applyFilters() {
      let visibleCount = 0;
      const term = searchTerm.trim().toLowerCase();

      cards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const name = (card.getAttribute('data-name') || '').toLowerCase();
        const sku = (card.getAttribute('data-sku') || '').toLowerCase();

        const matchesCategory = activeCategory === 'Todos' || cat === activeCategory;
        const matchesSearch = !term || name.includes(term) || sku.includes(term);

        if (matchesCategory && matchesSearch) {
          card.classList.remove('hidden');
          visibleCount++;
        } else {
          card.classList.add('hidden');
        }
      });

      if (countLabel) {
        countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'producto' : 'productos'}`;
      }
      if (emptyState) {
        emptyState.classList.toggle('hidden', visibleCount > 0);
      }
    }

    categoryBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category-btn');
        categoryBtns.forEach((b) => {
          b.classList.remove('bg-emerald-900', 'text-white', 'border-emerald-900', 'shadow-sm');
          b.classList.add('bg-white', 'text-slate-600', 'border-slate-200', 'hover:border-emerald-700');
        });
        btn.classList.remove('bg-white', 'text-slate-600', 'border-slate-200', 'hover:border-emerald-700');
        btn.classList.add('bg-emerald-900', 'text-white', 'border-emerald-900', 'shadow-sm');
        applyFilters();
      });
    });

    searchInputs.forEach((input) => {
      input.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        searchInputs.forEach((other) => {
          if (other !== input) other.value = searchTerm;
        });
        applyFilters();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        const mode = sortSelect.value;
        const sorted = [...cards].sort((a, b) => {
          const priceA = parseInt(a.getAttribute('data-price'), 10);
          const priceB = parseInt(b.getAttribute('data-price'), 10);
          if (mode === 'price-asc') return priceA - priceB;
          if (mode === 'price-desc') return priceB - priceA;
          return parseInt(a.getAttribute('data-id'), 10) - parseInt(b.getAttribute('data-id'), 10);
        });
        sorted.forEach((card) => productGrid.appendChild(card));
      });
    }
  }
})();
