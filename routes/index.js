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

// Página de Precios por Volumen
router.get('/precios-por-volumen', (req, res) => {
  res.render('volumen', {
    title: 'Precios por Volumen | Comercial Melgarejo',
    products: products.getAll(),
    shipping: products.getShippingSettings()
  });
});

// Página de Despacho y Retiro
router.get('/despacho-y-retiro', (req, res) => {
  res.render('despacho', {
    title: 'Despacho y Retiro | Comercial Melgarejo',
    comunas: products.getComunas(),
    shipping: products.getShippingSettings()
  });
});

// Páginas de Políticas (requisito Mercado Pago)
router.get('/politica-de-devoluciones', (req, res) => {
  res.render('politica-devoluciones', {
    title: 'Política de Devoluciones | Comercial Melgarejo'
  });
});

router.get('/politica-de-privacidad', (req, res) => {
  res.render('politica-privacidad', {
    title: 'Política de Privacidad | Comercial Melgarejo'
  });
});

// Descargar lista de precios en formato CSV compatible con Excel
router.get('/descargar-lista-precios', (req, res) => {
  const allProducts = products.getAll();
  let csv = '\uFEFFSKU;Producto;Categoría;Formato;Unidades;Precio formato;Precio por unidad\n';

  allProducts.forEach((p) => {
    p.formats.forEach((f) => {
      const unitPrice = Math.round(f.price / f.units);
      csv += `"${p.sku}";"${p.name}";"${p.category}";"${f.label}";${f.units};${f.price};${unitPrice}\n`;
    });
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="Lista_Precios_Comercial_Melgarejo.csv"');
  res.send(csv);
});

module.exports = router;
