import { useEffect, useMemo, useState } from 'react'
import { Formik } from 'formik'
import * as Yup from 'yup'
import {
  AlertTriangle,
  Boxes,
  CircleDollarSign,
  Loader2,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  adjustStock,
  fetchProducts,
  saveProduct,
  toggleAvailability,
} from '../lib/db'
import { cn, formatMoney, formatNumber } from '../lib/format'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { ProductImage } from '../components/ui/ProductImage'

const DEFAULT_CATEGORIES = ['Audio', 'Wearables', 'Computing', 'Accessories', 'Gaming', 'General']

const emptyProduct = {
  sku: '',
  name_en: '',
  name_ar: '',
  category: 'Audio',
  cost_price: '',
  price: '',
  stock: '',
  low_stock_threshold: 5,
  is_available: true,
  image_url: '',
}

function KpiCard({ icon: Icon, label, value, hint, tone = 'accent' }) {
  const tones = {
    accent: 'border-accent-border bg-accent-soft text-accent',
    warn: 'border-warn/25 bg-warn-soft text-warn',
    danger: 'border-danger/25 bg-danger-soft text-danger',
    violet: 'border-violet/25 bg-violet-soft text-violet',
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

function AvailabilitySwitch({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative h-5 w-9 shrink-0 rounded-full border transition',
        checked ? 'border-accent/40 bg-accent' : 'border-line bg-surface3',
        disabled && 'opacity-50',
      )}
    >
      <span
        className={cn(
          'absolute top-1/2 size-4 -translate-y-1/2 rounded-full shadow transition-all',
          checked ? 'start-[calc(100%-18px)] bg-accent-ink' : 'start-0.5 bg-muted',
        )}
      />
    </button>
  )
}

