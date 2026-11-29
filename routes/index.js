const express = require('express');
const router = express.Router();
const products = require('../data/products');

// Inicio / Catálogo
router.get('/', (req, res) => {
  const allProducts = products.getAll();
  res.render('index', {
    title: 'Tienda Comercial Melgarejo',
    products: allProducts
  });
});

// Detalle de producto
router.get('/producto/:id', (req, res) => {
  const product = products.getById(req.params.id);
  if (!product) {
    return res.status(404).render('404', { title: 'Producto no encontrado' });
  }
  res.render('product-detail', {
    title: `${product.name} | Comercial Melgarejo`,
    product
  });
});

module.exports = router;
