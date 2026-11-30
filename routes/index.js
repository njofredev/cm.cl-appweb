const express = require('express');
const router = express.Router();
const products = require('../data/products');

// Inicio / Catálogo
router.get('/', (req, res) => {
  const allProducts = products.getAll();
  const categories = products.getCategories();
  const comunas = products.getComunas();
  const shipping = products.getShippingSettings();

  res.render('index', {
    title: 'Comercial Melgarejo | Distribuidora Mayorista Santiago',
    products: allProducts,
    categories,
    comunas,
    shipping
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

// Descargar lista de precios en formato CSV compatible con Excel
router.get('/descargar-lista-precios', (req, res) => {
  const allProducts = products.getAll();
  let csv = '\uFEFFSKU;Producto;Categoría;Formato;Precio CLP;Detalle / Ahorro\n';

  allProducts.forEach((p) => {
    p.formats.forEach((f) => {
      const extra = f.savings ? f.savings : (f.unitEquivalent ? `$${f.unitEquivalent} c/u` : '');
      csv += `"${p.sku}";"${p.name}";"${p.category}";"${f.label}";${f.price};"${extra}"\n`;
    });
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="Lista_Precios_Comercial_Melgarejo.csv"');
  res.send(csv);
});

module.exports = router;
