import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { createOrder, fetchProducts, promoDiscount, TAX_RATE } from '../lib/db'
import { cn, formatDate, formatMoney, formatNumber } from '../lib/format'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { QtyStepper } from '../components/ui/QtyStepper'
import { ProductImage } from '../components/ui/ProductImage'
import { StockPill, PAYMENT_METHODS } from '../components/ui/Badges'
import { ReceiptModal } from '../components/ReceiptModal'

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const nameOf = (product, lang) => (lang === 'ar' ? product.name_ar || product.name_en : product.name_en)

function ProductCard({ product, onAdd, index }) {
  const { t, lang } = useApp()
  const out = Number(product.stock) <= 0
  const disabled = out || !product.is_available
  const name = nameOf(product, lang)
  const category = t(`category.${product.category}`)

  return (
    <button
      type="button"
      data-product-card
      onClick={() => onAdd(product)}
      disabled={disabled}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface text-start shadow-[var(--shadow-card)] transition duration-200',
        disabled
          ? 'cursor-not-allowed opacity-55'
          : 'hover:-translate-y-0.5 hover:border-accent-border hover:shadow-[0_20px_40px_-28px_rgba(16,185,129,0.65)]',
      )}
      aria-label={name}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <ProductImage
          src={product.image_url}
          alt={name}
          category={product.category}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
          <StockPill stock={product.stock} threshold={product.low_stock_threshold} withCount />
          {!product.is_available && (
            <span className="chip h-6 border-line bg-surface/90 backdrop-blur">
              {t('inventory.unavailable')}
            </span>
          )}
        </div>
        {!disabled && (
          <span className="absolute bottom-2 end-2 grid size-7 translate-y-1 place-items-center rounded-lg border border-accent-border bg-surface/95 text-accent opacity-0 shadow-sm backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
            <Plus className="size-3.5" strokeWidth={2.4} />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.13em] text-muted">
          {category}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.35em] text-[0.8125rem] font-semibold leading-snug text-ink">
          {name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div className="min-w-0">
            <p className="font-mono text-[0.8rem] font-bold tracking-tight text-ink">
              {formatMoney(product.price, lang)}
            </p>
            <p className="mt-0.5 truncate font-mono text-[0.575rem] text-muted">{product.sku}</p>
          </div>
          <span className="shrink-0 text-[0.575rem] font-medium text-muted opacity-0 transition group-hover:opacity-100">
            {t('pos.tapToAdd')}
          </span>
        </div>
      </div>
    </button>
  )
}

