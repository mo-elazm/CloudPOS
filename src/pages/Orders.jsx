import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Globe,
  ReceiptText,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchOrders } from '../lib/db'
import {
  cn,
  formatDate,
  formatMoney,
  formatNumber,
  formatTime,
} from '../lib/format'
import { ChannelBadge, PaymentLabel, StatusBadge } from '../components/ui/Badges'
import { EmptyState } from '../components/ui/EmptyState'
import { ReceiptModal } from '../components/ReceiptModal'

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

export default function OrdersPage() {
  const { t, lang, toast } = useApp()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [channel, setChannel] = useState('all')
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const rows = await fetchOrders()
      setOrders(rows)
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

  const completed = useMemo(() => orders.filter((order) => order.status === 'completed'), [orders])

  const revenue = useMemo(
    () => completed.reduce((sum, order) => sum + Number(order.total_amount), 0),
    [completed],
  )
  const onlineRevenue = useMemo(
    () =>
      completed
        .filter((order) => order.channel === 'online')
        .reduce((sum, order) => sum + Number(order.total_amount), 0),
    [completed],
  )
  const onlineShare = revenue > 0 ? Math.round((onlineRevenue / revenue) * 100) : 0
  const avgOrder = completed.length ? revenue / completed.length : 0

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesChannel = channel === 'all' || order.channel === channel
      const matchesStatus = status === 'all' || order.status === status
      const haystack = `${order.order_number} ${order.customer_name || ''} ${order.customer_phone || ''}`.toLowerCase()
      return matchesChannel && matchesStatus && (!q || haystack.includes(q))
    })
  }, [orders, channel, status, query])

  const channels = [
    { id: 'all', label: t('common.all'), count: orders.length },
    { id: 'pos', label: t('orders.pos'), count: orders.filter((order) => order.channel === 'pos').length },
    { id: 'online', label: t('orders.online'), count: orders.filter((order) => order.channel === 'online').length },
  ]

  const statuses = [
    { id: 'all', label: t('common.all') },
    { id: 'completed', label: t('orders.completed') },
    { id: 'pending', label: t('orders.pending') },
    { id: 'refunded', label: t('orders.refunded') },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.9rem]">
            {t('orders.title')}
          </h2>
          <p className="mt-1 text-[0.8125rem] text-muted">{t('orders.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => load(true)}
          disabled={refreshing}
          className="btn btn-outline h-9 text-[0.72rem]"
        >
          <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
          {refreshing ? t('common.loading') : t('common.refresh')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Wallet}
          label={t('orders.kpiRevenue')}
          value={formatMoney(revenue, lang, { compact: true })}
          hint={t('orders.kpiRevenueHint')}
        />
        <KpiCard
          icon={ReceiptText}
          label={t('orders.kpiOrders')}
          value={formatNumber(orders.length, lang)}
          hint={t('orders.kpiOrdersHint')}
          tone="info"
        />
        <KpiCard
          icon={TrendingUp}
          label={t('orders.kpiAvg')}
          value={formatMoney(avgOrder, lang, { compact: true })}
          hint={t('orders.kpiAvgHint')}
          tone="warn"
        />
        <KpiCard
          icon={Globe}
          label={t('orders.kpiOnline')}
          value={`${formatNumber(onlineShare, lang)}%`}
          hint={t('orders.kpiOnlineHint')}
          tone="violet"
        />
      </div>

      <div className="surface-card overflow-hidden rounded-xl">
        <div className="flex flex-col gap-3 border-b border-line p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-line bg-surface2 p-0.5">
              {channels.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setChannel(entry.id)}
                  className={cn(
                    'flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[0.7rem] font-semibold transition',
                    channel === entry.id
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-muted hover:text-ink',
                  )}
                >
                  {entry.label}
                  <span className="font-mono text-[0.55rem] opacity-70">{entry.count}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {statuses.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setStatus(entry.id)}
                  className={cn(
                    'h-7 rounded-md border px-2.5 text-[0.7rem] font-medium transition',
                    status === entry.id
                      ? 'border-accent-border bg-accent-soft text-accent'
                      : 'border-transparent text-muted hover:bg-surface2 hover:text-ink',
                  )}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-[260px]">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('orders.searchPlaceholder')}
              className="input h-8 ps-8 pe-7 text-[0.7rem]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute end-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label={t('common.close')}
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={ReceiptText} title={t('orders.empty')} hint={t('orders.emptyHint')} />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="table-base min-w-[1000px]">
              <thead>
                <tr>
                  <th>{t('orders.tableOrder')}</th>
                  <th>{t('orders.tableCustomer')}</th>
                  <th>{t('orders.tableChannel')}</th>
                  <th>{t('orders.tableItems')}</th>
                  <th>{t('orders.tablePayment')}</th>
                  <th>{t('orders.tableDate')}</th>
                  <th className="text-end">{t('orders.tableTotal')}</th>
                  <th>{t('orders.tableStatus')}</th>
                  <th className="text-end">{t('orders.receipt')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="cursor-pointer"
                    onClick={() => setSelected(order)}
                  >
                    <td>
                      <span className="whitespace-nowrap font-mono text-[0.7rem] font-semibold text-ink">
                        {order.order_number}
                      </span>
                    </td>
                    <td>
                      <p className="text-[0.75rem] font-medium text-ink">
                        {order.customer_name || t('pos.walkIn')}
                      </p>
                      {order.customer_phone && (
                        <p className="mt-0.5 font-mono text-[0.6rem] text-muted">{order.customer_phone}</p>
                      )}
                    </td>
                    <td>
                      <ChannelBadge channel={order.channel} />
                    </td>
                    <td>
                      <span className="text-[0.72rem] text-muted">
                        {formatNumber(order.items_count, lang)} {t('common.items')}
                      </span>
                    </td>
                    <td>
                      <PaymentLabel method={order.payment_method} />
                    </td>
                    <td>
                      <p className="whitespace-nowrap text-[0.72rem] text-ink">{formatDate(order.created_at, lang)}</p>
                      <p className="mt-0.5 font-mono text-[0.6rem] text-muted">
                        {formatTime(order.created_at, lang)}
                      </p>
                    </td>
                    <td className="text-end">
                      <span className="font-mono text-[0.75rem] font-bold text-ink">
                        {formatMoney(order.total_amount, lang)}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setSelected(order)
                        }}
                        className="icon-btn ms-auto size-7"
                        title={t('orders.viewReceipt')}
                        aria-label={t('orders.viewReceipt')}
                      >
                        <ArrowUpRight className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line px-3 py-2.5 text-[0.65rem] text-muted">
          <span>{t('orders.count', { count: formatNumber(filtered.length, lang) })}</span>
          <span className="font-mono">
            {formatMoney(
              filtered.reduce((sum, order) => sum + Number(order.total_amount), 0),
              lang,
            )}
          </span>
        </div>
      </div>

      <ReceiptModal order={selected} open={Boolean(selected)} onClose={() => setSelected(null)} />
    </div>
  )
}
