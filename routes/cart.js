const express = require('express');
const router = express.Router();
const products = require('../data/products');

function getCartSummary(cart = []) {
  const shipping = products.getShippingSettings();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, shipping.freeShippingThreshold - total);
  const freeShippingProgress = Math.min(100, Math.round((total / shipping.freeShippingThreshold) * 100));
  const meetsMinOrder = total >= shipping.minOrder;

  return {
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    total,
    shipping,
    remainingForFreeShipping,
    freeShippingProgress,
    meetsMinOrder
  };
}

function wantsJson(req) {
  return req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));
}

// Ver carrito
router.get('/', (req, res) => {
  const summary = getCartSummary(req.session.cart || []);
  const comunas = products.getComunas();
  res.render('cart', {
    title: 'Carrito de Compras | Comercial Melgarejo',
    ...summary,
    comunas
  });
});

// Agregar producto con formato específico
router.post('/add', (req, res) => {
  const { productId, formatKey, quantity } = req.body;
  const product = products.getById(productId);
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  if (product) {
    if (!req.session.cart) req.session.cart = [];

    const selectedFormat = product.formats.find((f) => f.key === formatKey) || product.formats[0];
    const cartItemId = `${product.id}_${selectedFormat.key}`;

    const existingIndex = req.session.cart.findIndex((item) => item.cartItemId === cartItemId);
    if (existingIndex > -1) {
      req.session.cart[existingIndex].quantity += qty;
    } else {
      req.session.cart.push({
        cartItemId,
        id: product.id,
        sku: product.sku,
        name: product.name,
        formatKey: selectedFormat.key,
        formatLabel: selectedFormat.label,
        price: selectedFormat.price,
        image: product.image,
        quantity: qty
      });
    }
  }

  if (wantsJson(req)) {
    return res.json({
      ok: true,
      addedProduct: product ? `${product.name}` : null,
      ...getCartSummary(req.session.cart || [])
    });
  }

  res.redirect('/cart');
});

// Actualizar cantidad en carrito
router.post('/update', (req, res) => {
  const { cartItemId, quantity } = req.body;
  const qty = parseInt(quantity, 10);

  if (req.session.cart) {
    if (qty <= 0 || Number.isNaN(qty)) {
      req.session.cart = req.session.cart.filter((item) => item.cartItemId !== cartItemId);
    } else {
      const item = req.session.cart.find((i) => i.cartItemId === cartItemId);
      if (item) item.quantity = qty;
    }
  }

  if (wantsJson(req)) {
    return res.json({
      ok: true,
      ...getCartSummary(req.session.cart || [])
    });
  }

  res.redirect('/cart');
});

// Quitar producto del carrito
router.post('/remove', (req, res) => {
  const { cartItemId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter((item) => item.cartItemId !== cartItemId);
  }

  if (wantsJson(req)) {
    return res.json({
      ok: true,
      ...getCartSummary(req.session.cart || [])
    });
  }

  res.redirect('/cart');
});

// Checkout / Confirmación de pedido
router.get('/checkout', (req, res) => {
  const summary = getCartSummary(req.session.cart || []);
  if (summary.cart.length === 0) {
    return res.redirect('/');
  }
  const comunas = products.getComunas();
  res.render('checkout', {
    title: 'Finalizar Pedido | Comercial Melgarejo',
    ...summary,
    comunas
  });
});

// Procesar pedido
router.post('/checkout', (req, res) => {
  const {
    customerName,
    businessName,
    customerRut,
    docType,
    deliveryMethod,
    comuna,
    customerPhone,
    customerEmail,
    customerAddress,
    notes
  } = req.body;

  const { cart, total } = getCartSummary(req.session.cart || []);
  const orderCode = `CM-${Date.now().toString().slice(-6)}`;

  // Crear texto estructurado para WhatsApp
  let waText = `*🛒 NUEVO PEDIDO COMERCIAL MELGAREJO*\n`;
  waText += `*Orden:* #${orderCode}\n`;
  waText += `*Cliente / Negocio:* ${customerName} ${businessName ? '(' + businessName + ')' : ''}\n`;
  waText += `*RUT:* ${customerRut || 'No informado'}\n`;
  waText += `*Documento:* ${docType || 'Boleta'}\n`;
  waText += `*Teléfono:* ${customerPhone}\n`;
  waText += `*Modalidad:* ${deliveryMethod}\n`;
  if (deliveryMethod !== 'Retiro en bodega') {
    waText += `*Comuna:* ${comuna || 'Santiago'}\n`;
    waText += `*Dirección:* ${customerAddress}\n`;
  }
  if (notes) waText += `*Nota:* ${notes}\n`;
  waText += `---------------------------------\n*DETALLE DE PRODUCTOS:*\n`;
  cart.forEach((item) => {
    waText += `• ${item.quantity}x ${item.name} [${item.formatLabel}]: $${(item.price * item.quantity).toLocaleString('es-CL')}\n`;
  });
  waText += `---------------------------------\n`;
  waText += `*TOTAL ESTIMADO: $${total.toLocaleString('es-CL')} CLP*\n\n`;
  waText += `_Favor confirmar recepción y datos para coordinar despacho._`;

  const waUrl = `https://wa.me/569XXXXXXXX?text=${encodeURIComponent(waText)}`;

  // Vaciar carrito
  req.session.cart = [];

  res.render('success', {
    title: '¡Pedido Recibido con Éxito!',
    order: {
      code: orderCode,
      customerName,
      businessName: businessName || '',
      customerRut: customerRut || 'No informado',
      docType: docType || 'Boleta',
      deliveryMethod: deliveryMethod || 'Despacho a domicilio',
      comuna: comuna || 'Santiago',
      customerPhone,
      customerEmail,
      customerAddress: customerAddress || 'Retiro en local',
      notes: notes || '',
      items: cart,
      total,
      waUrl,
      date: new Date().toLocaleString('es-CL')
    }
  });
});

module.exports = router;
