// Interactividad Comercial Melgarejo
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

    cartDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeCartDialog();
    });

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
  // 2. Toast Flotante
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
        }, 250);
      }
    }, 2600);
  }

  // =========================================================================
  // 3. Sincronización del Carrito (Drawer, Badges y Despacho)
  // =========================================================================
  function syncCartUI(data) {
    document.querySelectorAll('[data-cart-count]').forEach((b) => {
      b.textContent = data.cartCount;
      b.classList.toggle('hidden', data.cartCount <= 0);
    });

    document.querySelectorAll('[data-cart-total]').forEach((el) => {
      el.textContent = formatCLP(data.total);
    });

    document.querySelectorAll('[data-shipping-progress]').forEach((bar) => {
      bar.style.width = `${data.freeShippingProgress}%`;
    });

    document.querySelectorAll('[data-shipping-text]').forEach((txt) => {
      if (data.total >= data.shipping.freeShippingThreshold) {
        txt.textContent = 'Despacho gratis en la Región Metropolitana aplicado.';
      } else {
        txt.innerHTML = `Te faltan <span class="font-medium text-ink num">${formatCLP(data.remainingForFreeShipping)}</span> para despacho gratis.`;
      }
    });

    document.querySelectorAll('[data-min-order-note]').forEach((note) => {
      note.classList.toggle('hidden', data.total >= data.shipping.minOrder);
    });

    const drawerBody = document.getElementById('drawer-cart-items');
    const drawerFooter = document.getElementById('drawer-cart-footer');
    if (!drawerBody) return;

    if (!data.cart || data.cart.length === 0) {
      drawerBody.innerHTML = `
        <div class="py-12 text-center">
          <p class="font-medium text-ink text-sm">Tu pedido está vacío</p>
          <p class="text-neutral-500 text-xs mt-1">Agrega productos del catálogo para comenzar.</p>
        </div>
      `;
      if (drawerFooter) drawerFooter.classList.add('hidden');
      return;
    }

    if (drawerFooter) drawerFooter.classList.remove('hidden');

    drawerBody.innerHTML = data.cart
      .map(
        (item) => `
      <div class="flex items-start gap-3 py-3.5">
        <img src="${item.image}" alt="${item.name}" loading="lazy" class="w-10 h-10 rounded object-contain bg-white border border-neutral-200 p-0.5 shrink-0">
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-ink truncate">${item.name}</p>
          <p class="text-xs text-neutral-500">${item.formatLabel} · <span class="num">${formatCLP(item.price)}</span></p>
          <div class="flex items-center justify-between mt-2">
            <div class="inline-flex items-center border border-neutral-300 rounded bg-white h-7">
              <button type="button" aria-label="Disminuir cantidad de ${item.name}" data-drawer-update="${item.cartItemId}" data-next-qty="${item.quantity - 1}" class="px-2 h-full text-xs text-neutral-600 hover:text-ink font-medium cursor-pointer">-</button>
              <span class="px-2 text-xs font-medium text-ink num">${item.quantity}</span>
              <button type="button" aria-label="Aumentar cantidad de ${item.name}" data-drawer-update="${item.cartItemId}" data-next-qty="${item.quantity + 1}" class="px-2 h-full text-xs text-neutral-600 hover:text-ink font-medium cursor-pointer">+</button>
            </div>
            <span class="text-sm font-semibold text-ink num">${formatCLP(item.price * item.quantity)}</span>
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

  document.querySelectorAll('[data-clear-cart]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const res = await fetch('/cart/clear', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
        });
        const data = await res.json();
        if (data.ok) {
          syncCartUI(data);
          showToast('Carrito vaciado');
        }
      } catch (err) {
        console.error(err);
      }
    });
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('.js-add-to-cart');
    if (!form) return;
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Agregando...';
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
        showToast(`Agregado: ${data.addedProduct || 'Producto'}`);
      }
    } catch (_) {
      form.submit();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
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
  // 4. Catálogo: Filtros, Búsqueda, Ordenamiento y Vista Cuadrícula/Lista
  // =========================================================================
  const gridView = document.getElementById('products-grid');
  const listView = document.getElementById('products-list');
  const listTbody = listView ? listView.querySelector('tbody') : null;
  const searchForms = document.querySelectorAll('[data-search-form]');
  const searchInputs = document.querySelectorAll('[data-catalog-search]');

  if (gridView) {
    const allItems = Array.from(document.querySelectorAll('[data-product-item]'));
    const gridCards = Array.from(gridView.querySelectorAll('[data-product-item]'));
    const listRows = listTbody ? Array.from(listTbody.querySelectorAll('[data-product-item]')) : [];
    const categoryBtns = document.querySelectorAll('[data-category-btn]');
    const brandBtns = document.querySelectorAll('[data-brand-btn]');
    const priceSlider = document.getElementById('price-slider');
    const priceSliderValue = document.getElementById('price-slider-value');
    const sortSelect = document.getElementById('catalog-sort');
    const viewBtns = document.querySelectorAll('[data-view-mode]');
    const countLabel = document.getElementById('catalog-count');
    const emptyState = document.getElementById('catalog-empty');
    const reorderStatus = document.getElementById('reorder-status');

    let activeCategory = 'Todos';
    let activeBrand = 'Todas';
    let maxPrice = priceSlider ? parseInt(priceSlider.value, 10) : 2000;
    let searchTerm = '';

    function matchesPriceRange(priceVal) {
      return priceVal <= maxPrice;
    }

    function applyFilters() {
      const term = searchTerm.trim().toLowerCase();
      let visibleGridCount = 0;

      allItems.forEach((el) => {
        const cat = el.getAttribute('data-category');
        const name = (el.getAttribute('data-name') || '').toLowerCase();
        const sku = (el.getAttribute('data-sku') || '').toLowerCase();
        const priceVal = parseInt(el.getAttribute('data-price') || '0', 10);

        const matchesCat = activeCategory === 'Todos' || cat === activeCategory;
        const matchesBrand = activeBrand === 'Todas' || name.includes(activeBrand.toLowerCase());
        const matchesPrice = matchesPriceRange(priceVal);
        const matchesSearch = !term || name.includes(term) || sku.includes(term);

        const matches = matchesCat && matchesBrand && matchesPrice && matchesSearch;

        el.classList.toggle('hidden', !matches);
        if (matches && el.parentElement === gridView) {
          visibleGridCount++;
        }
      });

      if (countLabel) {
        countLabel.textContent = `${visibleGridCount} ${visibleGridCount === 1 ? 'producto' : 'productos'}`;
      }
      if (emptyState) {
        emptyState.classList.toggle('hidden', visibleGridCount > 0);
      }
    }

    function updateSidebarBtnState(buttons, attr, selectedVal) {
      buttons.forEach((b) => {
        const active = b.getAttribute(attr) === selectedVal;
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (b.closest('aside')) {
          b.classList.toggle('border-brand', active);
          b.classList.toggle('text-brand', active);
          b.classList.toggle('font-medium', active);
          b.classList.toggle('bg-brand-light/60', active);
          b.classList.toggle('border-transparent', !active);
          b.classList.toggle('text-neutral-600', !active);
        } else {
          b.classList.toggle('border-brand', active);
          b.classList.toggle('bg-brand-light', active);
          b.classList.toggle('text-brand', active);
          b.classList.toggle('font-medium', active);
          b.classList.toggle('border-neutral-300', !active);
          b.classList.toggle('bg-white', !active);
          b.classList.toggle('text-neutral-600', !active);
        }
      });
    }

    function setCategory(cat) {
      activeCategory = cat;
      updateSidebarBtnState(categoryBtns, 'data-category-btn', cat);
      applyFilters();
    }

    categoryBtns.forEach((btn) => {
      btn.addEventListener('click', () => setCategory(btn.getAttribute('data-category-btn')));
    });

    brandBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBrand = btn.getAttribute('data-brand-btn');
        updateSidebarBtnState(brandBtns, 'data-brand-btn', activeBrand);
        applyFilters();
      });
    });

    if (priceSlider) {
      priceSlider.addEventListener('input', (e) => {
        maxPrice = parseInt(e.target.value, 10);
        if (priceSliderValue) {
          priceSliderValue.textContent = `Hasta ${formatCLP(maxPrice)}`;
        }
        document.querySelectorAll('[data-price-slider]').forEach((s) => { s.value = maxPrice; });
        document.querySelectorAll('[data-price-slider-value]').forEach((v) => { v.textContent = `Hasta ${formatCLP(maxPrice)}`; });
        applyFilters();
      });
    }

    document.querySelectorAll('[data-price-slider]').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        maxPrice = parseInt(e.target.value, 10);
        if (priceSlider) priceSlider.value = maxPrice;
        if (priceSliderValue) priceSliderValue.textContent = `Hasta ${formatCLP(maxPrice)}`;
        document.querySelectorAll('[data-price-slider-value]').forEach((v) => { v.textContent = `Hasta ${formatCLP(maxPrice)}`; });
        applyFilters();
      });
    });

    const mobileFiltersDialog = document.getElementById('mobile-filters-drawer');
    if (mobileFiltersDialog) {
      document.querySelectorAll('[data-open-filters]').forEach((b) =>
        b.addEventListener('click', () => {
          if (!mobileFiltersDialog.open) mobileFiltersDialog.showModal();
        })
      );
      document.querySelectorAll('[data-close-filters]').forEach((b) =>
        b.addEventListener('click', () => {
          if (mobileFiltersDialog.open) mobileFiltersDialog.close();
        })
      );
    }

    searchInputs.forEach((input) => {
      input.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        searchInputs.forEach((other) => {
          if (other !== input) other.value = searchTerm;
        });
        applyFilters();
      });
    });

    searchForms.forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('[data-catalog-search]');
        if (input) {
          searchTerm = input.value;
          searchInputs.forEach((other) => {
            if (other !== input) other.value = searchTerm;
          });
          applyFilters();
        }
      });
    });

    // Leer ?q= al cargar
    const urlParams = new URLSearchParams(window.location.search);
    const initialQ = urlParams.get('q');
    if (initialQ) {
      searchTerm = initialQ;
      searchInputs.forEach((input) => {
        input.value = initialQ;
      });
      applyFilters();
    }

    // Ordenar nodos existentes con moveBefore o append
    function reorderContainer(container, nodes) {
      const move = Object.hasOwn(Element.prototype, 'moveBefore')
        ? (node) => container.moveBefore(node, null)
        : (node) => container.append(node);
      for (const node of nodes) move(node);
    }

    function compareByMode(mode) {
      return (a, b) => {
        const priceA = parseInt(a.getAttribute('data-price'), 10);
        const priceB = parseInt(b.getAttribute('data-price'), 10);
        if (mode === 'price-asc') return priceA - priceB;
        if (mode === 'price-desc') return priceB - priceA;
        return parseInt(a.getAttribute('data-id'), 10) - parseInt(b.getAttribute('data-id'), 10);
      };
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        const mode = sortSelect.value;
        const sortedCards = [...gridCards].sort(compareByMode(mode));
        const sortedRows = [...listRows].sort(compareByMode(mode));

        const update = () => {
          reorderContainer(gridView, sortedCards);
          if (listTbody && sortedRows.length) reorderContainer(listTbody, sortedRows);
        };

        if (document.startViewTransition) {
          document.startViewTransition(update);
        } else {
          update();
        }

        if (reorderStatus) {
          const label = sortSelect.options[sortSelect.selectedIndex]?.text || mode;
          reorderStatus.textContent = `Catálogo ordenado por ${label}, ${sortedCards.length} productos.`;
        }
      });
    }

    // Vista Cuadrícula / Lista con persistencia en localStorage
    function setViewMode(mode) {
      const isList = mode === 'list';
      gridView.classList.toggle('hidden', isList);
      if (listView) listView.classList.toggle('hidden', !isList);

      viewBtns.forEach((btn) => {
        const active = btn.getAttribute('data-view-mode') === mode;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('bg-ink', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-neutral-600', !active);
        btn.classList.toggle('hover:text-ink', !active);
      });

      try {
        localStorage.setItem('cm-view', mode);
      } catch (_) {}
    }

    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => setViewMode(btn.getAttribute('data-view-mode')));
    });

    try {
      const savedView = localStorage.getItem('cm-view');
      if (savedView === 'list' || savedView === 'grid') setViewMode(savedView);
    } catch (_) {}
  }

  // =========================================================================
  // 5. Checkout: Toggle Entrega + Validación :user-invalid y ARIA
  // =========================================================================
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    const deliverySelect = document.getElementById('deliveryMethod');
    const deliveryFields = checkoutForm.querySelector('[data-delivery-fields]');
    const addressInput = document.getElementById('customerAddress');

    function syncDeliveryFields() {
      if (!deliverySelect || !deliveryFields) return;
      const isPickup = deliverySelect.value === 'Retiro en bodega';
      deliveryFields.classList.toggle('hidden', isPickup);
      if (addressInput) addressInput.required = !isPickup;
    }

    if (deliverySelect) {
      deliverySelect.addEventListener('change', syncDeliveryFields);
      syncDeliveryFields();
    }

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

  // =========================================================================
  // 6. Copiar datos de transferencia ([data-copy])
  // =========================================================================
  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    const target = document.getElementById(copyBtn.getAttribute('data-copy'));
    if (!target || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(target.innerText.trim());
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copiado';
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 2000);
    } catch (_) {}
  });
  // =========================================================================
  // 7. Buscador global con dropdown de sugerencias y navegación directa
  // =========================================================================
  const allCatalogProducts = Array.isArray(window.__CM_PRODUCTS__) ? window.__CM_PRODUCTS__ : [];
  const searchResultsBoxes = document.querySelectorAll('[data-search-results]');

  function findMatches(query) {
    const term = (query || '').trim().toLowerCase();
    if (!term) return [];
    return allCatalogProducts.filter(
      (p) => p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
    );
  }

  function renderSearchDropdown(query) {
    const matches = findMatches(query);
    searchResultsBoxes.forEach((box) => {
      if (!query.trim()) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }
      if (matches.length === 0) {
        box.innerHTML = '<div class="px-3 py-2.5 text-xs text-neutral-500">Sin coincidencias</div>';
        box.classList.remove('hidden');
        return;
      }
      box.innerHTML = matches
        .slice(0, 6)
        .map(
          (p) => `
        <a href="/producto/${p.id}" class="flex items-center justify-between gap-3 px-3 py-2 hover:bg-neutral-50 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${p.image}" alt="${p.name}" class="w-8 h-8 object-contain bg-white border border-neutral-200 rounded p-0.5 shrink-0">
            <div class="min-w-0">
              <p class="text-xs font-medium text-ink truncate">${p.name}</p>
              <p class="text-[11px] font-mono text-neutral-500">${p.sku}</p>
            </div>
          </div>
          <span class="text-xs font-semibold text-ink num shrink-0">${formatCLP(p.price)}</span>
        </a>
      `
        )
        .join('');
      box.classList.remove('hidden');
    });
  }

  searchInputs.forEach((input) => {
    input.addEventListener('input', (e) => renderSearchDropdown(e.target.value));
    input.addEventListener('focus', (e) => {
      if (e.target.value.trim()) renderSearchDropdown(e.target.value);
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-search-form]')) {
      searchResultsBoxes.forEach((box) => box.classList.add('hidden'));
    }
  });

  searchForms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      const input = form.querySelector('[data-catalog-search]');
      const matches = findMatches(input ? input.value : '');
      if (matches.length > 0) {
        e.preventDefault();
        window.location.href = `/producto/${matches[0].id}`;
      }
    });
  });

  // =========================================================================
  // 8. Hero Slider (3 slides con auto-avance y controles)
  // =========================================================================
  const heroSlider = document.getElementById('hero-slider');
  if (heroSlider) {
    const track = heroSlider.querySelector('[data-hero-track]');
    const slides = Array.from(heroSlider.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(heroSlider.querySelectorAll('[data-hero-dot]'));
    const prevBtn = heroSlider.querySelector('[data-hero-prev]');
    const nextBtn = heroSlider.querySelector('[data-hero-next]');
    let currentSlide = 0;
    let sliderTimer;

    function goToSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      if (track) {
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
      }
      dots.forEach((d, i) => {
        const active = i === currentSlide;
        d.classList.toggle('bg-amber-400', active);
        d.classList.toggle('w-6', active);
        d.classList.toggle('bg-white/40', !active);
        d.classList.toggle('w-4', !active);
      });
    }

    function startAuto() {
      stopAuto();
      sliderTimer = setInterval(() => goToSlide(currentSlide + 1), 6000);
    }

    function stopAuto() {
      if (sliderTimer) clearInterval(sliderTimer);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); startAuto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { goToSlide(i); startAuto(); }));

    heroSlider.addEventListener('mouseenter', stopAuto);
    heroSlider.addEventListener('mouseleave', startAuto);
    startAuto();
  }
})();
