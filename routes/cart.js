const express = require('express');
const router = express.Router();
const products = require('../data/products');

function getCartSummary(cart = []) {
  return {
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  };
}

function wantsJson(req) {
  return req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));
}

// Ver carrito
router.get('/', (req, res) => {
  const { cart, total } = getCartSummary(req.session.cart || []);
  res.render('cart', {
    title: 'Carrito de Compras | Comercial Melgarejo',
    cart,
    total
  });
});

// Agregar producto al carrito
router.post('/add', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.getById(productId);
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  if (product) {
    if (!req.session.cart) req.session.cart = [];

    const existingIndex = req.session.cart.findIndex((item) => item.id === product.id);
    if (existingIndex > -1) {
      req.session.cart[existingIndex].quantity += qty;
    } else {
      req.session.cart.push({
        id: product.id,
        sku: product.sku,
        name: product.name,
        unit: product.unit,
        price: product.price,
        image: product.image,
        quantity: qty
      });
    }
  }

  if (wantsJson(req)) {
    return res.json({
      ok: true,
      addedProduct: product ? product.name : null,
      ...getCartSummary(req.session.cart || [])
    });
  }

  res.redirect('/cart');
});

// Actualizar cantidad en carrito
router.post('/update', (req, res) => {
  const { productId, quantity } = req.body;
  const id = parseInt(productId, 10);
  const qty = parseInt(quantity, 10);

  if (req.session.cart) {
    if (qty <= 0 || Number.isNaN(qty)) {
      req.session.cart = req.session.cart.filter((item) => item.id !== id);
    } else {
      const item = req.session.cart.find((i) => i.id === id);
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
  const { productId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter((item) => item.id !== parseInt(productId, 10));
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
  const { cart, total } = getCartSummary(req.session.cart || []);
  if (cart.length === 0) {
    return res.redirect('/');
  }
  res.render('checkout', {
    title: 'Finalizar Pedido | Comercial Melgarejo',
    cart,
    total
  });
});

// Procesar pedido
router.post('/checkout', (req, res) => {
  const {
    customerName,
    customerRut,
    docType,
    deliveryMethod,
    customerPhone,
    customerEmail,
    customerAddress,
    notes
  } = req.body;

  const { cart, total } = getCartSummary(req.session.cart || []);
  const orderCode = `CM-${Date.now().toString().slice(-6)}`;

  // Vaciar carrito tras el pedido
  req.session.cart = [];

  res.render('success', {
    title: '¡Pedido Recibido con Éxito!',
    order: {
      code: orderCode,
      customerName,
      customerRut: customerRut || 'No informado',
      docType: docType || 'Boleta',
      deliveryMethod: deliveryMethod || 'Despacho a domicilio',
      customerPhone,
      customerEmail,
      customerAddress: customerAddress || 'Retiro en local',
      notes: notes || '',
      items: cart,
      total,
      date: new Date().toLocaleString('es-CL')
    }
  });
});

module.exports = router;
