// Catálogo de productos inicial (configurable o sincronizable con MySQL)
const sampleProducts = [
  {
    id: 1,
    sku: 'CM-ABA-001',
    name: 'Pack Abarrotes Mayorista',
    price: 34990,
    oldPrice: 39990,
    unit: 'Caja x 12 unid.',
    category: 'Alimentos',
    badge: 'Más vendido',
    stock: 45,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    description: 'Surtido básico de productos esenciales para almacén, minimarket o despensa familiar. Incluye fideos, legumbres, salsas y conservas de primera línea.'
  },
  {
    id: 2,
    sku: 'CM-ACE-002',
    name: 'Aceite Vegetal 5L (Caja x4)',
    price: 28500,
    oldPrice: 31200,
    unit: 'Caja 4 bidones (20L)',
    category: 'Aceites',
    badge: 'Oferta',
    stock: 30,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    description: 'Aceite vegetal 100% refinado de alto rendimiento, ideal para cocina profesional, restaurantes, casinos y reventa en almacenes.'
  },
  {
    id: 3,
    sku: 'CM-GRA-003',
    name: 'Arroz Grado 1 (Saco 25kg)',
    price: 31900,
    oldPrice: null,
    unit: 'Saco 25 kg',
    category: 'Granos',
    badge: 'Stock directo',
    stock: 60,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    description: 'Arroz grano largo ancho Grado 1, seleccionado y pulido. Cocción uniforme y gran rendimiento por porción.'
  },
  {
    id: 4,
    sku: 'CM-HAR-004',
    name: 'Harina Tradicional 25kg',
    price: 22990,
    oldPrice: 24990,
    unit: 'Saco 25 kg',
    category: 'Harinas',
    badge: 'Panadería',
    stock: 80,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    description: 'Harina de trigo sin polvos de hornear, molienda fina de alta fuerza, perfecta para panadería artesanal, empanadas y pastelería.'
  },
  {
    id: 5,
    sku: 'CM-BEB-005',
    name: 'Pack Bebidas 1.5L (Pack x6)',
    price: 8990,
    oldPrice: 10200,
    unit: 'Manga 6 botellas',
    category: 'Bebidas',
    badge: 'Alta rotación',
    stock: 120,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    description: 'Pack mayorista de bebidas gaseosas formato familiar 1.5 litros. Ideal para botillerías, almacenes y eventos.'
  },
  {
    id: 6,
    sku: 'CM-END-006',
    name: 'Azúcar Blanca Granulada 10kg',
    price: 13900,
    oldPrice: 15500,
    unit: 'Fardo 10 x 1kg',
    category: 'Endulzantes',
    badge: 'Precio volumen',
    stock: 55,
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80',
    description: 'Azúcar refinada de alta pureza en formato conveniente de 10 paquetes de 1 kg listos para exhibición o consumo.'
  }
];

module.exports = {
  getAll: () => sampleProducts,
  getById: (id) => sampleProducts.find((p) => p.id === parseInt(id, 10)),
  getCategories: () => ['Todos', ...new Set(sampleProducts.map((p) => p.category))]
};
