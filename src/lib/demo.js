export const TAX_RATE = 0.14

export const PROMO_CODES = {
  POS10: { rate: 0.1, label: 'POS10' },
  WELCOME15: { rate: 0.15, label: 'WELCOME15' },
  VIP20: { rate: 0.2, label: 'VIP20' },
}

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100

export const seedProducts = [
  {
    id: 'prd_ap2_001',
    sku: 'AUD-AP2-001',
    name_en: 'AirPods Pro (2nd Gen)',
    name_ar: 'إيربودز برو (الجيل الثاني)',
    category: 'Audio',
    cost_price: 749,
    price: 999,
    stock: 24,
    low_stock_threshold: 6,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'prd_wch_s9_002',
    sku: 'WCH-S9-002',
    name_en: 'Apple Watch Series 9',
    name_ar: 'أبل ووتش سيريس 9',
    category: 'Wearables',
    cost_price: 1499,
    price: 1899,
    stock: 12,
    low_stock_threshold: 4,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'prd_lpt_mba_003',
    sku: 'LPT-MBA-003',
    name_en: 'MacBook Air M2 13"',
    name_ar: 'ماك بوك إير إم 2 13 بوصة',
    category: 'Computing',
    cost_price: 3499,
    price: 4299,
    stock: 6,
    low_stock_threshold: 3,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'prd_msc_mx3_004',
    sku: 'MSC-MX3-004',
    name_en: 'Logitech MX Master 3S',
    name_ar: 'لوجيتك إم إكس ماستر 3 إس',
    category: 'Accessories',
    cost_price: 299,
    price: 399,
    stock: 42,
    low_stock_threshold: 10,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'prd_aud_xm5_005',
    sku: 'AUD-XM5-005',
    name_en: 'Sony WH-1000XM5',
    name_ar: 'سوني دبليو إتش-1000XM5',
    category: 'Audio',
    cost_price: 1099,
    price: 1399,
    stock: 3,
    low_stock_threshold: 5,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'prd_pwr_737_006',
    sku: 'PWR-737-006',
    name_en: 'Anker 737 Power Bank',
    name_ar: 'أنكر 737 باور بانك',
    category: 'Accessories',
    cost_price: 249,
    price: 349,
    stock: 18,
    low_stock_threshold: 6,
    is_available: true,
    image_url:
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
  },
]

