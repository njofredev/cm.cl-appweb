// Catálogo de productos Comercializadora Melgarejo (desde Excel oficial)
const sampleProducts = [
  {
    id: 1,
    sku: 'CM-PAS-001',
    name: 'Tallarines 77 MiSol',
    price: 600,
    packLabel: '4 en $2.000',
    displayPrice: 450,
    unit: 'Unidad / Pack / Display',
    category: 'Pastas',
    badge: 'Pack 4 x $2.000',
    stock: 120,
    image: '/images/products/1.jpg',
    description: 'Tallarines 77 MiSol ideales para consumo diario y almacenes. Disponible por unidad ($600), pack de 4 unidades ($2.000) o precio mayorista por display ($450 c/u).'
  },
  {
    id: 2,
    sku: 'CM-SAL-002',
    name: 'Salsa de Tomate Pomarola',
    price: 600,
    packLabel: '2 en $1.000',
    displayPrice: 450,
    unit: 'Unidad / Pack / Display',
    category: 'Salsas y Aderezos',
    badge: 'Pack 2 x $1.000',
    stock: 150,
    image: '/images/products/2.jpg',
    description: 'Salsa de tomate natural Pomarola en formato clásico. Lleva por unidad ($600), promoción pack 2 en $1.000 o precio por display ($450 c/u).'
  },
  {
    id: 3,
    sku: 'CM-ACE-003',
    name: 'Aceite MiSol 900 ml',
    price: 1900,
    packLabel: '2 en $3.500',
    displayPrice: 1700,
    unit: 'Botella 900 ml',
    category: 'Aceites',
    badge: 'Pack 2 x $3.500',
    stock: 85,
    image: '/images/products/3.jpg',
    description: 'Aceite vegetal MiSol formato 900 ml de alta rotación. Disponible por unidad ($1.900), pack 2 en $3.500 o precio mayorista por display ($1.700 c/u).'
  },
  {
    id: 4,
    sku: 'CM-GRA-004',
    name: 'Arroz Miraflores 1 kg',
    price: 1800,
    packLabel: null,
    displayPrice: 1600,
    unit: 'Bolsa 1 kg',
    category: 'Granos',
    badge: 'Display $1.600',
    stock: 100,
    image: '/images/products/4.jpg',
    description: 'Arroz Grado 1 Miraflores en formato de 1 kilo. Precio unitario $1.800 y precio especial mayorista por display de $1.600 por unidad.'
  },
  {
    id: 5,
    sku: 'CM-PAS-005',
    name: 'Spaghetti Carozzi N° 5',
    price: 1000,
    packLabel: null,
    displayPrice: 750,
    unit: 'Paquete',
    category: 'Pastas',
    badge: 'Display $750',
    stock: 140,
    image: '/images/products/5.jpg',
    description: 'Spaghetti Carozzi tradicional, pasta seleccionada de excelente cocción. Unidad a $1.000 o precio mayorista por display a $750 c/u.'
  },
  {
    id: 6,
    sku: 'CM-PAS-006',
    name: 'Spaghetti Vittorio',
    price: 800,
    packLabel: '2 en $1.500',
    displayPrice: 700,
    unit: 'Paquete',
    category: 'Pastas',
    badge: 'Pack 2 x $1.500',
    stock: 110,
    image: '/images/products/6.jpg',
    description: 'Spaghetti Vittorio de calidad superior. Disponible por unidad ($800), pack 2 en $1.500 o precio por display a $700 c/u.'
  },
  {
    id: 7,
    sku: 'CM-SAL-007',
    name: 'Mayonesa Hellmann\'s 630 g',
    price: 2000,
    packLabel: null,
    displayPrice: 1750,
    unit: 'Doypack 630 g',
    category: 'Salsas y Aderezos',
    badge: 'Display $1.750',
    stock: 75,
    image: '/images/products/7.jpg',
    description: 'Mayonesa Hellmann\'s clásica en envase doypack de 630 gramos. Precio por unidad $2.000 y precio mayorista por display $1.750 c/u.'
  }
];

module.exports = {
  getAll: () => sampleProducts,
  getById: (id) => sampleProducts.find((p) => p.id === parseInt(id, 10)),
  getCategories: () => ['Todos', ...new Set(sampleProducts.map((p) => p.category))]
};