export default function InventoryPage() {
  const { t, lang, toast } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [busy, setBusy] = useState(() => new Set())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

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

  const categories = useMemo(() => {
    const present = [...new Set(products.map((product) => product.category))]
    return [...new Set([...DEFAULT_CATEGORIES, ...present])]
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const haystack = `${product.name_en} ${product.name_ar} ${product.sku} ${product.category}`.toLowerCase()
      return matchesCategory && (!q || haystack.includes(q))
    })
  }, [products, query, category])

  const lowStock = products.filter(
    (product) => Number(product.stock) > 0 && Number(product.stock) <= Number(product.low_stock_threshold),
  )
  const outOfStock = products.filter((product) => Number(product.stock) <= 0)
  const stockValue = products.reduce(
    (sum, product) => sum + Number(product.cost_price) * Number(product.stock),
    0,
  )

  const markBusy = (id, value) => {
    setBusy((current) => {
      const next = new Set(current)
      if (value) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const changeStock = async (product, delta) => {
    const nextStock = Math.max(0, Number(product.stock) + delta)
    if (nextStock === Number(product.stock)) return
    markBusy(product.id, true)
    setProducts((current) =>
      current.map((entry) => (entry.id === product.id ? { ...entry, stock: nextStock } : entry)),
    )
    try {
      const updated = await adjustStock(product.id, delta)
      setProducts((current) =>
        current.map((entry) => (entry.id === product.id ? updated : entry)),
      )
      toast(
        t('inventory.stockUpdated', {
          name: lang === 'ar' ? product.name_ar : product.name_en,
          stock: updated.stock,
        }),
        'success',
      )
    } catch (error) {
      console.error(error)
      setProducts((current) =>
        current.map((entry) => (entry.id === product.id ? product : entry)),
      )
      toast(t('common.error'), 'error')
    } finally {
      markBusy(product.id, false)
    }
  }

  const changeAvailability = async (product, value) => {
    markBusy(product.id, true)
    setProducts((current) =>
      current.map((entry) => (entry.id === product.id ? { ...entry, is_available: value } : entry)),
    )
    try {
      await toggleAvailability(product.id, value)
      toast(
        t(value ? 'inventory.availabilityOn' : 'inventory.availabilityOff', {
          name: lang === 'ar' ? product.name_ar : product.name_en,
        }),
        value ? 'success' : 'info',
      )
    } catch (error) {
      console.error(error)
      setProducts((current) =>
        current.map((entry) => (entry.id === product.id ? { ...entry, is_available: !value } : entry)),
      )
      toast(t('common.error'), 'error')
    } finally {
      markBusy(product.id, false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setDrawerOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setDrawerOpen(true)
  }

  const validationSchema = Yup.object({
    sku: Yup.string().trim().required(t('common.required')),
    name_en: Yup.string().trim().required(t('common.required')),
    name_ar: Yup.string().trim().required(t('common.required')),
    category: Yup.string().required(t('common.required')),
    cost_price: Yup.number()
      .typeError(t('common.invalidNumber'))
      .min(0, t('common.invalidNumber'))
      .required(t('common.required')),
    price: Yup.number()
      .typeError(t('common.invalidNumber'))
      .positive(t('common.positiveNumber'))
      .required(t('common.required')),
    stock: Yup.number()
      .typeError(t('common.invalidNumber'))
      .integer(t('common.invalidNumber'))
      .min(0, t('common.invalidNumber'))
      .required(t('common.required')),
    low_stock_threshold: Yup.number()
      .typeError(t('common.invalidNumber'))
      .integer(t('common.invalidNumber'))
      .min(0, t('common.invalidNumber'))
      .required(t('common.required')),
  })

  const handleSave = async (values, helpers) => {
    setSaving(true)
    helpers.setSubmitting(true)
    try {
      const saved = await saveProduct({ ...values, id: editing?.id })
      setProducts((current) => {
        const exists = current.some((entry) => entry.id === saved.id)
        return exists
          ? current.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...current]
      })
      toast(editing ? t('inventory.updated') : t('inventory.created'), 'success')
      setDrawerOpen(false)
      setEditing(null)
    } catch (error) {
      console.error(error)
      toast(t('inventory.error'), 'error', { title: t('toast.errorTitle') })
    } finally {
      setSaving(false)
      helpers.setSubmitting(false)
    }
  }

  const initialValues = editing
    ? {
        sku: editing.sku || '',
        name_en: editing.name_en || '',
        name_ar: editing.name_ar || '',
        category: editing.category || 'Audio',
        cost_price: editing.cost_price ?? '',
        price: editing.price ?? '',
        stock: editing.stock ?? '',
        low_stock_threshold: editing.low_stock_threshold ?? 0,
        is_available: Boolean(editing.is_available),
        image_url: editing.image_url || '',
      }
    : emptyProduct

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.9rem]">
            {t('inventory.title')}
          </h2>
          <p className="mt-1 text-[0.8125rem] text-muted">{t('inventory.subtitle')}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary h-9 text-[0.75rem]">
          <Plus className="size-4" />
          {t('inventory.addProduct')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Boxes}
          label={t('inventory.kpiProducts')}
          value={formatNumber(products.filter((product) => product.is_available).length, lang)}
          hint={t('inventory.kpiProductsHint')}
        />
        <KpiCard
          icon={AlertTriangle}
          label={t('inventory.kpiLow')}
          value={formatNumber(lowStock.length, lang)}
          hint={t('inventory.kpiLowHint')}
          tone="warn"
        />
        <KpiCard
          icon={Package}
          label={t('inventory.kpiOut')}
          value={formatNumber(outOfStock.length, lang)}
          hint={t('inventory.kpiOutHint')}
          tone="danger"
        />
        <KpiCard
          icon={CircleDollarSign}
          label={t('inventory.kpiValue')}
          value={formatMoney(stockValue, lang, { compact: true })}
          hint={t('inventory.kpiValueHint')}
          tone="violet"
        />
      </div>

      <div className="surface-card overflow-hidden rounded-xl">
        <div className="flex flex-col gap-2.5 border-b border-line p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-[280px]">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('inventory.searchPlaceholder')}
                className="input h-9 ps-8 pe-7 text-[0.72rem]"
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
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="input h-9 w-full text-[0.72rem] sm:w-[190px]"
              aria-label={t('inventory.allCategories')}
            >
              <option value="all">{t('inventory.allCategories')}</option>
              {categories.map((entry) => (
                <option key={entry} value={entry}>
                  {t(`category.${entry}`)}
                </option>
              ))}
            </select>
          </div>
          <span className="text-[0.65rem] text-muted">
            {formatNumber(filtered.length, lang)} {t('common.products')}
          </span>
        </div>

        {loading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="skeleton h-14 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title={t('inventory.empty')}
            hint={t('inventory.emptyHint')}
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline h-9">
                <Plus className="size-3.5" />
                {t('inventory.addProduct')}
              </button>
            }
          />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="table-base min-w-[900px]">
              <thead>
                <tr>
                  <th>{t('inventory.tableProduct')}</th>
                  <th>{t('inventory.tableCategory')}</th>
                  <th className="text-end">{t('inventory.tableCost')}</th>
                  <th className="text-end">{t('inventory.tablePrice')}</th>
                  <th>{t('inventory.tableStock')}</th>
                  <th>{t('inventory.tableAvailability')}</th>
                  <th className="text-end">{t('inventory.tableActions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const stock = Number(product.stock)
                  const isBusy = busy.has(product.id)
                  const low = stock > 0 && stock <= Number(product.low_stock_threshold)
                  const out = stock <= 0
                  const name = lang === 'ar' ? product.name_ar : product.name_en

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <ProductImage
                            src={product.image_url}
                            alt={name}
                            category={product.category}
                            className="size-10 shrink-0 rounded-lg border border-line"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[0.75rem] font-semibold text-ink">{name}</p>
                            <p className="mt-0.5 font-mono text-[0.6rem] text-muted">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="chip">{t(`category.${product.category}`)}</span>
                      </td>
                      <td className="text-end">
                        <span className="font-mono text-[0.7rem] text-muted">
                          {formatMoney(product.cost_price, lang)}
                        </span>
                      </td>
                      <td className="text-end">
                        <span className="font-mono text-[0.72rem] font-semibold text-ink">
                          {formatMoney(product.price, lang)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'inline-flex items-center rounded-lg border bg-surface2 p-0.5',
                              out ? 'border-danger/30' : low ? 'border-warn/30' : 'border-line',
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => changeStock(product, -1)}
                              disabled={stock <= 0 || isBusy}
                              className="grid size-6 place-items-center rounded-md text-muted transition hover:bg-surface3 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                              aria-label={t('common.decreaseQty')}
                              title={t('inventory.adjust')}
                            >
                              <Minus className="size-3" />
                            </button>
                            <span
                              className={cn(
                                'w-7 text-center font-mono text-[0.7rem] font-bold tabular-nums',
                                out ? 'text-danger' : low ? 'text-warn' : 'text-ink',
                              )}
                            >
                              {formatNumber(stock, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => changeStock(product, 1)}
                              disabled={isBusy}
                              className="grid size-6 place-items-center rounded-md text-muted transition hover:bg-surface3 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                              aria-label={t('common.increaseQty')}
                              title={t('inventory.adjust')}
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                          <span
                            className={cn(
                              'text-[0.575rem] font-semibold',
                              out ? 'text-danger' : low ? 'text-warn' : 'text-muted',
                            )}
                          >
                            {out ? t('inventory.out') : low ? t('inventory.low') : t('inventory.healthy')}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <AvailabilitySwitch
                            checked={Boolean(product.is_available)}
                            onChange={() => changeAvailability(product, !product.is_available)}
                            disabled={isBusy}
                            label={product.is_available ? t('inventory.available') : t('inventory.unavailable')}
                          />
                          <span className="text-[0.65rem] text-muted">
                            {product.is_available ? t('inventory.available') : t('inventory.unavailable')}
                          </span>
                        </div>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="icon-btn ms-auto size-7"
                          title={t('common.edit')}
                          aria-label={t('common.edit')}
                        >
                          <Pencil className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => {
          if (saving) return
          setDrawerOpen(false)
        }}
        title={editing ? t('inventory.drawerEditTitle') : t('inventory.drawerAddTitle')}
        subtitle={editing ? t('inventory.drawerEditSubtitle') : t('inventory.drawerAddSubtitle')}
        eyebrow={t('inventory.title')}
        width="sm:max-w-[480px]"
        label={editing ? t('inventory.editProduct') : t('inventory.addProduct')}
        footer={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              disabled={saving}
              className="btn btn-outline h-9 flex-1 text-[0.75rem]"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              form="product-form"
              disabled={saving}
              className="btn btn-primary h-9 flex-1 text-[0.75rem]"
            >
              {saving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {t('inventory.saving')}
                </>
              ) : (
                t('inventory.saveProduct')
              )}
            </button>
          </div>
        }
      >
        <Formik
          key={editing?.id || 'new-product'}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSave}
          enableReinitialize
        >
          {(formik) => (
            <form id="product-form" onSubmit={formik.handleSubmit} className="space-y-4 p-5">
              <div className="flex items-center gap-3 rounded-xl border border-line bg-surface2/50 p-3">
                <ProductImage
                  src={formik.values.image_url}
                  alt={formik.values.name_en}
                  category={formik.values.category}
                  className="size-14 shrink-0 rounded-lg border border-line"
                />
                <div className="min-w-0">
                  <p className="truncate text-[0.78rem] font-semibold text-ink">
                    {formik.values.name_en || t('inventory.preview')}
                  </p>
                  <p className="truncate text-[0.65rem] text-muted">
                    {formik.values.name_ar || '—'}
                  </p>
                  <p className="mt-0.5 font-mono text-[0.6rem] text-muted">
                    {formik.values.sku || t('inventory.skuPlaceholder')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="name_en">
                    {t('inventory.nameEn')}
                  </label>
                  <input
                    id="name_en"
                    name="name_en"
                    value={formik.values.name_en}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn('input', formik.touched.name_en && formik.errors.name_en && 'border-danger/60')}
                  />
                  {formik.touched.name_en && formik.errors.name_en && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.name_en}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="name_ar">
                    {t('inventory.nameAr')}
                  </label>
                  <input
                    id="name_ar"
                    name="name_ar"
                    dir="rtl"
                    value={formik.values.name_ar}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn('input', formik.touched.name_ar && formik.errors.name_ar && 'border-danger/60')}
                  />
                  {formik.touched.name_ar && formik.errors.name_ar && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.name_ar}</p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="sku">
                    {t('common.sku')}
                  </label>
                  <input
                    id="sku"
                    name="sku"
                    value={formik.values.sku}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder={t('inventory.skuPlaceholder')}
                    className={cn(
                      'input font-mono text-[0.75rem] uppercase',
                      formik.touched.sku && formik.errors.sku && 'border-danger/60',
                    )}
                  />
                  {formik.touched.sku && formik.errors.sku && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.sku}</p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="category">
                    {t('common.category')}
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formik.values.category}
                    onChange={formik.handleChange}
                    className="input"
                  >
                    {categories.map((entry) => (
                      <option key={entry} value={entry}>
                        {t(`category.${entry}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label" htmlFor="cost_price">
                    {t('inventory.costPrice')}
                  </label>
                  <input
                    id="cost_price"
                    name="cost_price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formik.values.cost_price}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn(
                      'input font-mono',
                      formik.touched.cost_price && formik.errors.cost_price && 'border-danger/60',
                    )}
                  />
                  {formik.touched.cost_price && formik.errors.cost_price && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.cost_price}</p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="price">
                    {t('inventory.sellingPrice')}
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formik.values.price}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn(
                      'input font-mono',
                      formik.touched.price && formik.errors.price && 'border-danger/60',
                    )}
                  />
                  {formik.touched.price && formik.errors.price && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.price}</p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="stock">
                    {t('inventory.stockQty')}
                  </label>
                  <input
                    id="stock"
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={formik.values.stock}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn(
                      'input font-mono',
                      formik.touched.stock && formik.errors.stock && 'border-danger/60',
                    )}
                  />
                  {formik.touched.stock && formik.errors.stock && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.stock}</p>
                  )}
                </div>

                <div>
                  <label className="label" htmlFor="low_stock_threshold">
                    {t('inventory.threshold')}
                  </label>
                  <input
                    id="low_stock_threshold"
                    name="low_stock_threshold"
                    type="number"
                    min="0"
                    step="1"
                    value={formik.values.low_stock_threshold}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={cn(
                      'input font-mono',
                      formik.touched.low_stock_threshold &&
                        formik.errors.low_stock_threshold &&
                        'border-danger/60',
                    )}
                  />
                  {formik.touched.low_stock_threshold && formik.errors.low_stock_threshold && (
                    <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.low_stock_threshold}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="image_url">
                    {t('inventory.imageUrl')}
                  </label>
                  <input
                    id="image_url"
                    name="image_url"
                    value={formik.values.image_url}
                    onChange={formik.handleChange}
                    placeholder="https://…"
                    className="input font-mono text-[0.7rem]"
                  />
                  <p className="mt-1 text-[0.6rem] text-muted">{t('inventory.imageUrlHint')}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-line bg-surface2/50 p-3">
                <div>
                  <p className="text-[0.75rem] font-semibold text-ink">{t('inventory.tableAvailability')}</p>
                  <p className="text-[0.6rem] text-muted">{t('inventory.isAvailable')}</p>
                </div>
                <AvailabilitySwitch
                  checked={formik.values.is_available}
                  onChange={() => formik.setFieldValue('is_available', !formik.values.is_available)}
                  label={t('inventory.isAvailable')}
                />
              </div>
            </form>
          )}
        </Formik>
      </Drawer>
    </div>
  )
}
