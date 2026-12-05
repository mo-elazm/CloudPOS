import { useState } from 'react'
import { Headphones, Laptop, Mouse, Package, Watch } from 'lucide-react'
import { cn } from '../../lib/format'

const CATEGORY_ICONS = {
  Audio: Headphones,
  Wearables: Watch,
  Computing: Laptop,
  Accessories: Mouse,
  General: Package,
}

export function ProductImage({ src, alt = '', category = 'General', className, iconClassName }) {
  const [failed, setFailed] = useState(false)
  const Icon = CATEGORY_ICONS[category] || Package
  const showImage = src && !failed

  return (
    <div className={cn('relative overflow-hidden bg-surface2', className)}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="bg-dots flex h-full w-full items-center justify-center bg-surface2">
          <span className="grid size-14 place-items-center rounded-2xl border border-line bg-surface/70 text-muted backdrop-blur">
            <Icon className={cn('size-6', iconClassName)} strokeWidth={1.6} />
          </span>
        </div>
      )}
    </div>
  )
}
