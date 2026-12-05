import { QRCodeSVG } from 'qrcode.react'
import { Check, Printer, X } from 'lucide-react'
import { Modal } from './ui/Modal'
import { useApp } from '../context/AppContext'
import { formatDateTime, formatMoney, formatNumber } from '../lib/format'

export function ReceiptModal({ order, open, onClose, onNewSale }) {
  const { t, lang, dir } = useApp()

  if (!order) return null

  const items = order.items || []
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  const qrValue = `CLOUDPOS|${order.order_number}|${Number(order.total_amount).toFixed(2)}|${order.created_at}`

  return (
    <Modal open={open} onClose={onClose} hideClose className="max-w-[420px]" label={t('receipt.title')}>
      <div className="no-print mb-3 flex items-center justify-between gap-3 px-1">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/70">
          {t('receipt.title')}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="grid size-8 place-items-center rounded-lg border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label={t('receipt.close')}
        >
          <X className="size-4" />
        </button>
      </div>

      <div
        dir={dir}
        className="receipt-print receipt-paper mx-auto w-full max-w-[380px] rounded-[3px] px-6 pb-8 pt-7 text-[0.6875rem] leading-relaxed"
      >
        <header className="text-center">
          <div className="mx-auto mb-2 flex items-center justify-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-[5px] bg-[#0b0b0d]">
              <span className="size-2 rounded-full border-[1.5px] border-[#34D399]" />
            </span>
            <span className="text-[0.95rem] font-extrabold tracking-[-0.03em]">CloudPOS</span>
          </div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.24em] opacity-60">
            {t('app.tagline')}
          </p>
          <div className="mt-3 space-y-0.5 text-[0.625rem] opacity-70">
            <p>CloudPOS Flagship Store · Riyadh</p>
            <p>King Fahd Road · +966 11 000 0000</p>
          </div>
        </header>

        <div className="receipt-rule my-4" />

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[0.625rem]">
          <div className="flex items-center justify-between gap-2">
            <span className="opacity-55">{t('receipt.orderNo')}</span>
            <span className="font-semibold">{order.order_number}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="opacity-55">{order.channel === 'online' ? t('orders.online') : t('orders.pos')}</span>
            <span className="font-semibold uppercase">{t(`payment.${order.payment_method}`)}</span>
          </div>
          <div className="col-span-2 flex items-center justify-between gap-2">
            <span className="opacity-55">{t('receipt.date')}</span>
            <span className="font-medium">{formatDateTime(order.created_at, lang)}</span>
          </div>
          <div className="col-span-2 flex items-center justify-between gap-2">
            <span className="opacity-55">{t('receipt.customer')}</span>
            <span className="max-w-[65%] truncate font-medium">
              {order.customer_name || t('pos.walkIn')}
            </span>
          </div>
        </div>

        <div className="receipt-rule my-4" />

        <div className="mb-2 flex items-center justify-between text-[0.55rem] font-semibold uppercase tracking-[0.16em] opacity-50">
          <span>{t('receipt.items', { count: itemCount })}</span>
          <span>{t('receipt.amount')}</span>
        </div>

        <ul className="space-y-2.5">
          {items.map((item) => (
            <li key={item.id || `${item.product_id}-${item.quantity}`} className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[0.6875rem] font-semibold leading-snug">
                  {lang === 'ar' ? item.name_ar || item.name_en : item.name_en}
                </p>
                <p className="mt-0.5 text-[0.6rem] opacity-55">
                  {item.quantity} × {formatMoney(item.unit_price, lang)}
                </p>
              </div>
              <span className="shrink-0 pt-0.5 text-[0.6875rem] font-semibold">
                {formatMoney(item.line_total, lang)}
              </span>
            </li>
          ))}
        </ul>

        <div className="receipt-rule my-4" />

        <div className="space-y-1.5 text-[0.6875rem]">
          <div className="flex justify-between">
            <span className="opacity-60">{t('receipt.subtotal')}</span>
            <span className="font-medium">{formatMoney(order.subtotal, lang)}</span>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between">
              <span className="opacity-60">{t('common.discount')}</span>
              <span className="font-medium">− {formatMoney(order.discount_amount, lang)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="opacity-60">{t('receipt.vat')}</span>
            <span className="font-medium">{formatMoney(order.tax_amount, lang)}</span>
          </div>
        </div>

        <div className="receipt-rule my-3" />

        <div className="flex items-center justify-between text-[0.875rem] font-extrabold">
          <span>{t('common.total')}</span>
          <span>{formatMoney(order.total_amount, lang)}</span>
        </div>

        <div className="mt-5 flex flex-col items-center gap-2">
          <div className="rounded-md bg-white p-1.5">
            <QRCodeSVG value={qrValue} size={96} level="M" bgColor="#FFFFFF" fgColor="#111111" />
          </div>
          <p className="text-center text-[0.575rem] opacity-50">{t('receipt.scan')}</p>
        </div>

        <div className="receipt-rule my-4" />

        <footer className="space-y-1 text-center text-[0.625rem]">
          <p className="font-semibold">{t('receipt.thankYou')}</p>
          <p className="opacity-50">{t('receipt.vatNo')}</p>
          <p className="pt-1 font-mono text-[0.55rem] opacity-40">
            {formatNumber(itemCount, lang)} {t('common.items')} · {formatDateTime(order.created_at, lang)}
          </p>
        </footer>
      </div>

      <div className="no-print mt-4 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => window.print()} className="btn btn-outline">
          <Printer className="size-4" />
          {t('receipt.print')}
        </button>
        <button
          type="button"
          onClick={onNewSale || onClose}
          className="btn btn-primary"
        >
          <Check className="size-4" />
          {onNewSale ? t('receipt.newSale') : t('common.done')}
        </button>
      </div>
    </Modal>
  )
}