function CartPanel({
  mode,
  cart,
  onQuantity,
  onRemove,
  onClear,
  promoInput,
  setPromoInput,
  appliedPromo,
  onApplyPromo,
  onRemovePromo,
  payment,
  setPayment,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  totals,
  onSubmit,
  submitting,
  onCloseMobile,
}) {
  const { t, lang } = useApp()
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', mode === 'drawer' && 'min-h-0')}>
      <div
        className={cn(
          'scroll-thin min-h-0 flex-1',
          mode === 'panel' ? 'overflow-y-auto px-1 py-1' : 'px-1 py-1',
        )}
      >
        {cart.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t('pos.emptyTitle')}
            hint={t('pos.emptyHint')}
            compact
            className={mode === 'panel' ? 'h-full' : ''}
          />
        ) : (
          <ul className="divide-y divide-line-soft">
            {cart.map((line) => {
              const product = line.product
              return (
                <li key={product.id} className="flex gap-3 px-3 py-3">
                  <ProductImage
                    src={product.image_url}
                    alt={nameOf(product, lang)}
                    category={product.category}
                    className="size-12 shrink-0 rounded-lg border border-line"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[0.75rem] font-semibold text-ink">
                          {nameOf(product, lang)}
                        </p>
                        <p className="mt-0.5 font-mono text-[0.6rem] text-muted">
                          {formatMoney(product.price, lang)} · {product.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        className="-me-1 -mt-1 grid size-6 shrink-0 place-items-center rounded-md text-muted transition hover:bg-danger-soft hover:text-danger"
                        aria-label={t('pos.remove')}
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QtyStepper
                        value={line.quantity}
                        onChange={(value) => onQuantity(product.id, value)}
                        max={product.stock}
                        size="sm"
                        tone="accent"
                      />
                      <div className="text-end">
                        <p className="font-mono text-[0.75rem] font-bold text-ink">
                          {formatMoney(product.price * line.quantity, lang)}
                        </p>
                        {line.quantity >= product.stock && (
                          <p className="text-[0.575rem] text-warn">{t('pos.stockLimit', { count: product.stock })}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="shrink-0 space-y-3.5 border-t border-line px-4 pb-4 pt-3.5">
        <div className="grid grid-cols-2 gap-2">
          <input
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder={t('pos.customerName')}
            className="input h-9 text-[0.7rem]"
            aria-label={t('pos.customerName')}
          />
          <input
            value={customerPhone}
            onChange={(event) => setCustomerPhone(event.target.value)}
            placeholder={t('pos.customerPhone')}
            className="input h-9 text-[0.7rem]"
            aria-label={t('pos.customerPhone')}
          />
        </div>

        {appliedPromo ? (
          <div className="flex items-center justify-between rounded-lg border border-accent-border bg-accent-soft px-3 py-2">
            <span className="flex items-center gap-2 text-[0.7rem] font-semibold text-accent">
              <Tag className="size-3.5" />
              {appliedPromo.code}
              <span className="font-mono font-normal opacity-75">
                −{formatMoney(totals.discount, lang)}
              </span>
            </span>
            <button
              type="button"
              onClick={onRemovePromo}
              className="text-accent/70 transition hover:text-accent"
              aria-label={t('common.cancel')}
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Tag className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
              <input
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    onApplyPromo()
                  }
                }}
                placeholder={t('pos.promoPlaceholder')}
                className="input h-9 ps-8 font-mono text-[0.7rem] uppercase tracking-wide"
                aria-label={t('pos.promo')}
              />
            </div>
            <button type="button" onClick={onApplyPromo} className="btn btn-outline h-9 shrink-0 px-3 text-[0.7rem]">
              {t('pos.apply')}
            </button>
          </div>
        )}

        <div className="space-y-1.5 text-[0.75rem]">
          <div className="flex justify-between text-muted">
            <span>
              {t('common.subtotal')} · {formatNumber(itemCount, lang)}
            </span>
            <span className="font-mono text-ink">{formatMoney(totals.subtotal, lang)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-accent">
              <span>{t('pos.discountRow')}</span>
              <span className="font-mono">−{formatMoney(totals.discount, lang)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted">
            <span>{t('pos.vat')}</span>
            <span className="font-mono text-ink">{formatMoney(totals.tax, lang)}</span>
          </div>
        </div>

        <div className="flex items-end justify-between rounded-xl border border-line bg-surface2/60 px-3 py-2.5">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted">
              {t('pos.amountDue')}
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold tracking-tight text-ink">
              {formatMoney(totals.total, lang)}
            </p>
          </div>
          <span className="chip border-accent-border bg-accent-soft text-accent">{t('pos.taxRow')}</span>
        </div>

        <div>
          <p className="mb-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted">
            {t('pos.paymentMethod')}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon
              const active = payment === method.id
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPayment(method.id)}
                  className={cn(
                    'flex h-10 items-center justify-center gap-1.5 rounded-lg border text-[0.7rem] font-semibold transition',
                    active
                      ? 'border-accent-border bg-accent-soft text-accent'
                      : 'border-line bg-surface2 text-muted hover:border-muted/40 hover:text-ink',
                  )}
                  aria-pressed={active}
                >
                  <Icon className="size-3.5" />
                  {t(`payment.${method.id}`)}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!cart.length || submitting}
          className="btn btn-primary h-11 w-full text-[0.8rem]"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t('pos.processing')}
            </>
          ) : (
            <>
              <CheckCircle2 className="size-4" />
              {t('pos.completeOrder')}
            </>
          )}
        </button>
        <p className="text-center text-[0.6rem] leading-relaxed text-muted">{t('pos.cartNote')}</p>
      </div>
    </div>
  )
}

