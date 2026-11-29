// app.js - Punto de entrada compatible con Phusion Passenger en cPanel
const path = require('path');
const express = require('express');
const session = require('express-session');
require('dotenv').config();

const app = express();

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
    cookie: { secure: process.env.NODE_ENV === 'production' }
  })
);

// Middleware para pasar datos del carrito a todas las vistas
app.use((req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  res.locals.cartCount = req.session.cart.reduce((total, item) => total + item.quantity, 0);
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
