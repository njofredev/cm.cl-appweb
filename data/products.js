// Catálogo comercial con variantes de venta mayorista y detalle
// TODO: confirmar con el cliente las unidades por display (el Excel solo trae precio por unidad en display)
const sampleProducts = [
  {
    id: 1,
    sku: 'CM-PAS-001',
    name: 'Tallarines 77 MiSol',
    category: 'Pastas',
    image: '/images/products/1.jpg',
    description: 'Tallarines tradicionales 77 MiSol de excelente rendimiento para almacén o casino.',
    formats: [
      { key: 'unit', label: 'Unidad', units: 1, price: 600 },
      { key: 'pack', label: 'Pack 4 un.', units: 4, price: 2000 },
      { key: 'display', label: 'Display 20 un.', units: 20, price: 9000 }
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
      { key: 'unit', label: 'Unidad', units: 1, price: 600 },
      { key: 'pack', label: 'Pack 2 un.', units: 2, price: 1000 },
      { key: 'display', label: 'Display 24 un.', units: 24, price: 10800 }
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
      { key: 'unit', label: 'Unidad', units: 1, price: 1900 },
      { key: 'pack', label: 'Pack 2 un.', units: 2, price: 3500 },
      { key: 'display', label: 'Display 12 un.', units: 12, price: 20400 }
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
      { key: 'unit', label: 'Unidad', units: 1, price: 1800 },
      { key: 'display', label: 'Display 10 un.', units: 10, price: 16000 }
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
      { key: 'unit', label: 'Unidad', units: 1, price: 1000 },
      { key: 'display', label: 'Display 20 un.', units: 20, price: 15000 }
    ]
  },
  {
    id: 6,
    sku: 'CM-PAS-006',
    name: 'Spaghetti Vittorio',
    category: 'Pastas',
    image: '/images/products/6.jpg',
    description: 'Spaghetti Vittorio calidad superior para venta en mostrador o cocina.',
    formats: [
      { key: 'unit', label: 'Unidad', units: 1, price: 800 },
      { key: 'pack', label: 'Pack 2 un.', units: 2, price: 1500 },
      { key: 'display', label: 'Display 20 un.', units: 20, price: 14000 }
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
      { key: 'unit', label: 'Unidad', units: 1, price: 2000 },
      { key: 'display', label: 'Display 12 un.', units: 12, price: 21000 }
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
