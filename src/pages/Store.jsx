import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Formik } from 'formik'
import * as Yup from 'yup'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Globe,
  Loader2,
  Minus,
  Moon,
  PackageCheck,
  Plus,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { createOrder, fetchProducts, TAX_RATE } from '../lib/db'
import { cn, formatMoney, formatNumber } from '../lib/format'
import { ProductImage } from '../components/ui/ProductImage'
import { EmptyState } from '../components/ui/EmptyState'
import { QtyStepper } from '../components/ui/QtyStepper'
import { PAYMENT_METHODS } from '../components/ui/Badges'
import { Wordmark } from '../components/ui/Logo'
import { Drawer } from '../components/ui/Drawer'
import { ReceiptModal } from '../components/ReceiptModal'

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const nameOf = (product, lang) => (lang === 'ar' ? product.name_ar || product.name_en : product.name_en)

function StoreHeader({ cartCount, onOpenCart }) {
  const { t, lang, toggleLang, theme, toggleTheme } = useApp()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-app/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/store" className="shrink-0">
          <Wordmark size="sm" />
        </Link>

        <nav className="ms-6 hidden items-center gap-6 lg:flex">
          <a href="#shop" className="text-[0.78rem] font-medium text-muted transition hover:text-ink">
            {t('store.navShop')}
          </a>
          <a href="#perks" className="text-[0.78rem] font-medium text-muted transition hover:text-ink">
            {t('store.navDeals')}
          </a>
          <a href="#footer" className="text-[0.78rem] font-medium text-muted transition hover:text-ink">
            {t('store.navAbout')}
          </a>
        </nav>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[0.7rem] font-semibold text-muted transition hover:text-ink sm:flex"
            title={t('nav.pos')}
          >
            <ScanLine className="size-3.5" />
            <span className="hidden md:inline">{t('nav.pos')}</span>
          </Link>

          <div className="flex h-9 items-center rounded-lg border border-line bg-surface p-0.5">
            {[
              { code: 'en', label: 'EN' },
              { code: 'ar', label: 'ع' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => lang !== item.code && toggleLang()}
                className={cn(
                  'grid h-7 min-w-[28px] place-items-center rounded-md px-1 text-[0.65rem] font-bold transition',
                  lang === item.code ? 'bg-surface3 text-ink' : 'text-muted hover:text-ink',
                )}
                aria-pressed={lang === item.code}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={t('topbar.theme')}>
            {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[0.72rem] font-semibold text-ink transition hover:border-muted/40 hover:bg-surface2"
          >
            <ShoppingBag className="size-4" />
            <span className="hidden sm:inline">{t('store.cart')}</span>
            <span className="grid min-w-[18px] place-items-center rounded-full bg-accent px-1 font-mono text-[0.55rem] font-bold leading-4 text-accent-ink">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}

function StoreProductCard({ product, onAdd }) {
  const { t, lang } = useApp()
  const out = Number(product.stock) <= 0
  const low = !out && Number(product.stock) <= Number(product.low_stock_threshold)
  const name = nameOf(product, lang)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition duration-200 hover:-translate-y-1 hover:border-accent-border">
      <div className="relative aspect-square overflow-hidden bg-surface2">
        <ProductImage
          src={product.image_url}
          alt={name}
          category={product.category}
          className="absolute inset-0 h-full w-full"
        />
        <span className="absolute start-3 top-3">
          {out ? (
            <span className="chip h-6 border-danger/25 bg-danger-soft text-danger">{t('store.soldOut')}</span>
          ) : low ? (
            <span className="chip h-6 border-warn/25 bg-warn-soft text-warn">
              {t('store.lowStock', { count: product.stock })}
            </span>
          ) : (
            <span className="chip h-6 border-line bg-surface/85 backdrop-blur">{t('store.inStock')}</span>
          )}
        </span>

        <button
          type="button"
          onClick={() => onAdd(product)}
          disabled={out}
          className={cn(
            'absolute inset-x-3 bottom-3 flex h-10 items-center justify-center gap-2 rounded-lg text-[0.72rem] font-semibold shadow-lg backdrop-blur transition duration-200',
            out
              ? 'cursor-not-allowed bg-surface/90 text-muted'
              : 'bg-surface/95 text-ink opacity-100 hover:bg-accent hover:text-accent-ink lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100',
          )}
        >
          {out ? (
            t('store.soldOut')
          ) : (
            <>
              <Plus className="size-3.5" />
              {t('store.addToCart')}
            </>
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[0.575rem] font-semibold uppercase tracking-[0.14em] text-muted">
          {t(`category.${product.category}`)}
        </p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.4em] text-[0.9rem] font-semibold leading-snug text-ink">
          {name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="font-mono text-[0.95rem] font-bold tracking-tight text-ink">
            {formatMoney(product.price, lang)}
          </span>
          <span className="font-mono text-[0.575rem] text-muted">{product.sku}</span>
        </div>
      </div>
    </article>
  )
}

function StoreCartDrawer({
  open,
  onClose,
  cart,
  setQuantity,
  removeItem,
  clearCart,
  totals,
  payment,
  setPayment,
  onPlaceOrder,
  placedOrder,
  onResetOrder,
  onViewReceipt,
}) {
  const { t, lang } = useApp()
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  const validationSchema = Yup.object({
    customer_name: Yup.string().trim().min(2, t('store.nameRequired')).required(t('store.nameRequired')),
    customer_phone: Yup.string()
      .trim()
      .matches(/^[+]?[\d\s()-]{7,20}$/, t('store.phoneRequired'))
      .required(t('store.phoneRequired')),
  })

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={placedOrder ? t('store.orderPlaced') : t('store.bagTitle')}
      subtitle={
        placedOrder
          ? t('store.orderPlacedDesc')
          : itemCount > 0
            ? `${formatNumber(itemCount, lang)} ${t('common.items')} · ${t('store.stockLegend')}`
            : t('store.bagEmptyHint')
      }
      eyebrow={t('store.badge')}
      width="sm:max-w-[440px]"
      label={t('store.bagTitle')}
    >
      {placedOrder ? (
        <div className="flex h-full flex-col items-center px-6 py-10 text-center">
          <span className="grid size-16 place-items-center rounded-2xl border border-accent-border bg-accent-soft text-accent">
            <CheckCircle2 className="size-8" />
          </span>
          <h3 className="mt-5 font-display text-xl font-extrabold tracking-tight text-ink">
            {t('store.orderPlaced')}
          </h3>
          <p className="mt-2 max-w-[30ch] text-xs leading-relaxed text-muted">
            {t('store.orderPlacedDesc')}
          </p>

          <div className="mt-6 w-full rounded-xl border border-line bg-surface2/60 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">{t('store.orderNumber')}</span>
              <span className="font-mono font-semibold text-ink">{placedOrder.order_number}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-muted">{t('common.total')}</span>
              <span className="font-mono font-semibold text-ink">
                {formatMoney(placedOrder.total_amount, lang)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-muted">{t('store.delivery')}</span>
              <span className="font-medium text-accent">{t('store.free')}</span>
            </div>
          </div>

          <div className="mt-6 grid w-full gap-2">
            <button type="button" onClick={onViewReceipt} className="btn btn-primary h-10">
              {t('store.receipt')}
            </button>
            <button type="button" onClick={onResetOrder} className="btn btn-outline h-10">
              {t('store.continueShopping')}
            </button>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className="flex h-full flex-col">
          <EmptyState
            icon={ShoppingBag}
            title={t('store.bagEmpty')}
            hint={t('store.bagEmptyHint')}
            className="flex-1"
            action={
              <button type="button" onClick={onClose} className="btn btn-outline h-9">
                {t('store.browse')}
              </button>
            }
          />
        </div>
      ) : (
        <Formik
          initialValues={{ customer_name: '', customer_phone: '' }}
          validationSchema={validationSchema}
          onSubmit={async (values, helpers) => {
            try {
              await onPlaceOrder(values)
            } catch {
              /* parent surfaces the error toast */
            } finally {
              helpers.setSubmitting(false)
            }
          }}
        >
          {(formik) => (
            <form onSubmit={formik.handleSubmit} className="flex flex-col">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('store.summary')}
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="flex items-center gap-1 text-[0.65rem] font-medium text-muted transition hover:text-danger"
                >
                  <Trash2 className="size-3" />
                  {t('pos.clearCart')}
                </button>
              </div>

              <ul className="divide-y divide-line-soft px-2">
                {cart.map((line) => (
                  <li key={line.product.id} className="flex gap-3 px-2 py-4">
                    <ProductImage
                      src={line.product.image_url}
                      alt={nameOf(line.product, lang)}
                      category={line.product.category}
                      className="size-16 shrink-0 rounded-xl border border-line"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[0.78rem] font-semibold text-ink">
                            {nameOf(line.product, lang)}
                          </p>
                          <p className="mt-0.5 font-mono text-[0.6rem] text-muted">
                            {formatMoney(line.product.price, lang)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(line.product.id)}
                          className="text-muted transition hover:text-danger"
                          aria-label={t('pos.remove')}
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <QtyStepper
                          size="sm"
                          value={line.quantity}
                          max={line.product.stock}
                          onChange={(value) => setQuantity(line.product.id, value)}
                          tone="accent"
                        />
                        <span className="font-mono text-[0.78rem] font-bold text-ink">
                          {formatMoney(line.product.price * line.quantity, lang)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 border-t border-line px-5 py-4 text-[0.78rem]">
                <div className="flex justify-between text-muted">
                  <span>{t('common.subtotal')}</span>
                  <span className="font-mono text-ink">{formatMoney(totals.subtotal, lang)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t('pos.vat')}</span>
                  <span className="font-mono text-ink">{formatMoney(totals.tax, lang)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t('store.delivery')}</span>
                  <span className="font-medium text-accent">{t('store.free')}</span>
                </div>
                <div className="flex items-end justify-between border-t border-line pt-2.5">
                  <span className="text-[0.8rem] font-semibold text-ink">{t('common.total')}</span>
                  <span className="font-mono text-lg font-bold tracking-tight text-ink">
                    {formatMoney(totals.total, lang)}
                  </span>
                </div>
              </div>

              <div className="border-t border-line px-5 py-4">
                <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('store.checkoutTitle')}
                </p>
                <div className="space-y-3">
                  <div>
                    <input
                      name="customer_name"
                      value={formik.values.customer_name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder={t('store.fullName')}
                      className={cn(
                        'input h-10 text-[0.78rem]',
                        formik.touched.customer_name && formik.errors.customer_name && 'border-danger/60',
                      )}
                    />
                    {formik.touched.customer_name && formik.errors.customer_name && (
                      <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.customer_name}</p>
                    )}
                  </div>
                  <div>
                    <input
                      name="customer_phone"
                      value={formik.values.customer_phone}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder={t('store.phone')}
                      inputMode="tel"
                      className={cn(
                        'input h-10 text-[0.78rem]',
                        formik.touched.customer_phone && formik.errors.customer_phone && 'border-danger/60',
                      )}
                    />
                    {formik.touched.customer_phone && formik.errors.customer_phone && (
                      <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.customer_phone}</p>
                    )}
                  </div>
                </div>

                <p className="mb-2 mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('store.paymentMethod')}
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
                            : 'border-line bg-surface2 text-muted hover:text-ink',
                        )}
                        aria-pressed={active}
                      >
                        <Icon className="size-3.5" />
                        {t(`payment.${method.id}`)}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="btn btn-primary mt-4 h-11 w-full text-[0.8rem]"
                >
                  {formik.isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      {t('store.placingOrder')}
                    </>
                  ) : (
                    <>
                      {t('store.placeOrder')}
                      <ArrowRight className="size-4 rtl:rotate-180" />
                    </>
                  )}
                </button>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-[0.6rem] text-muted">
                  <ShieldCheck className="size-3" />
                  {t('store.secure')} · {t('store.deliveryNote')}
                </p>
              </div>
            </form>
          )}
        </Formik>
      )}
    </Drawer>
  )
}

export default function StorePage() {
  const { t, lang, toast } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [payment, setPayment] = useState('card')
  const [placedOrder, setPlacedOrder] = useState(null)
  const [receiptOrder, setReceiptOrder] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)

  useEffect(() => {
    let active = true
    fetchProducts()
      .then((rows) => {
        if (active) setProducts(rows)
      })
      .catch(() => {
        if (active) toast(t('common.error'), 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visibleProducts = useMemo(() => products.filter((product) => product.is_available), [products])

  const categories = useMemo(() => {
    const present = [...new Set(visibleProducts.map((product) => product.category))]
    return ['All', ...present.sort()]
  }, [visibleProducts])

  const filtered = useMemo(
    () =>
      visibleProducts.filter(
        (product) => category === 'All' || product.category === category,
      ),
    [visibleProducts, category],
  )

  const featured = visibleProducts.slice(0, 3)
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = round2(
    cart.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0),
  )
  const tax = round2(subtotal * TAX_RATE)
  const total = round2(subtotal + tax)
  const totals = { subtotal, tax, total }

  const addToCart = (product) => {
    if (Number(product.stock) <= 0) return
    const existing = cart.find((line) => line.product.id === product.id)
    const nextQty = (existing?.quantity || 0) + 1
    if (nextQty > Number(product.stock)) {
      toast(t('pos.stockLimit', { count: product.stock }), 'error')
      return
    }
    setCart((current) => {
      const match = current.find((line) => line.product.id === product.id)
      return match
        ? current.map((line) =>
            line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
          )
        : [...current, { product, quantity: 1 }]
    })
    toast(t('store.addedToast', { name: nameOf(product, lang) }), 'success')
  }

  const setQuantity = (productId, quantity) => {
    setCart((current) =>
      current.map((line) =>
        line.product.id === productId
          ? { ...line, quantity: Math.min(Math.max(1, quantity), Number(line.product.stock)) }
          : line,
      ),
    )
  }

  const removeItem = (productId) => {
    setCart((current) => current.filter((line) => line.product.id !== productId))
  }

  const clearCart = () => setCart([])

  const placeOrder = async (values) => {
    if (!cart.length) {
      toast(t('store.emptyCartError'), 'error')
      throw new Error('empty')
    }
    try {
      const order = await createOrder({
        channel: 'online',
        payment_method: payment,
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        items: cart,
        discount_amount: 0,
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
      setPlacedOrder(order)
      setReceiptOrder(order)
      setCart([])
      toast(t('store.orderPlaced'), 'success', { title: t('toast.successTitle') })
      return order
    } catch (error) {
      toast(t('store.checkoutError'), 'error', { title: t('toast.errorTitle') })
      throw error
    }
  }

  const resetOrder = () => {
    setPlacedOrder(null)
    setCartOpen(false)
    setTimeout(() => {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
  }

  return (
    <div className="min-h-screen bg-app">
      <StoreHeader cartCount={itemCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" />
          <div className="glow-accent pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:py-20">
            <div className="max-w-xl">
              <span className="inline-flex h-7 items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 text-[0.65rem] font-semibold text-accent">
                <Sparkles className="size-3.5" />
                {t('store.heroEyebrow')}
              </span>
              <h1 className="mt-5 font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[3.25rem] lg:text-[3.6rem]">
                {t('store.heroTitle')}
                <br />
                <span className="bg-linear-to-r from-accent to-accent-bright bg-clip-text text-transparent">
                  {t('store.heroAccent')}
                </span>
              </h1>
              <p className="mt-5 max-w-md text-[0.9rem] leading-relaxed text-muted">
                {t('store.heroSubtitle')}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#shop"
                  className="btn btn-primary h-11 px-5 text-[0.8rem]"
                >
                  {t('store.shopCta')}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </a>
                <span className="flex items-center gap-2 text-[0.75rem] font-medium text-muted">
                  <Truck className="size-4 text-accent" />
                  {t('store.heroSecondary')}
                </span>
              </div>

              <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
                <div>
                  <dt className="text-[0.575rem] font-semibold uppercase tracking-[0.13em] text-muted">
                    {t('store.heroStatProducts')}
                  </dt>
                  <dd className="mt-1 font-display text-lg font-bold text-ink">
                    {formatNumber(visibleProducts.length || 6, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.575rem] font-semibold uppercase tracking-[0.13em] text-muted">
                    {t('store.heroStatDelivery')}
                  </dt>
                  <dd className="mt-1 font-display text-lg font-bold text-ink">
                    {t('common.today')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.575rem] font-semibold uppercase tracking-[0.13em] text-muted">
                    {t('store.heroStatRating')}
                  </dt>
                  <dd className="mt-1 flex items-center gap-1 font-display text-lg font-bold text-ink">
                    4.9
                    <Star className="size-3.5 fill-accent text-accent" />
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative mx-auto hidden w-full max-w-[440px] lg:block">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-accent/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-surface p-3 shadow-[var(--shadow-pop)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-surface2">
                  {featured[0] ? (
                    <ProductImage
                      src={featured[0].image_url}
                      alt={nameOf(featured[0], lang)}
                      category={featured[0].category}
                      className="absolute inset-0 h-full w-full"
                    />
                  ) : (
                    <div className="skeleton h-full w-full" />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/5 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4">
                    <span className="chip h-6 border-white/20 bg-white/15 text-white backdrop-blur">
                      <Star className="size-3 fill-white text-white" />
                      Best seller
                    </span>
                    <p className="mt-2 font-display text-base font-bold text-white">
                      {featured[0] ? nameOf(featured[0], lang) : 'Sony WH-1000XM5'}
                    </p>
                    <p className="font-mono text-[0.75rem] text-white/75">
                      {featured[0] ? formatMoney(featured[0].price, lang) : formatMoney(1399, lang)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -start-8 top-16 w-[168px] rounded-xl border border-line bg-surface p-2.5 shadow-[var(--shadow-pop)]">
                <div className="flex items-center gap-2.5">
                  {featured[1] ? (
                    <ProductImage
                      src={featured[1].image_url}
                      alt={nameOf(featured[1], lang)}
                      category={featured[1].category}
                      className="size-10 shrink-0 rounded-lg border border-line"
                    />
                  ) : (
                    <div className="skeleton size-10 rounded-lg" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[0.625rem] font-semibold text-ink">
                      {featured[1] ? nameOf(featured[1], lang) : 'AirPods Pro'}
                    </p>
                    <p className="font-mono text-[0.6rem] text-accent">
                      {featured[1] ? formatMoney(featured[1].price, lang) : formatMoney(999, lang)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -end-4 bottom-16 flex items-center gap-2 rounded-xl border border-accent-border bg-surface px-3 py-2.5 shadow-[var(--shadow-pop)]">
                <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
                  <PackageCheck className="size-4" />
                </span>
                <span>
                  <span className="block text-[0.625rem] font-bold text-ink">Same-day dispatch</span>
                  <span className="block font-mono text-[0.55rem] text-muted">Riyadh · Jeddah · Dammam</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Perks */}
        <section id="perks" className="border-b border-line bg-surface/40">
          <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
            {[
              { icon: Truck, title: t('store.trust1'), desc: t('store.deliveryNote') },
              { icon: ShieldCheck, title: t('store.trust2'), desc: t('store.secure') },
              { icon: RotateCcw, title: t('store.trust3'), desc: t('store.free') },
            ].map((perk) => (
              <div key={perk.title} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface2 text-accent">
                  <perk.icon className="size-4" />
                </span>
                <div>
                  <p className="text-[0.75rem] font-semibold text-ink">{perk.title}</p>
                  <p className="text-[0.65rem] text-muted">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Catalog */}
        <section id="shop" className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-accent">
                {t('store.badge')}
              </p>
              <h2 className="mt-2 font-display text-[1.8rem] font-extrabold tracking-[-0.035em] text-ink">
                {t('store.catalogTitle')}
              </h2>
              <p className="mt-1 text-sm text-muted">{t('store.catalogSubtitle')}</p>
            </div>

            <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
              {categories.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setCategory(entry)}
                  className={cn(
                    'h-8 shrink-0 rounded-full border px-3.5 text-[0.7rem] font-semibold transition',
                    category === entry
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                  aria-pressed={category === entry}
                >
                  {entry === 'All' ? t('store.filterAll') : t(`category.${entry}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7">
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-2xl border border-line bg-surface">
                    <div className="skeleton aspect-square rounded-none" />
                    <div className="space-y-2 p-4">
                      <div className="skeleton h-2.5 w-1/3" />
                      <div className="skeleton h-3 w-4/5" />
                      <div className="skeleton h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title={t('common.noResults')}
                hint={t('common.tryAgain')}
                className="rounded-2xl border border-dashed border-line bg-surface/50"
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product) => (
                  <StoreProductCard key={product.id} product={product} onAdd={addToCart} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer id="footer" className="border-t border-line bg-surface/40">
          <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="max-w-sm">
              <Wordmark size="sm" />
              <p className="mt-3 text-[0.75rem] leading-relaxed text-muted">
                {t('store.heroSubtitle')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[0.7rem] text-muted">
              <span className="flex items-center gap-1.5">
                <Globe className="size-3.5" /> Riyadh, Saudi Arabia
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-accent" /> {t('store.secure')}
              </span>
              <Link to="/login" className="font-semibold text-ink transition hover:text-accent">
                {t('auth.signIn')}
              </Link>
            </div>
          </div>
          <div className="border-t border-line px-4 py-4 text-center font-mono text-[0.6rem] text-muted">
            © {new Date().getFullYear()} CloudPOS · {t('store.badge')}
          </div>
        </footer>
      </main>

      <StoreCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setQuantity={setQuantity}
        removeItem={removeItem}
        clearCart={clearCart}
        totals={totals}
        payment={payment}
        setPayment={setPayment}
        onPlaceOrder={placeOrder}
        placedOrder={placedOrder}
        onResetOrder={resetOrder}
        onViewReceipt={() => {
          setCartOpen(false)
          setReceiptOpen(true)
        }}
      />

      <ReceiptModal order={receiptOrder} open={receiptOpen} onClose={() => setReceiptOpen(false)} />
    </div>
  )
}
