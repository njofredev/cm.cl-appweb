const express = require('express');
const router = express.Router();
const products = require('../data/products');

// Ver carrito
router.get('/', (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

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
  const qty = parseInt(quantity, 10) || 1;

  if (product) {
    if (!req.session.cart) req.session.cart = [];

    const existingIndex = req.session.cart.findIndex((item) => item.id === product.id);
    if (existingIndex > -1) {
      req.session.cart[existingIndex].quantity += qty;
    } else {
      req.session.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: qty
      });
    }
  }

  res.redirect('/cart');
});

// Quitar producto del carrito
router.post('/remove', (req, res) => {
  const { productId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter((item) => item.id !== parseInt(productId, 10));
  }
  res.redirect('/cart');
});

// Checkout / Confirmación de pedido
router.get('/checkout', (req, res) => {
  const cart = req.session.cart || [];
  if (cart.length === 0) {
    return res.redirect('/');
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.render('checkout', {
    title: 'Finalizar Pedido | Comercial Melgarejo',
    cart,
    total
  });
});

// Procesar pedido (ej: WhatsApp o notificación)
router.post('/checkout', (req, res) => {
  const { customerName, customerPhone, customerEmail, customerAddress } = req.body;
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Vaciar carrito tras el pedido
  req.session.cart = [];

  res.render('success', {
    title: '¡Pedido Recibido con Éxito!',
    order: {
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      items: cart,
      total,
      date: new Date().toLocaleString('es-CL')
    }
  });
});

module.exports = router;
