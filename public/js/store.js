// Interactividad de la Tienda Comercial Melgarejo (Modern Web Guidance)
(function () {
  const formatCLP = (num) => '$' + Number(num || 0).toLocaleString('es-CL');

  // =========================================================================
  // 1. Drawer Modal Nativo (<dialog id="cart-drawer">)
  // =========================================================================
  const cartDialog = document.getElementById('cart-drawer');
  const openBtns = document.querySelectorAll('[data-open-cart]');
  const closeBtns = document.querySelectorAll('[data-close-cart]');

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
  }

  async function closeCartDialog() {
    if (!cartDialog || !cartDialog.open) return;
    if (!supportsTopLayerExit()) {
      cartDialog.setAttribute('data-closing', '');
      const animations = cartDialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400))
        ]);
      }
      if (!cartDialog.hasAttribute('data-closing')) return;
      cartDialog.removeAttribute('data-closing');
    }
    cartDialog.close();
  }

  if (cartDialog) {
    openBtns.forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (!cartDialog.open) cartDialog.showModal();
      })
    );

    closeBtns.forEach((btn) => btn.addEventListener('click', closeCartDialog));

    // Interceptar cancel (Esc / light dismiss) para animar salida donde falte overlay/display transition
    cartDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeCartDialog();
    });

    // Fallback de light-dismiss para navegadores sin closedby="any" (ej. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      cartDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, cartDialog);
      });
      cartDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, cartDialog)) closeCartDialog();
      });
    }
  }

  // =========================================================================
  // 2. Toast Notification
  // =========================================================================
  let toastTimeout;
  function showToast(message) {
    const toast = document.getElementById('store-toast');
    const toastText = document.getElementById('store-toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    if (typeof toast.showPopover === 'function') {
      try {
        toast.showPopover();
      } catch (_) {}
    }
    toast.classList.remove('translate-y-4', 'opacity-0', 'pointer-events-none');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('translate-y-4', 'opacity-0', 'pointer-events-none');
      if (typeof toast.hidePopover === 'function') {
        setTimeout(() => {
          try {
            if (toast.matches(':popover-open')) toast.hidePopover();
          } catch (_) {}
        }, 300);
      }
    }, 2800);
  }

  // =========================================================================
  // 3. Sincronización del Carrito AJAX
  // =========================================================================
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

    const drawerBody = document.getElementById('drawer-cart-items');
    const drawerFooter = document.getElementById('drawer-cart-footer');
    if (!drawerBody) return;

    if (!data.cart || data.cart.length === 0) {
      drawerBody.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full text-center py-12 px-4">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mb-4">
            <i class="fa-solid fa-basket-shopping" aria-hidden="true"></i>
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
              <button type="button" aria-label="Disminuir cantidad de ${item.name}" data-drawer-qty="${item.id}" data-next-qty="${item.quantity - 1}" class="px-2.5 py-1 text-xs text-slate-600 hover:text-emerald-800 font-bold cursor-pointer">-</button>
              <span class="px-2 text-xs font-bold text-slate-800">${item.quantity}</span>
              <button type="button" aria-label="Aumentar cantidad de ${item.name}" data-drawer-qty="${item.id}" data-next-qty="${item.quantity + 1}" class="px-2.5 py-1 text-xs text-slate-600 hover:text-emerald-800 font-bold cursor-pointer">+</button>
            </div>
            <span class="text-sm font-extrabold text-emerald-800">${formatCLP(item.price * item.quantity)}</span>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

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
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ productId, quantity })
        });
        const data = await res.json();
        if (data.ok) syncCartUI(data);
      } catch (err) {
        console.error(err);
      }
    });
  }

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('.js-add-to-cart');
    if (!form) return;
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHTML = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Agregando</span>';
    }

    const formData = new FormData(form);
    const payload = {
      productId: formData.get('productId'),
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
        showToast(`Agregado: ${data.addedProduct || 'Producto al carrito'}`);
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

  document.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-step]');
    if (!qtyBtn) return;
    const step = parseInt(qtyBtn.getAttribute('data-qty-step'), 10);
    const wrapper = qtyBtn.closest('[data-qty-wrapper]');
    const input = wrapper ? wrapper.querySelector('input[name="quantity"]') : null;
    if (!input) return;
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) + step);
  });

  // =========================================================================
  // 4. Catálogo: Filtros, búsqueda y Dynamic Sort (moveBefore + View Transitions)
  // =========================================================================
  const productGrid = document.getElementById('products-grid');
  if (productGrid) {
    const cards = Array.from(productGrid.querySelectorAll('[data-product-card]'));
    const categoryBtns = document.querySelectorAll('[data-category-btn]');
    const searchInputs = document.querySelectorAll('[data-catalog-search]');
    const sortSelect = document.getElementById('catalog-sort');
    const emptyState = document.getElementById('catalog-empty');
    const countLabel = document.getElementById('catalog-count');
    const reorderStatus = document.getElementById('reorder-status');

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

        card.classList.toggle('hidden', !(matchesCategory && matchesSearch));
        if (matchesCategory && matchesSearch) visibleCount++;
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
          const isCurrent = b === btn;
          b.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
          b.classList.toggle('bg-emerald-900', isCurrent);
          b.classList.toggle('text-white', isCurrent);
          b.classList.toggle('border-emerald-900', isCurrent);
          b.classList.toggle('shadow-sm', isCurrent);
          b.classList.toggle('bg-white', !isCurrent);
          b.classList.toggle('text-slate-600', !isCurrent);
          b.classList.toggle('border-slate-200', !isCurrent);
        });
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

    function reorderGrid(container, orderedNodes) {
      const move = Object.hasOwn(Element.prototype, 'moveBefore')
        ? (node) => container.moveBefore(node, null)
        : (node) => container.append(node);
      for (const node of orderedNodes) move(node);
    }

    function reorderWithTransition(container, orderedNodes) {
      const update = () => reorderGrid(container, orderedNodes);
      if (container.startViewTransition) {
        container.startViewTransition(update);
      } else if (document.startViewTransition) {
        document.startViewTransition(update);
      } else {
        update();
      }
    }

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
        reorderWithTransition(productGrid, sorted);
        if (reorderStatus) {
          const label = sortSelect.options[sortSelect.selectedIndex]?.text || mode;
          reorderStatus.textContent = `Catálogo ordenado por ${label}, ${sorted.length} productos.`;
        }
      });
    }
  }

  // =========================================================================
  // 5. Validación de Formularios con :user-invalid + Sincronización ARIA
  // =========================================================================
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      const invalid = el.matches(':user-invalid') || el.classList.contains('user-invalid-fallback');
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    checkoutForm.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));
    checkoutForm.addEventListener('blur', (e) => syncAria(e.target, true), true);
    checkoutForm.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });
    checkoutForm.addEventListener('change', (e) => syncAria(e.target, true), true);
    checkoutForm.addEventListener('invalid', (e) => {
      announced.add(e.target);
      syncAria(e.target);
    }, true);
  }
})();
