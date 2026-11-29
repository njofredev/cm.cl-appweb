// Catálogo de productos inicial (configurable o sincronizable con MySQL)
const sampleProducts = [
  {
    id: 1,
    name: 'Pack Abarrotes Mayorista',
    price: 34990,
    category: 'Alimentos',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
    description: 'Surtido básico de productos esenciales para negocio o despensa familiar.'
  },
  {
    id: 2,
    name: 'Aceite Vegetal 5L (Caja x4)',
    price: 28500,
    category: 'Aceites',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    description: 'Aceite vegetal refinado de alta calidad para cocina y fritura.'
  },
  {
    id: 3,
    name: 'Arroz Grado 1 (Saco 25kg)',
    price: 31900,
    category: 'Granos',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    description: 'Arroz grano largo y pulido, ideal para restaurantes y comercios.'
  },
  {
    id: 4,
    name: 'Harina Tradicional 25kg',
    price: 22990,
    category: 'Harinas',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    description: 'Harina sin polvos de hornear, perfecta para panadería y masas.'
  },
  {
    id: 5,
    name: 'Pack Bebidas 1.5L (Pack x6)',
    price: 8990,
    category: 'Bebidas',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
    description: 'Variedad de sabores refrescantes en formato conveniente.'
  },
  {
    id: 6,
    name: 'Azúcar Rubia Especial 10kg',
    price: 13900,
    category: 'Endulzantes',
    image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=600&q=80',
    description: 'Azúcar natural refinada de alta pureza y rendimiento.'
  }
];

module.exports = {
  getAll: () => sampleProducts,
  getById: (id) => sampleProducts.find((p) => p.id === parseInt(id, 10))
};
