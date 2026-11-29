const express = require('express');
const router = express.Router();
const products = require('../data/products');

// Inicio / Catálogo
router.get('/', (req, res) => {
  const allProducts = products.getAll();
  const categories = products.getCategories();
  res.render('index', {
    title: 'Tienda Comercial Melgarejo | Abastecimiento Mayorista y Detalle',
    products: allProducts,
    categories
  });
});

// Detalle de producto
router.get('/producto/:id', (req, res) => {
  const product = products.getById(req.params.id);
  if (!product) {
    return res.status(404).render('404', { title: 'Producto no encontrado' });
  }
  const relatedProducts = products
    .getAll()
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  res.render('product-detail', {
    title: `${product.name} | Comercial Melgarejo`,
    product,
    relatedProducts
  });
});

module.exports = router;
