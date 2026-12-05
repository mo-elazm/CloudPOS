import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Boxes,
  CornerDownLeft,
  Package,
  ReceiptText,
  ScanLine,
  Search,
  Store,
} from 'lucide-react'
import { Modal } from './ui/Modal'
import { useApp } from '../context/AppContext'
import { fetchProducts } from '../lib/db'
import { cn } from '../lib/format'
import { ProductImage } from './ui/ProductImage'

export function CommandPalette({ open, onClose }) {
  const { t, lang } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    fetchProducts()
      .then((rows) => setProducts(rows))
      .catch(() => setProducts([]))
    return () => window.clearTimeout(timer)
  }, [open])

  const pages = useMemo(
    () => [
      { to: '/', label: t('nav.pos'), icon: ScanLine, keywords: 'pos terminal register checkout' },
      { to: '/store', label: t('nav.store'), icon: Store, keywords: 'store shop online catalog' },
      { to: '/orders', label: t('nav.orders'), icon: ReceiptText, keywords: 'orders history sales receipts' },
      { to: '/inventory', label: t('nav.inventory'), icon: Boxes, keywords: 'inventory stock products' },
      { to: '/analytics', label: t('nav.analytics'), icon: BarChart3, keywords: 'analytics reports revenue' },
    ],
    [t],
  )

  const { pageResults, productResults } = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchingPages = pages.filter(
      (page) => !q || `${page.label} ${page.keywords}`.toLowerCase().includes(q),
    )
    const matchingProducts = (q
      ? products.filter((product) =>
          [product.name_en, product.name_ar, product.sku, product.category]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(q),
        )
      : products
    ).slice(0, 6)
    return { pageResults: matchingPages, productResults: matchingProducts }
  }, [pages, products, query])

  const flatItems = useMemo(
    () => [
      ...pageResults.map((page) => ({ type: 'page', ...page })),
      ...productResults.map((product) => ({ type: 'product', product })),
    ],
    [pageResults, productResults],
  )

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector('[data-active="true"]')
    node?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const execute = (item) => {
    if (!item) return
    onClose()
    if (item.type === 'product') {
      navigate('/', { state: { addProductId: item.product.id } })
    } else {
      navigate(item.to)
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((current) => Math.min(current + 1, flatItems.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      execute(flatItems[active])
    }
  }

  return (
    <Modal open={open} onClose={onClose} hideClose className="max-w-[560px]" label={t('command.title')}>
      <div className="animate-scale-in overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-pop)]">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t('command.placeholder')}
            className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            aria-label={t('command.placeholder')}
          />
          <span className="kbd shrink-0">esc</span>
        </div>

        <div ref={listRef} className="scroll-thin max-h-[380px] overflow-y-auto p-2">
          {flatItems.length === 0 && (
            <div className="px-3 py-10 text-center">
              <p className="text-sm font-medium text-ink">{t('command.noResults')}</p>
              <p className="mt-1 text-xs text-muted">{t('common.tryAgain')}</p>
            </div>
          )}

          {pageResults.length > 0 && (
            <div>
              <p className="px-3 pb-1.5 pt-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted/80">
                {t('command.pages')}
              </p>
              {pageResults.map((page, index) => {
                const Icon = page.icon
                return (
                  <button
                    key={page.to}
                    type="button"
                    data-active={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => execute({ type: 'page', ...page })}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition',
                      index === active ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-surface2',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-md border',
                        index === active
                          ? 'border-accent-border bg-surface/60 text-accent'
                          : 'border-line bg-surface2 text-muted',
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <span className="flex-1 text-[0.8rem] font-medium">{page.label}</span>
                    {index === active && <CornerDownLeft className="size-3.5 opacity-60" />}
                  </button>
                )
              })}
            </div>
          )}

          {productResults.length > 0 && (
            <div>
              <p className="px-3 pb-1.5 pt-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted/80">
                {t('command.products')}
              </p>
              {productResults.map((product, productIndex) => {
                const index = pageResults.length + productIndex
                const name = lang === 'ar' ? product.name_ar || product.name_en : product.name_en
                return (
                  <button
                    key={product.id}
                    type="button"
                    data-active={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => execute({ type: 'product', product })}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start transition',
                      index === active ? 'bg-accent-soft' : 'hover:bg-surface2',
                    )}
                  >
                    <ProductImage
                      src={product.image_url}
                      alt={name}
                      category={product.category}
                      className="size-9 shrink-0 rounded-md border border-line"
                    />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate text-[0.8rem] font-medium', index === active ? 'text-accent' : 'text-ink')}>
                        {name}
                      </span>
                      <span className="block truncate font-mono text-[0.625rem] text-muted">
                        {product.sku} · {t('command.addProductHint')}
                      </span>
                    </span>
                    <Package className="size-3.5 shrink-0 text-muted" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-surface2/50 px-4 py-2.5">
          <div className="flex items-center gap-3 text-[0.625rem] text-muted">
            <span className="flex items-center gap-1">
              <span className="kbd size-5"><ArrowUp className="size-3" /></span>
              <span className="kbd size-5"><ArrowDown className="size-3" /></span>
              {t('command.navigate')}
            </span>
            <span className="flex items-center gap-1">
              <span className="kbd h-5"><CornerDownLeft className="size-3" /></span>
              {t('command.select')}
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-[0.625rem] text-muted">
            <span className="kbd">⌘</span>K
          </span>
        </div>
      </div>
    </Modal>
  )
}
