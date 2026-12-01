// app.js - Punto de entrada compatible con Phusion Passenger en cPanel
const path = require('path');
const express = require('express');
const session = require('express-session');
require('dotenv').config();
const products = require('./data/products');

const app = express();

// Trust proxy en cPanel / Passenger para cookies y HTTPS
app.set('trust proxy', 1);

// Configuración de Vistas (EJS)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'melgarejo_secret_fallback',
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false, // En cPanel Passenger HTTPS se termina en Apache/Nginx; evita pérdida de sesión si se accede por HTTP/HTTPS mixto
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

// Middleware para pasar datos del carrito y configuración a todas las vistas
app.use((req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  const cart = req.session.cart;
  res.locals.cart = cart;
  res.locals.cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  res.locals.cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  res.locals.shipping = products.getShippingSettings();
  res.locals.whatsapp = process.env.WHATSAPP_NUMBER || '';
  res.locals.allProducts = products.getAll().map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    image: p.image,
    price: p.formats[0].price
  }));
  next();
});

// Rutas
const indexRouter = require('./routes/index');
const cartRouter = require('./routes/cart');

app.use('/', indexRouter);
app.use('/cart', cartRouter);

// Manejador 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada' });
});

// En cPanel/Passenger el puerto lo asigna process.env.PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tienda Comercial Melgarejo escuchando en el puerto ${PORT}`);
});
