import { Link } from 'wouter';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/lib/models';
import { normalizeQuantity, formatProductName } from '@/lib/format';
import { requiresQuoteMeasurements } from '@/lib/product-quote';
import { ProductOffer } from './ProductOffer';

export function ProductCard({
  product,
  index,
  returnToShop,
  cart,
}: {
  product: Product;
  index: number;
  returnToShop: string;
  cart: ReturnType<typeof useCart>;
}) {
  const name = formatProductName(product.name);
  const needsMeasurements = requiresQuoteMeasurements(product);
  const [qty, setQty] = useState('1');
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const hasCustomFields = product.custom_fields.length > 0;
  const cartItem = { code: product.code, fields: { ...customValues, cantidad: normalizeQuantity(qty) } };
  const isInCart = cart.has(cartItem);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
      className="group bg-[hsl(var(--surface-1))] rounded-2xl border border-[hsl(var(--surface-3))] hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 overflow-visible flex flex-col h-full"
    >
      <Link
        href={`/producto/${encodeURIComponent(product.code)}`}
        state={{ returnToShop }}
        aria-label={needsMeasurements ? `Indicar medidas y cotizar: ${name}` : `Ver ${name}`}
        className="group/product flex flex-1 flex-col rounded-t-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <div className="relative aspect-square overflow-hidden rounded-t-2xl bg-[hsl(var(--surface-2))]">
          {product.images[0] ? (
            <img src={product.images[0]} alt={name} loading="lazy" className="absolute inset-0 w-full h-full object-contain p-3" />
          ) : (
            <Package aria-hidden="true" className="absolute inset-0 m-auto h-9 w-9 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          {product.category && (
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary">{product.category}</p>
          )}
          <h2 className="text-sm font-semibold leading-snug break-words group-hover/product:underline">{name}</h2>
          {product.brand && <p className="text-xs text-[hsl(var(--text-soft))]">{product.brand}</p>}
          {!product.shop_offer && product.price != null && (
            <p className="text-sm font-bold text-primary">
              ${product.price.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </p>
          )}
          <p className="text-xs text-muted-foreground break-all font-mono">{product.code}</p>
          <span className="mt-auto pt-2 text-xs font-semibold text-primary">
            {needsMeasurements ? 'Indicar medidas y cotizar' : 'Ver ficha'}
          </span>
        </div>
      </Link>
      <ProductOffer offer={product.shop_offer} />
      {!needsMeasurements && <div className="px-3 pb-3 flex flex-col gap-2">
        {(hasCustomFields || !isInCart) && (
          <>
            {product.custom_fields && product.custom_fields.length > 0 && product.custom_fields.map(f => (
              <input
                key={f.key}
                type="text"
                aria-label={f.label}
                placeholder={f.placeholder || f.label}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomValues(prev => ({ ...prev, [f.key]: val }));
                }}
                className="w-full h-9 px-3 rounded-lg border border-primary/40 bg-[hsl(var(--surface-0))] text-sm text-[hsl(var(--text-main))] placeholder:text-[hsl(var(--text-soft))]/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            ))}
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              onBlur={() => setQty(normalizeQuantity(qty))}
              aria-label={`Cantidad de ${formatProductName(product.name)}`}
              placeholder="Cantidad"
              className="w-full h-9 px-3 rounded-lg border border-[hsl(var(--surface-3))] bg-[hsl(var(--surface-0))] text-sm text-[hsl(var(--text-main))] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </>
        )}
        <button
          type="button"
          onClick={() => hasCustomFields ? cart.save(cartItem) : cart.toggle(cartItem)}
          className={`w-full min-h-11 px-2 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
            isInCart
              ? 'bg-primary text-white border-primary'
              : 'bg-transparent text-[hsl(var(--text-main))] border-[hsl(var(--surface-3))] hover:border-primary hover:text-primary'
          }`}
        >
          {isInCart ? (hasCustomFields ? 'Actualizar esta variante' : '✓ En cotización') : '+ Agregar a cotización'}
        </button>
      </div>}
    </motion.div>
  );
}

