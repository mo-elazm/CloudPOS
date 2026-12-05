import { supabase, isSupabaseConfigured } from './supabase'
import {
  PROMO_CODES,
  TAX_RATE,
  getLocalOrders,
  getLocalProducts,
  writeLocal,
  PRODUCTS_KEY,
  ORDERS_KEY,
} from './demo'

export { TAX_RATE, PROMO_CODES, isSupabaseConfigured }

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100

export function calcTotals(items, discountAmount = 0, taxRate = TAX_RATE) {
  const subtotal = round2(
    items.reduce((sum, item) => sum + Number(item.unit_price ?? item.price ?? 0) * item.quantity, 0),
  )
  const discount = round2(Math.min(Math.max(discountAmount, 0), subtotal))
  const tax = round2((subtotal - discount) * taxRate)
  const total = round2(subtotal - discount + tax)
  return { subtotal, discount, tax, total }
}

export function generateOrderNumber(channel = 'pos') {
  const now = new Date()
  const stamp = [
    String(now.getFullYear()).slice(2),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('')
  const random = Math.floor(1000 + Math.random() * 9000)
  return `${channel === 'online' ? 'WEB' : 'POS'}-${stamp}-${random}`
}

export function promoDiscount(promoCode, subtotal) {
  const promo = PROMO_CODES[String(promoCode || '').trim().toUpperCase()]
  if (!promo) return { valid: false, amount: 0, code: null }
  return {
    valid: true,
    amount: round2(subtotal * promo.rate),
    code: promo.label,
    rate: promo.rate,
  }
}

function normalizeProduct(row) {
  return {
    ...row,
    cost_price: Number(row.cost_price ?? 0),
    price: Number(row.price ?? 0),
    stock: Number(row.stock ?? 0),
    low_stock_threshold: Number(row.low_stock_threshold ?? 0),
  }
}

function normalizeOrder(row) {
  const rawItems = row.items || row.order_items || []
  const items = rawItems.map((item) => {
    const source = item.products || item
    return {
      ...item,
      unit_price: Number(item.unit_price ?? 0),
      line_total: Number(item.line_total ?? 0),
      name_en: source.name_en ?? item.name_en,
      name_ar: source.name_ar ?? item.name_ar,
      image_url: source.image_url ?? item.image_url,
      sku: source.sku ?? item.sku,
    }
  })
  return {
    ...row,
    subtotal: Number(row.subtotal ?? 0),
    tax_amount: Number(row.tax_amount ?? 0),
    discount_amount: Number(row.discount_amount ?? 0),
    total_amount: Number(row.total_amount ?? 0),
    items,
    items_count: items.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0),
  }
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export async function fetchProducts() {
  if (!isSupabaseConfigured) {
    return getLocalProducts().map(normalizeProduct)
  }
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('category', { ascending: true })
    .order('name_en', { ascending: true })
  if (error) throw error
  return (data || []).map(normalizeProduct)
}

export async function adjustStock(productId, delta) {
  if (!isSupabaseConfigured) {
    const products = getLocalProducts()
    const next = products.map((product) =>
      product.id === productId
        ? { ...product, stock: Math.max(0, Number(product.stock) + delta) }
        : product,
    )
    writeLocal(PRODUCTS_KEY, next)
    return normalizeProduct(next.find((product) => product.id === productId))
  }

  const { data: current, error: readError } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .single()
  if (readError) throw readError

  const { data, error } = await supabase
    .from('products')
    .update({ stock: Math.max(0, Number(current.stock) + delta) })
    .eq('id', productId)
    .select()
    .single()
  if (error) throw error
  return normalizeProduct(data)
}

export async function toggleAvailability(productId, isAvailable) {
  if (!isSupabaseConfigured) {
    const products = getLocalProducts().map((product) =>
      product.id === productId ? { ...product, is_available: isAvailable } : product,
    )
    writeLocal(PRODUCTS_KEY, products)
    return normalizeProduct(products.find((product) => product.id === productId))
  }
  const { data, error } = await supabase
    .from('products')
    .update({ is_available: isAvailable })
    .eq('id', productId)
    .select()
    .single()
  if (error) throw error
  return normalizeProduct(data)
}

export async function saveProduct(values) {
  const payload = {
    sku: values.sku?.trim(),
    name_en: values.name_en?.trim(),
    name_ar: values.name_ar?.trim(),
    category: values.category?.trim() || 'General',
    cost_price: Number(values.cost_price) || 0,
    price: Number(values.price) || 0,
    stock: Number(values.stock) || 0,
    low_stock_threshold: Number(values.low_stock_threshold) || 0,
    is_available: Boolean(values.is_available),
    image_url: values.image_url?.trim() || null,
  }

  if (!isSupabaseConfigured) {
    const products = getLocalProducts()
    if (values.id) {
      const next = products.map((product) =>
        product.id === values.id ? { ...product, ...payload } : product,
      )
      writeLocal(PRODUCTS_KEY, next)
      return normalizeProduct(next.find((product) => product.id === values.id))
    }
    const created = { id: `prd_${crypto.randomUUID()}`, ...payload }
    writeLocal(PRODUCTS_KEY, [...products, created])
    return normalizeProduct(created)
  }

  if (values.id) {
    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', values.id)
      .select()
      .single()
    if (error) throw error
    return normalizeProduct(data)
  }

  const { data, error } = await supabase.from('products').insert(payload).select().single()
  if (error) throw error
  return normalizeProduct(data)
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export async function fetchOrders() {
  if (!isSupabaseConfigured) {
    return getLocalOrders()
      .map(normalizeOrder)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, products(name_en, name_ar, image_url, sku))')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(normalizeOrder)
}

/**
 * Persist a sale, snapshot its line items and decrement stock.
 * @param {{ channel?: 'pos'|'online', payment_method: string,
 *           customer_name?: string, customer_phone?: string,
 *           items: Array<{ product: object, quantity: number }>,
 *           discount_amount?: number, status?: string }} payload
 */
export async function createOrder({
  channel = 'pos',
  payment_method = 'cash',
  customer_name = '',
  customer_phone = '',
  items = [],
  discount_amount = 0,
  status = 'completed',
}) {
  if (!items.length) throw new Error('Cannot create an empty order.')

  const lines = items.map(({ product, quantity }) => ({
    product_id: product.id,
    quantity,
    unit_price: Number(product.price),
    line_total: round2(Number(product.price) * quantity),
    sku: product.sku,
    name_en: product.name_en,
    name_ar: product.name_ar,
    image_url: product.image_url,
  }))

  const totals = calcTotals(
    lines.map((line) => ({ unit_price: line.unit_price, quantity: line.quantity })),
    discount_amount,
  )
  const orderNumber = generateOrderNumber(channel)
  const orderRow = {
    order_number: orderNumber,
    channel,
    status,
    payment_method,
    customer_name: customer_name?.trim() || (channel === 'pos' ? 'Walk-in Customer' : 'Online customer'),
    customer_phone: customer_phone?.trim() || null,
    subtotal: totals.subtotal,
    tax_amount: totals.tax,
    discount_amount: totals.discount,
    total_amount: totals.total,
  }

  if (!isSupabaseConfigured) {
    const order = {
      id: `ord_${crypto.randomUUID()}`,
      ...orderRow,
      created_at: new Date().toISOString(),
      items: lines.map((line, index) => ({
        ...line,
        id: `itm_${Date.now()}_${index}`,
        order_id: `ord_local`,
      })),
    }
    order.items.forEach((item) => {
      item.order_id = order.id
    })

    const products = getLocalProducts().map((product) => {
      const line = lines.find((entry) => entry.product_id === product.id)
      return line ? { ...product, stock: Math.max(0, Number(product.stock) - line.quantity) } : product
    })
    writeLocal(PRODUCTS_KEY, products)

    const orders = [normalizeOrder(order), ...getLocalOrders()]
    writeLocal(ORDERS_KEY, orders)
    return normalizeOrder(order)
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert(orderRow)
    .select()
    .single()
  if (orderError) throw orderError

  const { error: itemsError } = await supabase.from('order_items').insert(
    lines.map((line) => ({
      order_id: order.id,
      product_id: line.product_id,
      quantity: line.quantity,
      unit_price: line.unit_price,
      line_total: line.line_total,
    })),
  )
  if (itemsError) throw itemsError

  await Promise.allSettled(
    lines.map((line) =>
      supabase.rpc('decrement_stock', {
        p_product_id: line.product_id,
        p_quantity: line.quantity,
      }),
    ),
  )

  return normalizeOrder({ ...order, items: lines })
}