const ORDER_SPECS = [
  {
    number: 'POS-250601-1042',
    channel: 'pos',
    status: 'completed',
    payment: 'card',
    customer: 'Walk-in Customer',
    phone: '',
    daysAgo: 0,
    hoursAgo: 2,
    lines: [
      [0, 1],
      [3, 1],
    ],
    discount: 0,
  },
  {
    number: 'WEB-250601-2043',
    channel: 'online',
    status: 'completed',
    payment: 'card',
    customer: 'Layla Al-Harbi',
    phone: '+966 55 214 8890',
    daysAgo: 0,
    hoursAgo: 5,
    lines: [[2, 1]],
    discount: 200,
  },
  {
    number: 'POS-250601-1041',
    channel: 'pos',
    status: 'completed',
    payment: 'cash',
    customer: 'Walk-in Customer',
    phone: '',
    daysAgo: 1,
    hoursAgo: 1,
    lines: [[1, 1]],
    discount: 0,
  },
  {
    number: 'WEB-250531-2042',
    channel: 'online',
    status: 'completed',
    payment: 'applepay',
    customer: 'Omar Farouk',
    phone: '+966 50 771 2034',
    daysAgo: 1,
    hoursAgo: 4,
    lines: [
      [4, 1],
      [5, 2],
    ],
    discount: 100,
  },
  {
    number: 'POS-250531-1040',
    channel: 'pos',
    status: 'completed',
    payment: 'cash',
    customer: 'Noura S.',
    phone: '',
    daysAgo: 2,
    hoursAgo: 3,
    lines: [
      [0, 2],
      [5, 1],
    ],
    discount: 0,
  },
  {
    number: 'POS-250530-1039',
    channel: 'pos',
    status: 'pending',
    payment: 'card',
    customer: 'Walk-in Customer',
    phone: '',
    daysAgo: 3,
    hoursAgo: 2,
    lines: [[3, 2]],
    discount: 0,
  },
  {
    number: 'WEB-250530-2041',
    channel: 'online',
    status: 'pending',
    payment: 'card',
    customer: 'Sara Al-Qahtani',
    phone: '+966 53 900 1123',
    daysAgo: 3,
    hoursAgo: 6,
    lines: [
      [1, 1],
      [0, 1],
    ],
    discount: 0,
  },
  {
    number: 'POS-250529-1038',
    channel: 'pos',
    status: 'refunded',
    payment: 'cash',
    customer: 'Walk-in Customer',
    phone: '',
    daysAgo: 4,
    hoursAgo: 1,
    lines: [[5, 1]],
    discount: 0,
  },
  {
    number: 'WEB-250528-2040',
    channel: 'online',
    status: 'completed',
    payment: 'card',
    customer: 'Mohammed Al-Dossari',
    phone: '+966 56 445 7781',
    daysAgo: 5,
    hoursAgo: 3,
    lines: [[2, 1]],
    discount: 0,
  },
  {
    number: 'WEB-250526-2039',
    channel: 'online',
    status: 'completed',
    payment: 'applepay',
    customer: 'Huda Al-Zahrani',
    phone: '+966 55 120 6642',
    daysAgo: 7,
    hoursAgo: 2,
    lines: [
      [4, 2],
      [3, 1],
    ],
    discount: 150,
  },
]

function buildDemoOrders(products) {
  return ORDER_SPECS.map((spec, index) => {
    const items = spec.lines.map(([productIndex, quantity], lineIndex) => {
      const product = products[productIndex]
      return {
        id: `${spec.number}-L${lineIndex + 1}`,
        product_id: product.id,
        sku: product.sku,
        name_en: product.name_en,
        name_ar: product.name_ar,
        image_url: product.image_url,
        quantity,
        unit_price: product.price,
        line_total: round2(product.price * quantity),
      }
    })
    const subtotal = round2(items.reduce((sum, item) => sum + item.line_total, 0))
    const discount = Math.min(spec.discount, subtotal)
    const tax = round2((subtotal - discount) * TAX_RATE)
    const createdAt = new Date(
      Date.now() - spec.daysAgo * 86_400_000 - spec.hoursAgo * 3_600_000,
    ).toISOString()

    return {
      id: `ord_demo_${index + 1}`,
      order_number: spec.number,
      channel: spec.channel,
      status: spec.status,
      payment_method: spec.payment,
      customer_name: spec.customer,
      customer_phone: spec.phone,
      subtotal,
      tax_amount: tax,
      discount_amount: discount,
      total_amount: round2(subtotal - discount + tax),
      created_at: createdAt,
      items,
      items_count: items.reduce((sum, item) => sum + item.quantity, 0),
    }
  })
}

export const PRODUCTS_KEY = 'cloudpos.products.v1'
export const ORDERS_KEY = 'cloudpos.orders.v1'

export function readLocal(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage may be unavailable — demo continues in-memory per call */
  }
}

export function getLocalProducts() {
  const stored = readLocal(PRODUCTS_KEY, null)
  if (Array.isArray(stored) && stored.length > 0) return stored
  writeLocal(PRODUCTS_KEY, seedProducts)
  return seedProducts
}

export function getLocalOrders() {
  const stored = readLocal(ORDERS_KEY, null)
  if (Array.isArray(stored) && stored.length > 0) return stored
  const seeded = buildDemoOrders(seedProducts)
  writeLocal(ORDERS_KEY, seeded)
  return seeded
}

export function resetDemoData() {
  writeLocal(PRODUCTS_KEY, seedProducts)
  writeLocal(ORDERS_KEY, buildDemoOrders(seedProducts))
}
