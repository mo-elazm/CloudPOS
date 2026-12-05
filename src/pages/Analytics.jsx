import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  Package,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchOrders, fetchProducts } from '../lib/db'
import {
  cn,
  formatDate,
  formatMoney,
  formatNumber,
  formatWeekday,
} from '../lib/format'
import { ProductImage } from '../components/ui/ProductImage'
import { EmptyState } from '../components/ui/EmptyState'

function KpiCard({ icon: Icon, label, value, hint, tone = 'accent' }) {
  const tones = {
    accent: 'border-accent-border bg-accent-soft text-accent',
    violet: 'border-violet/25 bg-violet-soft text-violet',
    info: 'border-info/25 bg-info-soft text-info',
    warn: 'border-warn/25 bg-warn-soft text-warn',
  }
  return (
    <div className="surface-card rounded-xl p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
        <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg border', tones[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-xl font-extrabold tracking-[-0.03em] text-ink sm:text-[1.4rem]">
        {value}
      </p>
      <p className="mt-1 text-[0.65rem] text-muted">{hint}</p>
    </div>
  )
}

function TrendChart({ days, values, lang, label }) {
  const width = 640
  const height = 178
  const padX = 6
  const padY = 14
  const max = Math.max(...values, 1)
  const rtl = lang === 'ar'
  const points = values.map((value, index) => {
    const progress = index / Math.max(values.length - 1, 1)
    const x = rtl
      ? width - padX - progress * (width - padX * 2)
      : padX + progress * (width - padX * 2)
    const y = height - padY - (value / max) * (height - padY * 2)
    return { x, y, value }
  })
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ')
  const area = `${line} L${points[points.length - 1].x},${height} L${points[0].x},${height} Z`

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-[178px] w-full overflow-visible"
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            x2={width}
            y1={height - padY - ratio * (height - padY * 2)}
            y2={height - padY - ratio * (height - padY * 2)}
            stroke="var(--line-soft)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill="url(#trend-fill)" />
        <path
          d={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {points.map((point) => (
          <circle
            key={point.x}
            cx={point.x}
            cy={point.y}
            r="3"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      <div className="mt-3 grid grid-cols-7 gap-1 border-t border-line-soft pt-2.5">
        {days.map((day, index) => (
          <div key={index} className="text-center">
            <p className="text-[0.575rem] font-semibold uppercase tracking-wide text-muted">
              {formatWeekday(day, lang)}
            </p>
            <p className="mt-0.5 font-mono text-[0.575rem] text-muted/80">
              {formatMoney(values[index], lang, { compact: true })}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const { t, lang, toast } = useApp()
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const [orderRows, productRows] = await Promise.all([fetchOrders(), fetchProducts()])
      setOrders(orderRows)
      setProducts(productRows)
    } catch (error) {
      console.error(error)
      toast(t('common.error'), 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const days = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today)
      day.setDate(today.getDate() - (6 - index))
      return day
    })
  }, [])

  const periodStart = days[0].getTime()

  const periodOrders = useMemo(
    () => orders.filter((order) => new Date(order.created_at).getTime() >= periodStart),
    [orders, periodStart],
  )

  const completed = useMemo(
    () => periodOrders.filter((order) => order.status === 'completed'),
    [periodOrders],
  )

  const revenue = completed.reduce((sum, order) => sum + Number(order.total_amount), 0)
  const unitsSold = completed.reduce(
    (sum, order) =>
      sum +
      (order.items || []).reduce((itemSum, item) => itemSum + Number(item.quantity || 0), 0),
    0,
  )
  const avgBasket = completed.length ? revenue / completed.length : 0

  const posRevenue = completed
    .filter((order) => order.channel === 'pos')
    .reduce((sum, order) => sum + Number(order.total_amount), 0)
  const onlineRevenue = completed
    .filter((order) => order.channel === 'online')
    .reduce((sum, order) => sum + Number(order.total_amount), 0)
  const posPct = revenue > 0 ? Math.round((posRevenue / revenue) * 100) : 0
  const onlinePct = revenue > 0 ? 100 - posPct : 0

  const costOfGoods = useMemo(() => {
    const costMap = new Map(products.map((product) => [product.id, Number(product.cost_price)]))
    return completed.reduce(
      (sum, order) =>
        sum +
        (order.items || []).reduce(
          (itemSum, item) =>
            itemSum + (costMap.get(item.product_id) ?? 0) * Number(item.quantity || 0),
          0,
        ),
      0,
    )
  }, [completed, products])

  const grossMargin = revenue - costOfGoods
  const marginPct = revenue > 0 ? Math.round((grossMargin / revenue) * 100) : 0

  const dailyValues = useMemo(
    () =>
      days.map((day) => {
        const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
        return completed.reduce((sum, order) => {
          const created = new Date(order.created_at)
          const orderKey = `${created.getFullYear()}-${created.getMonth()}-${created.getDate()}`
          return orderKey === key ? sum + Number(order.total_amount) : sum
        }, 0)
      }),
    [days, completed],
  )

  const topProducts = useMemo(() => {
    const map = new Map()
    completed.forEach((order) => {
      ;(order.items || []).forEach((item) => {
        const key = item.product_id || item.name_en
        const existing = map.get(key) || {
          name_en: item.name_en,
          name_ar: item.name_ar,
          image_url: item.image_url,
          sku: item.sku,
          quantity: 0,
          revenue: 0,
        }
        existing.quantity += Number(item.quantity || 0)
        existing.revenue += Number(item.line_total || 0)
        map.set(key, existing)
      })
    })
    return [...map.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5)
  }, [completed])

  const lowStock = useMemo(
    () =>
      products
        .filter((product) => Number(product.stock) <= Number(product.low_stock_threshold))
        .sort((a, b) => Number(a.stock) - Number(b.stock))
        .slice(0, 5),
    [products],
  )

  const maxTopQuantity = Math.max(...topProducts.map((product) => product.quantity), 1)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.9rem]">
            {t('analytics.title')}
          </h2>
          <p className="mt-1 text-[0.8125rem] text-muted">{t('analytics.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip h-8 px-3">
            <CalendarDays className="size-3.5" />
            {t('analytics.period')}
          </span>
          <button
            type="button"
            onClick={() => load(true)}
            className="btn btn-outline h-8 text-[0.7rem]"
            disabled={refreshing}
          >
            <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
            {t('common.live')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Wallet}
          label={t('analytics.revenue')}
          value={loading ? '—' : formatMoney(revenue, lang, { compact: true })}
          hint={t('analytics.revenueHint')}
        />
        <KpiCard
          icon={ReceiptText}
          label={t('analytics.orders')}
          value={loading ? '—' : formatNumber(periodOrders.length, lang)}
          hint={t('analytics.ordersHint')}
          tone="info"
        />
        <KpiCard
          icon={ShoppingBag}
          label={t('analytics.avgOrder')}
          value={loading ? '—' : formatMoney(avgBasket, lang, { compact: true })}
          hint={t('analytics.avgOrderHint')}
          tone="warn"
        />
        <KpiCard
          icon={Package}
          label={t('analytics.units')}
          value={loading ? '—' : formatNumber(unitsSold, lang)}
          hint={t('analytics.unitsHint')}
          tone="violet"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface-card rounded-xl p-4 lg:col-span-2 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-[0.95rem] font-bold tracking-tight text-ink">
                {t('analytics.trendTitle')}
              </h3>
              <p className="mt-0.5 text-[0.68rem] text-muted">{t('analytics.trendSubtitle')}</p>
            </div>
            <span className="chip border-accent-border bg-accent-soft text-accent">
              <TrendingUp className="size-3.5" />
              {formatMoney(revenue, lang, { compact: true })}
            </span>
          </div>

          {loading ? (
            <div className="skeleton h-[230px] w-full" />
          ) : completed.length === 0 ? (
            <EmptyState icon={TrendingUp} title={t('analytics.noSales')} hint={t('analytics.noSalesHint')} compact />
          ) : (
            <TrendChart days={days} values={dailyValues} lang={lang} label={t('analytics.trendTitle')} />
          )}
        </section>

        <section className="surface-card flex flex-col rounded-xl p-4 sm:p-5">
          <div>
            <h3 className="font-display text-[0.95rem] font-bold tracking-tight text-ink">
              {t('analytics.channelTitle')}
            </h3>
            <p className="mt-0.5 text-[0.68rem] text-muted">{t('analytics.channelSubtitle')}</p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-5">
            <div
              className="relative grid size-36 place-items-center rounded-full"
              style={{
                background:
                  revenue > 0
                    ? `conic-gradient(var(--accent) 0% ${posPct}%, var(--violet) ${posPct}% 100%)`
                    : 'var(--surface-3)',
              }}
            >
              <div className="grid size-[108px] place-items-center rounded-full bg-surface text-center">
                <div>
                  <p className="font-mono text-[0.95rem] font-bold tracking-tight text-ink">
                    {formatMoney(revenue, lang, { compact: true })}
                  </p>
                  <p className="mt-0.5 text-[0.575rem] uppercase tracking-[0.12em] text-muted">
                    {t('analytics.revenueShort')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 w-full space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[0.72rem] text-muted">
                  <span className="size-2 rounded-full bg-accent" />
                  {t('analytics.pos')}
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[0.7rem] font-semibold text-ink">
                    {formatMoney(posRevenue, lang, { compact: true })}
                  </span>
                  <span className="w-9 text-end font-mono text-[0.6rem] text-muted">{posPct}%</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[0.72rem] text-muted">
                  <span className="size-2 rounded-full bg-violet" />
                  {t('analytics.online')}
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[0.7rem] font-semibold text-ink">
                    {formatMoney(onlineRevenue, lang, { compact: true })}
                  </span>
                  <span className="w-9 text-end font-mono text-[0.6rem] text-muted">{onlinePct}%</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between border-t border-line-soft pt-3">
            <span className="text-[0.65rem] text-muted">{t('analytics.margin')}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[0.72rem] font-bold text-accent">
                {formatNumber(marginPct, lang)}%
              </span>
              <span className="font-mono text-[0.6rem] text-muted">
                {formatMoney(grossMargin, lang, { compact: true })}
              </span>
            </span>
          </div>
        </section>

        <section className="surface-card rounded-xl p-4 lg:col-span-2 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-[0.95rem] font-bold tracking-tight text-ink">
                {t('analytics.topTitle')}
              </h3>
              <p className="mt-0.5 text-[0.68rem] text-muted">{t('analytics.topSubtitle')}</p>
            </div>
            <ShoppingBag className="size-4 text-muted" />
          </div>

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton h-12 w-full" />
              ))}
            </div>
          ) : topProducts.length === 0 ? (
            <EmptyState icon={ShoppingBag} title={t('analytics.noSales')} hint={t('analytics.noSalesHint')} compact />
          ) : (
            <ul className="space-y-3">
              {topProducts.map((product, index) => (
                <li key={`${product.sku}-${index}`} className="flex items-center gap-3">
                  <span className="w-4 shrink-0 font-mono text-[0.65rem] font-bold text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <ProductImage
                    src={product.image_url}
                    alt={product.name_en}
                    className="size-9 shrink-0 rounded-lg border border-line"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[0.75rem] font-semibold text-ink">
                        {lang === 'ar' ? product.name_ar || product.name_en : product.name_en}
                      </p>
                      <span className="shrink-0 font-mono text-[0.62rem] text-muted">
                        {t('analytics.sold', { count: formatNumber(product.quantity, lang) })}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-accent to-accent-bright"
                          style={{ width: `${Math.max(6, (product.quantity / maxTopQuantity) * 100)}%` }}
                        />
                      </div>
                      <span className="w-16 shrink-0 text-end font-mono text-[0.62rem] font-semibold text-ink">
                        {formatMoney(product.revenue, lang, { compact: true })}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card flex flex-col rounded-xl p-4 sm:p-5">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 font-display text-[0.95rem] font-bold tracking-tight text-ink">
                <AlertTriangle className="size-3.5 text-warn" />
                {t('analytics.lowTitle')}
              </h3>
              <p className="mt-0.5 text-[0.68rem] text-muted">{t('analytics.lowSubtitle')}</p>
            </div>
            <Link to="/inventory" className="text-muted transition hover:text-accent" title={t('analytics.viewInventory')}>
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="skeleton h-11 w-full" />
              ))}
            </div>
          ) : lowStock.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <span className="grid size-10 place-items-center rounded-xl border border-accent-border bg-accent-soft text-accent">
                <Boxes className="size-4" />
              </span>
              <p className="mt-3 text-[0.75rem] font-semibold text-ink">{t('analytics.lowEmpty')}</p>
              <p className="mt-1 max-w-[22ch] text-[0.65rem] leading-relaxed text-muted">
                {t('analytics.lowEmptyHint')}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line-soft">
              {lowStock.map((product) => {
                const stock = Number(product.stock)
                return (
                  <li key={product.id} className="flex items-center gap-2.5 py-2.5">
                    <ProductImage
                      src={product.image_url}
                      alt={product.name_en}
                      category={product.category}
                      className="size-8 shrink-0 rounded-md border border-line"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.7rem] font-medium text-ink">
                        {lang === 'ar' ? product.name_ar : product.name_en}
                      </p>
                      <p className="text-[0.575rem] text-muted">
                        {t('analytics.threshold', { count: product.low_stock_threshold })}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'rounded-md border px-1.5 py-0.5 font-mono text-[0.6rem] font-bold',
                        stock <= 0
                          ? 'border-danger/25 bg-danger-soft text-danger'
                          : 'border-warn/25 bg-warn-soft text-warn',
                      )}
                    >
                      {formatNumber(stock, lang)}
                    </span>
                    <Link
                      to="/inventory"
                      className="shrink-0 text-[0.6rem] font-semibold text-accent transition hover:underline"
                    >
                      {t('analytics.restock')}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <p className="text-center text-[0.6rem] font-mono text-muted/70">
        {formatDate(new Date(), lang, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })} · CloudPOS Analytics
      </p>
    </div>
  )
}