export default function POSPage() {
  const { t, lang, toast } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const gridRef = useRef(null)
  const handledAddRef = useRef(null)

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const [cart, setCart] = useState([])
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [payment, setPayment] = useState('card')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [receiptOrder, setReceiptOrder] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [mobileCartOpen, setMobileCartOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchProducts()
      .then((rows) => {
        if (active) setProducts(rows)
      })
      .catch(() => {
        if (active) toast(t('common.error'), 'error', { title: t('toast.errorTitle') })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!products.length) return undefined
    const context = gsap.context(() => {
      gsap.fromTo(
        '[data-product-card]',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.045,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      )
    }, gridRef)
    return () => context.revert()
  }, [products.length])

  const addToCart = useCallback(
    (product) => {
      if (!product || !product.is_available || Number(product.stock) <= 0) return
      const existing = cart.find((line) => line.product.id === product.id)
      const nextQty = (existing?.quantity || 0) + 1
      if (nextQty > Number(product.stock)) {
        toast(t('pos.stockLimit', { count: product.stock }), 'error')
        return
      }
      setCart((current) => {
        const match = current.find((line) => line.product.id === product.id)
        if (match) {
          return current.map((line) =>
            line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
          )
        }
        return [...current, { product, quantity: 1 }]
      })
      toast(t('pos.addedToast', { name: nameOf(product, lang) }), 'success')
    },
    [cart, lang, t, toast],
  )

  useEffect(() => {
    const addId = location.state?.addProductId
    if (!addId || !products.length) return
    if (handledAddRef.current === addId) return
    const product = products.find((entry) => entry.id === addId)
    if (!product) return
    handledAddRef.current = addId
    addToCart(product)
    navigate('/', { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, products])

  const categories = useMemo(() => {
    const preferred = ['Audio', 'Wearables', 'Computing', 'Accessories']
    const present = [...new Set(products.map((product) => product.category))]
    const ordered = [
      ...preferred.filter((entry) => present.includes(entry)),
      ...present.filter((entry) => !preferred.includes(entry)).sort(),
    ]
    return ['All', ...ordered]
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const haystack = [product.name_en, product.name_ar, product.sku, product.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return matchesCategory && (!q || haystack.includes(q))
    })
  }, [products, category, query])

  const subtotal = round2(
    cart.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0),
  )
  const discount = appliedPromo ? round2(subtotal * appliedPromo.rate) : 0
  const tax = round2((subtotal - discount) * TAX_RATE)
  const total = round2(subtotal - discount + tax)
  const totals = { subtotal, discount, tax, total }

  const updateQuantity = (productId, quantity) => {
    setCart((current) =>
      current.map((line) =>
        line.product.id === productId
          ? { ...line, quantity: Math.min(Math.max(1, quantity), Number(line.product.stock)) }
          : line,
      ),
    )
  }

  const removeLine = (productId) => {
    setCart((current) => current.filter((line) => line.product.id !== productId))
  }

  const clearCart = () => {
    if (!cart.length) return
    setCart([])
    setAppliedPromo(null)
    setPromoInput('')
    setCustomerName('')
    setCustomerPhone('')
    toast(t('pos.clearedToast'), 'info')
  }

  const applyPromo = () => {
    const result = promoDiscount(promoInput, subtotal)
    if (!result.valid) {
      toast(t('pos.promoInvalid'), 'error')
      return
    }
    setAppliedPromo({ code: result.code, rate: result.rate })
    setPromoInput(result.code)
    toast(t('pos.promoApplied', { code: result.code }), 'success')
  }

  const handleCheckout = async () => {
    if (!cart.length || submitting) return
    setSubmitting(true)
    try {
      const order = await createOrder({
        channel: 'pos',
        payment_method: payment,
        customer_name: customerName,
        customer_phone: customerPhone,
        items: cart,
        discount_amount: discount,
        status: 'completed',
      })

      setProducts((current) =>
        current.map((product) => {
          const line = cart.find((entry) => entry.product.id === product.id)
          return line
            ? { ...product, stock: Math.max(0, Number(product.stock) - line.quantity) }
            : product
        }),
      )
      setReceiptOrder(order)
      setReceiptOpen(true)
      setCart([])
      setAppliedPromo(null)
      setPromoInput('')
      setCustomerName('')
      setCustomerPhone('')
      setMobileCartOpen(false)
      toast(t('pos.orderComplete', { number: order.order_number }), 'success')
    } catch (error) {
      console.error(error)
      toast(t('pos.checkoutError'), 'error', { title: t('toast.errorTitle') })
    } finally {
      setSubmitting(false)
    }
  }

  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  const cartProps = {
    cart,
    onQuantity: updateQuantity,
    onRemove: removeLine,
    onClear: clearCart,
    promoInput,
    setPromoInput,
    appliedPromo,
    onApplyPromo: applyPromo,
    onRemovePromo: () => {
      setAppliedPromo(null)
      setPromoInput('')
    },
    payment,
    setPayment,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    totals,
    onSubmit: handleCheckout,
    submitting,
  }

  return (
    <div>
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <section className="min-w-0 flex-1 pb-16 xl:pb-0" ref={gridRef}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-accent-border bg-accent-soft px-2 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-accent">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {t('pos.saleTag')}
                </span>
                <span className="text-[0.65rem] font-medium text-muted">
                  {formatDate(new Date(), lang, { weekday: 'long', month: 'short', day: 'numeric' })}
                </span>
                <span className="hidden text-[0.65rem] text-muted/60 sm:inline">·</span>
                <span className="hidden font-mono text-[0.65rem] text-muted sm:inline">{t('pos.register')}</span>
              </div>
              <h2 className="mt-2 font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.9rem]">
                {t('pos.title')}
              </h2>
              <p className="mt-1 text-[0.8125rem] text-muted">{t('pos.subtitle')}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="rounded-xl border border-line bg-surface px-3 py-2 text-end shadow-[var(--shadow-card)]">
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('common.products')}
                </p>
                <p className="font-mono text-sm font-bold text-ink">
                  {formatNumber(products.length, lang)}
                </p>
              </div>
              <div className="hidden rounded-xl border border-line bg-surface px-3 py-2 text-end shadow-[var(--shadow-card)] sm:block">
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('pos.cartCount', { count: itemCount })}
                </p>
                <p className="font-mono text-sm font-bold text-ink">{formatMoney(total, lang)}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="scroll-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {categories.map((entry) => {
                const active = category === entry
                const count =
                  entry === 'All'
                    ? products.length
                    : products.filter((product) => product.category === entry).length
                return (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => setCategory(entry)}
                    className={cn(
                      'flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.7rem] font-semibold transition',
                      active
                        ? 'border-accent bg-accent text-accent-ink shadow-[0_6px_18px_-8px_var(--accent)]'
                        : 'border-line bg-surface text-muted hover:border-muted/40 hover:text-ink',
                    )}
                    aria-pressed={active}
                  >
                    {entry === 'All' ? t('pos.allProducts') : t(`category.${entry}`)}
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 font-mono text-[0.55rem]',
                        active ? 'bg-black/10 text-accent-ink' : 'bg-surface2 text-muted',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative shrink-0 lg:w-[280px]">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('pos.searchProducts')}
                className="input h-9 ps-9 pe-8 text-[0.75rem]"
                aria-label={t('pos.searchProducts')}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
                  aria-label={t('common.close')}
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-xl border border-line bg-surface">
                    <div className="skeleton aspect-[4/3] rounded-none" />
                    <div className="space-y-2 p-3">
                      <div className="skeleton h-2.5 w-1/3" />
                      <div className="skeleton h-3 w-4/5" />
                      <div className="skeleton h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title={t('pos.noProducts')}
                hint={t('pos.noProductsHint')}
                className="rounded-xl border border-dashed border-line bg-surface/50"
                action={
                  <button
                    type="button"
                    className="btn btn-outline h-9"
                    onClick={() => {
                      setQuery('')
                      setCategory('All')
                    }}
                  >
                    {t('common.viewAll')}
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} onAdd={addToCart} />
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="hidden w-[398px] shrink-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] xl:sticky xl:top-[80px] xl:flex xl:h-[calc(100vh-100px)] xl:flex-col">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="relative grid size-9 place-items-center rounded-lg border border-accent-border bg-accent-soft text-accent">
                <ShoppingBag className="size-4" />
                {itemCount > 0 && (
                  <span className="absolute -end-1.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full border-2 border-surface bg-accent px-1 font-mono text-[0.55rem] font-bold leading-4 text-accent-ink">
                    {itemCount}
                  </span>
                )}
              </span>
              <div>
                <h2 className="font-display text-[0.9rem] font-bold tracking-tight text-ink">
                  {t('pos.activeOrder')}
                </h2>
                <p className="text-[0.65rem] text-muted">
                  {t('pos.smartCart')} · {t('pos.cartCount', { count: itemCount })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearCart}
              disabled={!cart.length}
              className="icon-btn size-8 disabled:pointer-events-none disabled:opacity-30"
              title={t('pos.clearCart')}
              aria-label={t('pos.clearCart')}
            >
              <Trash2 className="size-4" />
            </button>
          </header>

          <CartPanel {...cartProps} mode="panel" />
        </aside>
      </div>

      {cart.length > 0 && (
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="fixed inset-x-3 bottom-3 z-50 flex h-14 items-center justify-between rounded-xl border border-accent-bright/50 bg-accent px-4 text-accent-ink shadow-[0_18px_50px_-10px_rgba(16,185,129,0.55)] xl:hidden"
        >
          <span className="flex items-center gap-2.5">
            <span className="relative grid size-8 place-items-center rounded-lg bg-black/10">
              <ShoppingBag className="size-4" />
            </span>
            <span className="text-start">
              <span className="block text-[0.8rem] font-bold leading-tight">
                {t('pos.openCart')}
              </span>
              <span className="block text-[0.6rem] font-medium opacity-75">
                {t('pos.cartCount', { count: itemCount })}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-1.5 font-mono text-sm font-bold">
            {formatMoney(total, lang)}
            <ChevronRight className="size-4 rtl:rotate-180" />
          </span>
        </button>
      )}

      <Drawer
        open={mobileCartOpen}
        onClose={() => setMobileCartOpen(false)}
        title={t('pos.activeOrder')}
        subtitle={`${t('pos.smartCart')} · ${t('pos.cartCount', { count: itemCount })}`}
        eyebrow={t('pos.saleTag')}
        width="sm:max-w-[430px]"
        label={t('pos.activeOrder')}
      >
        <CartPanel {...cartProps} mode="drawer" />
      </Drawer>

      <ReceiptModal
        order={receiptOrder}
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        onNewSale={() => setReceiptOpen(false)}
      />
    </div>
  )
}
