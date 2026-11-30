// Catálogo comercial con variantes de venta mayorista y detalle
const sampleProducts = [
  {
    id: 1,
    sku: 'CM-PAS-001',
    name: 'Tallarines 77 MiSol',
    category: 'Pastas',
    image: '/images/products/1.jpg',
    description: 'Tallarines tradicionales 77 MiSol de excelente rendimiento para almacén o casino.',
    formats: [
      { key: 'unit', label: 'Unidad (1 paquete)', price: 600, minQty: 1 },
      { key: 'pack', label: 'Pack 4 paquetes', price: 2000, minQty: 1, savings: 'Ahorras $400' },
      { key: 'display', label: 'Display (Caja x 20 paquetes)', price: 9000, unitEquivalent: 450, minQty: 1, savings: '$450 c/u' }
    ]
  },
  {
    id: 2,
    sku: 'CM-SAL-002',
    name: 'Salsa de Tomate Pomarola',
    category: 'Salsas y Aderezos',
    image: '/images/products/2.jpg',
    description: 'Salsa de tomate Pomarola tradicional, producto de alta demanda diaria.',
    formats: [
      { key: 'unit', label: 'Unidad (1 sachet)', price: 600, minQty: 1 },
      { key: 'pack', label: 'Pack 2 sachets', price: 1000, minQty: 1, savings: '2 en $1.000' },
      { key: 'display', label: 'Display (Caja x 24 sachets)', price: 10800, unitEquivalent: 450, minQty: 1, savings: '$450 c/u' }
    ]
  },
  {
    id: 3,
    sku: 'CM-ACE-003',
    name: 'Aceite MiSol 900 ml',
    category: 'Aceites',
    image: '/images/products/3.jpg',
    description: 'Aceite vegetal refinado MiSol 900 ml, básico esencial para todo negocio.',
    formats: [
      { key: 'unit', label: 'Unidad (1 botella)', price: 1900, minQty: 1 },
      { key: 'pack', label: 'Pack 2 botellas', price: 3500, minQty: 1, savings: '2 en $3.500' },
      { key: 'display', label: 'Display (Caja x 12 botellas)', price: 20400, unitEquivalent: 1700, minQty: 1, savings: '$1.700 c/u' }
    ]
  },
  {
    id: 4,
    sku: 'CM-GRA-004',
    name: 'Arroz Miraflores 1 kg',
    category: 'Granos',
    image: '/images/products/4.jpg',
    description: 'Arroz Miraflores Grado 1 grano largo ancho seleccionado.',
    formats: [
      { key: 'unit', label: 'Unidad (1 kg)', price: 1800, minQty: 1 },
      { key: 'display', label: 'Display (Fardo x 10 bolsas)', price: 16000, unitEquivalent: 1600, minQty: 1, savings: '$1.600 c/u' }
    ]
  },
  {
    id: 5,
    sku: 'CM-PAS-005',
    name: 'Spaghetti Carozzi N° 5',
    category: 'Pastas',
    image: '/images/products/5.jpg',
    description: 'Spaghetti Carozzi N° 5 pasta clásica chilena de sémola pura.',
    formats: [
      { key: 'unit', label: 'Unidad (1 paquete)', price: 1000, minQty: 1 },
      { key: 'display', label: 'Display (Caja x 20 paquetes)', price: 15000, unitEquivalent: 750, minQty: 1, savings: '$750 c/u' }
    ]
  },
  {
    id: 6,
    sku: 'CM-PAS-006',
    name: 'Spaghetti Vittorio',
    category: 'Pastas',
    image: '/images/products/6.jpg',
    description: 'Spaghetti Vittorio calidad premium para venta en mostrador o cocina.',
    formats: [
      { key: 'unit', label: 'Unidad (1 paquete)', price: 800, minQty: 1 },
      { key: 'pack', label: 'Pack 2 paquetes', price: 1500, minQty: 1, savings: '2 en $1.500' },
      { key: 'display', label: 'Display (Caja x 20 paquetes)', price: 14000, unitEquivalent: 700, minQty: 1, savings: '$700 c/u' }
    ]
  },
  {
    id: 7,
    sku: 'CM-SAL-007',
    name: 'Mayonesa Hellmann\'s 630 g',
    category: 'Salsas y Aderezos',
    image: '/images/products/7.jpg',
    description: 'Mayonesa clásica Hellmann\'s en formato familiar doypack.',
    formats: [
      { key: 'unit', label: 'Unidad (1 doypack)', price: 2000, minQty: 1 },
      { key: 'display', label: 'Display (Caja x 12 unidades)', price: 21000, unitEquivalent: 1750, minQty: 1, savings: '$1.750 c/u' }
    ]
  }
];

// Comunas principales de reparto en Santiago RM y políticas
const rmComunas = [
  'Cerrillos', 'Cerro Navia', 'Conchalí', 'El Bosque', 'Estación Central',
  'Huechuraba', 'Independencia', 'La Cisterna', 'La Florida', 'La Granja',
  'La Pintana', 'La Reina', 'Las Condes', 'Lo Barnechea', 'Lo Espejo',
  'Lo Prado', 'Macul', 'Maipú', 'Ñuñoa', 'Pedro Aguirre Cerda',
  'Peñalolén', 'Providencia', 'Pudahuel', 'Quilicura', 'Quinta Normal',
  'Recoleta', 'Renca', 'San Joaquín', 'San Miguel', 'San Ramón',
  'Santiago Centro', 'Vitacura', 'Puente Alto', 'San Bernardo'
];

const shippingSettings = {
  minOrder: 25000, // Pedido mínimo para despacho
  freeShippingThreshold: 50000 // Envío gratis sobre este monto
};

module.exports = {
  getAll: () => sampleProducts,
  getById: (id) => sampleProducts.find((p) => p.id === parseInt(id, 10)),
  getCategories: () => ['Todos', ...new Set(sampleProducts.map((p) => p.category))],
  getComunas: () => rmComunas,
  getShippingSettings: () => shippingSettings
};
