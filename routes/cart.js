const express = require('express');
const router = express.Router();
const { MercadoPagoConfig, Preference } = require('mercadopago');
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

function getBankDetails() {
  return {
    bankName: process.env.BANK_NAME || 'Banco por confirmar (configurar en .env)',
    accountType: process.env.BANK_ACCOUNT_TYPE || 'Cuenta Corriente / Vista',
    accountNumber: process.env.BANK_ACCOUNT_NUMBER || '0000000000',
    rut: process.env.BANK_RUT || '76.000.000-0',
    holder: process.env.BANK_HOLDER || 'Comercializadora Melgarejo',
    email: process.env.BANK_EMAIL || 'pagos@comercialmelgarejo.cl'
  };
}

function buildWhatsAppUrl(order) {
  let waText = `*🛒 NUEVO PEDIDO COMERCIAL MELGAREJO*\n`;
  waText += `*Orden:* #${order.code}\n`;
  waText += `*Pago:* ${order.paymentLabel}\n`;
  waText += `*Cliente / Negocio:* ${order.customerName} ${order.businessName ? '(' + order.businessName + ')' : ''}\n`;
  waText += `*RUT:* ${order.customerRut || 'No informado'}\n`;
  waText += `*Documento:* ${order.docType || 'Boleta'}\n`;
  waText += `*Teléfono:* ${order.customerPhone}\n`;
  waText += `*Modalidad:* ${order.deliveryMethod}\n`;
  if (order.deliveryMethod !== 'Retiro en bodega') {
    waText += `*Comuna:* ${order.comuna || 'Santiago'}\n`;
    waText += `*Dirección:* ${order.customerAddress}\n`;
  }
  if (order.notes) waText += `*Nota:* ${order.notes}\n`;
  waText += `---------------------------------\n*DETALLE DE PRODUCTOS:*\n`;
  order.items.forEach((item) => {
    waText += `• ${item.quantity}x ${item.name} [${item.formatLabel}]: $${(item.price * item.quantity).toLocaleString('es-CL')}\n`;
  });
  waText += `---------------------------------\n`;
  waText += `*TOTAL: $${order.total.toLocaleString('es-CL')} CLP*\n\n`;
  waText += `_Favor confirmar recepción para coordinar despacho._`;

  const waNumber = process.env.WHATSAPP_NUMBER || '';
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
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

// Vaciar todo el carrito
router.post('/clear', (req, res) => {
  req.session.cart = [];

  if (wantsJson(req)) {
    return res.json({
      ok: true,
      ...getCartSummary([])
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
    comunas,
    mpError: req.query.mp_error === '1'
  });
});

// Procesar pedido (Transferencia o Mercado Pago Checkout Pro)
router.post('/checkout', async (req, res) => {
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
    notes,
    paymentMethod
  } = req.body;

  const { cart, total } = getCartSummary(req.session.cart || []);
  if (cart.length === 0) {
    return res.redirect('/');
  }

  const orderCode = `CM-${Date.now().toString().slice(-6)}`;
  const isMercadoPago = paymentMethod === 'mercadopago';

  const order = {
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
    paymentMethod: isMercadoPago ? 'mercadopago' : 'transferencia',
    paymentLabel: isMercadoPago ? 'Mercado Pago (Tarjetas)' : 'Transferencia Bancaria',
    paymentStatus: isMercadoPago ? 'Pendiente de pago online' : 'Por transferir',
    items: cart,
    total,
    date: new Date().toLocaleString('es-CL')
  };

  if (isMercadoPago) {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return res.redirect('/cart/checkout?mp_error=1');
    }

    try {
      const client = new MercadoPagoConfig({ accessToken });
      const preference = new Preference(client);
      const baseUrl = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;

      const result = await preference.create({
        body: {
          items: cart.map((item) => ({
            id: String(item.sku || item.id),
            title: `${item.name} (${item.formatLabel})`,
            quantity: Number(item.quantity),
            unit_price: Number(item.price),
            currency_id: 'CLP'
          })),
          payer: {
            name: customerName,
            email: customerEmail
          },
          external_reference: orderCode,
          back_urls: {
            success: `${baseUrl}/cart/mp/success`,
            pending: `${baseUrl}/cart/mp/pending`,
            failure: `${baseUrl}/cart/mp/failure`
          },
          auto_return: 'approved'
        }
      });

      req.session.pendingOrder = order;
      return res.redirect(result.init_point);
    } catch (err) {
      console.error('Error creando preferencia Mercado Pago:', err);
      return res.redirect('/cart/checkout?mp_error=1');
    }
  }

  // Flujo Transferencia Bancaria Directa
  order.waUrl = buildWhatsAppUrl(order);
  req.session.cart = [];

  res.render('success', {
    title: '¡Pedido Recibido con Éxito!',
    order,
    bank: getBankDetails()
  });
});

// Retorno exitoso de Mercado Pago
router.get('/mp/success', (req, res) => {
  const order = req.session.pendingOrder;
  if (!order) return res.redirect('/');

  order.paymentStatus = `Pagado vía Mercado Pago (ID: ${req.query.payment_id || 'Aprobado'})`;
  order.paymentLabel = `Mercado Pago Aprobado (#${req.query.payment_id || ''})`;
  order.waUrl = buildWhatsAppUrl(order);

  req.session.cart = [];
  req.session.pendingOrder = null;

  res.render('success', {
    title: '¡Pago Aprobado y Pedido Confirmado!',
    order,
    bank: null
  });
});

// Retorno pendiente de Mercado Pago
router.get('/mp/pending', (req, res) => {
  const order = req.session.pendingOrder;
  if (!order) return res.redirect('/');

  order.paymentStatus = 'Pago pendiente de acreditación en Mercado Pago';
  order.waUrl = buildWhatsAppUrl(order);

  req.session.cart = [];
  req.session.pendingOrder = null;

  res.render('success', {
    title: 'Pedido Registrado (Pago Pendiente)',
    order,
    bank: null
  });
});

// Retorno fallido/cancelado de Mercado Pago
router.get('/mp/failure', (req, res) => {
  res.redirect('/cart/checkout?mp_error=1');
});

module.exports = router;
