// Interactividad Tienda Comercial Melgarejo (Santiago Mayorista)
(function () {
  const formatCLP = (num) => '$' + Number(num || 0).toLocaleString('es-CL');

  // Drawer Nativo
  const cartDialog = document.getElementById('cart-drawer');
  const openBtns = document.querySelectorAll('[data-open-cart]');
  const closeBtns = document.querySelectorAll('[data-close-cart]');

  function closeCartDialog() {
    if (cartDialog && cartDialog.open) cartDialog.close();
  }

  if (cartDialog) {
    openBtns.forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (!cartDialog.open) cartDialog.showModal();
      })
    );
    closeBtns.forEach((btn) => btn.addEventListener('click', closeCartDialog));

    // Fallback light-dismiss
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      cartDialog.addEventListener('click', (e) => {
        if (e.target !== cartDialog) return;
        const rect = cartDialog.getBoundingClientRect();
        const inDialog =
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width;
        if (!inDialog) closeCartDialog();
      });
    }
  }

  // Toast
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

  // Actualizar UI del Carrito y Barra de Envío Gratis
  function syncCartUI(data) {
    const badges = document.querySelectorAll('[data-cart-count]');
    badges.forEach((b) => {
      b.textContent = data.cartCount;
      b.classList.toggle('hidden', data.cartCount <= 0);
    });

    const navTotals = document.querySelectorAll('[data-cart-total]');
    navTotals.forEach((el) => {
      el.textContent = formatCLP(data.total);
    });

    // Actualizar barra de envío gratis
    const shippingProgressBars = document.querySelectorAll('[data-shipping-progress]');
    shippingProgressBars.forEach((bar) => {
      bar.style.width = `${data.freeShippingProgress}%`;
    });

    const shippingTexts = document.querySelectorAll('[data-shipping-text]');
    shippingTexts.forEach((txt) => {
      if (data.total >= data.shipping.freeShippingThreshold) {
        txt.innerHTML = '<span class="text-emerald-700 font-bold"><i class="fa-solid fa-circle-check mr-1"></i>¡Felicidades! Tienes Despacho Gratis en Santiago</span>';
      } else {
        txt.innerHTML = `Te faltan <strong>${formatCLP(data.remainingForFreeShipping)}</strong> para <span class="text-emerald-700 font-bold">Despacho Gratis</span>`;
      }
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
          <p class="font-bold text-slate-800 text-base">Tu pedido está vacío</p>
          <p class="text-slate-500 text-xs mt-1">Selecciona productos y formatos por mayor o unidad.</p>
        </div>
      `;
      if (drawerFooter) drawerFooter.classList.add('hidden');
      return;
    }

    if (drawerFooter) drawerFooter.classList.remove('hidden');

    drawerBody.innerHTML = data.cart
      .map(
        (item) => `
      <div class="flex gap-3 py-3.5 border-b border-slate-100 last:border-0">
        <img src="${item.image}" alt="${item.name}" class="w-14 h-14 rounded-xl object-contain bg-slate-50 border border-slate-200/80 p-1 shrink-0">
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-bold text-slate-900 truncate">${item.name}</h4>
          <span class="inline-block text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded mt-0.5">${item.formatLabel}</span>
          <div class="flex items-center justify-between mt-2">
            <div class="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 h-7">
              <button type="button" data-drawer-update="${item.cartItemId}" data-next-qty="${item.quantity - 1}" class="px-2 h-full text-xs text-slate-600 hover:text-emerald-800 font-bold">-</button>
              <span class="px-2 text-xs font-bold text-slate-800">${item.quantity}</span>
              <button type="button" data-drawer-update="${item.cartItemId}" data-next-qty="${item.quantity + 1}" class="px-2 h-full text-xs text-slate-600 hover:text-emerald-800 font-bold">+</button>
            </div>
            <span class="text-xs font-extrabold text-emerald-800">${formatCLP(item.price * item.quantity)}</span>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  // Event listener para botones de cantidad dentro del drawer
  const drawerBody = document.getElementById('drawer-cart-items');
  if (drawerBody) {
    drawerBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-drawer-update]');
      if (!btn) return;
      const cartItemId = btn.getAttribute('data-drawer-update');
      const quantity = btn.getAttribute('data-next-qty');
      try {
        const res = await fetch('/cart/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ cartItemId, quantity })
        });
        const data = await res.json();
        if (data.ok) syncCartUI(data);
      } catch (err) {
        console.error(err);
      }
    });
  }

  // Interceptar formularios de agregar al carrito
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('.js-add-to-cart');
    if (!form) return;
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHTML = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
    }

    const formData = new FormData(form);
    const payload = {
      productId: formData.get('productId'),
      formatKey: formData.get('formatKey') || 'unit',
      quantity: formData.get('quantity') || 1
    };

    try {
      const res = await fetch('/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok) {
        syncCartUI(data);
        showToast(`Agregado al pedido`);
      }
    } catch (_) {
      form.submit();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHTML;
      }
    }
  });

  // Selector de formatos en tarjetas y detalle (actualiza precio y formatKey)
  document.addEventListener('change', (e) => {
    const select = e.target.closest('[data-format-select]');
    if (!select) return;
    const option = select.selectedOptions[0];
    const price = option.getAttribute('data-price');
    const form = select.closest('form') || select.closest('.product-card');
    if (form) {
      const priceTarget = form.querySelector('[data-card-price]');
      if (priceTarget) priceTarget.textContent = formatCLP(price);
      const hiddenInput = form.querySelector('input[name="formatKey"]');
      if (hiddenInput) hiddenInput.value = select.value;
    }
  });

  // Controles de cantidad
  document.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-step]');
    if (!qtyBtn) return;
    const step = parseInt(qtyBtn.getAttribute('data-qty-step'), 10);
    const wrapper = qtyBtn.closest('[data-qty-wrapper]');
    const input = wrapper ? wrapper.querySelector('input[name="quantity"]') : null;
    if (!input) return;
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) + step);
  });

  // Alternar vista Cuadrícula vs. Pedido Rápido (Modo Almacenero)
  const viewToggleBtns = document.querySelectorAll('[data-view-mode]');
  const gridView = document.getElementById('products-grid');
  const quickOrderView = document.getElementById('quick-order-view');

  viewToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view-mode');
      viewToggleBtns.forEach((b) => {
        b.classList.toggle('bg-emerald-900', b === btn);
        b.classList.toggle('text-white', b === btn);
        b.classList.toggle('bg-white', b !== btn);
        b.classList.toggle('text-slate-600', b !== btn);
      });
      if (mode === 'quick') {
        if (gridView) gridView.classList.add('hidden');
        if (quickOrderView) quickOrderView.classList.remove('hidden');
      } else {
        if (quickOrderView) quickOrderView.classList.add('hidden');
        if (gridView) gridView.classList.remove('hidden');
      }
    });
  });

  // Filtros del catálogo
  const searchInputs = document.querySelectorAll('[data-catalog-search]');
  searchInputs.forEach((input) => {
    input.addEventListener('input', (e) => {
      const term = e.target.value.trim().toLowerCase();
      document.querySelectorAll('[data-product-card], [data-quick-row]').forEach((el) => {
        const name = (el.getAttribute('data-name') || '').toLowerCase();
        const sku = (el.getAttribute('data-sku') || '').toLowerCase();
        el.classList.toggle('hidden', !(name.includes(term) || sku.includes(term)));
      });
    });
  });
})();
