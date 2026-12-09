import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useHistoryState, usePathname } from 'wouter/use-browser-location';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { ProductOffer } from '@/components/features/ProductOffer';
import { ShareProduct } from '@/components/features/ShareProduct';
import { productCodeFromPath, productUrl } from '@/lib/shop-links';
import { storefrontPreviewImage } from '@/lib/shop-product-images';
import { useCart } from '@/context/CartContext';
import { cartItemKey } from '@/lib/cart-storage';
import { loadProductByCode } from '@/lib/catalog';
import type { Product } from '@/lib/models';
import { formatPrecio, formatProductName, normalizeQuantity } from '@/lib/format';
import { hasIncompleteQuoteMeasurements, quoteFieldLines, requiresQuoteMeasurements } from '@/lib/product-quote';
import { whatsappUrl } from '@/config/constants';

export default function Producto() {
  const code = productCodeFromPath(usePathname());
  const [location, navigate] = useLocation();
  const historyState = useHistoryState();
  const savedReturn = historyState?.returnToShop;
  const editingKey = typeof historyState?.quoteItemKey === 'string' ? historyState.quoteItemKey : undefined;
  const fromShop = typeof savedReturn === 'string' && (savedReturn === '/productos' || savedReturn.startsWith('/productos?'));
  const returnToShop = fromShop ? savedReturn : '/productos';
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState('1');
  const [fields, setFields] = useState<Record<string, string>>({});
  const cart = useCart();
  const savedFields = product && cart.items.find(item => item.code === code && (
    editingKey ? cartItemKey(item) === editingKey : product.custom_fields.length === 0
  ))?.fields;
  const needsMeasurements = product ? requiresQuoteMeasurements(product) : false;
  const missingMeasurements = product ? hasIncompleteQuoteMeasurements(product, fields) : false;
  const quoteFields = { ...fields, cantidad: normalizeQuantity(quantity) };
  const cartItem = { code, fields: quoteFields };
  const quoteUrl = product ? whatsappUrl([
    `Hola OXI-GAS, quiero consultar por [${product.code}] ${formatProductName(product.name)}.`,
    ...(product.brand ? [`Marca: ${product.brand}`] : []),
    `Cantidad: ${quoteFields.cantidad}`,
    ...quoteFieldLines(product, fields),
    productUrl(product.code),
  ].join('\n')) : '';
  const [showMeasurementError, setShowMeasurementError] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const controller = new AbortController(); setStatus('loading'); setProduct(null); setPhoto(0); setQuantity('1'); setFields({}); setShowMeasurementError(false);
    loadProductByCode(code, controller.signal).then(row => { if (!controller.signal.aborted) { setProduct(row); setStatus(row ? 'ready' : 'missing'); } })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [code, attempt]);
  useEffect(() => {
    if (!savedFields) return;
    setFields(savedFields);
    setQuantity(normalizeQuantity(savedFields.cantidad));
  }, [savedFields]);
  useEffect(() => {
    document.title = product ? `${formatProductName(product.name)} | OXI-GAS` : 'Producto | OXI-GAS';
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description && product) description.content = product.description || `Consultá por ${formatProductName(product.name)} en OXI-GAS, Ciudadela.`;
    if (product) {
      const image = storefrontPreviewImage(product.images, 'https://oxigas.com.ar');
      const url = `https://oxigas.com.ar/producto/${encodeURIComponent(product.code)}`;
      for (const [key, value] of Object.entries({ 'og:title': document.title, 'og:description': description?.content ?? '', 'og:url': url, 'og:image': image, 'og:type': 'product' })) {
        const meta = document.querySelector<HTMLMetaElement>(`meta[property="${key}"]`); if (meta) meta.content = value;
      }
      let schema = document.getElementById('product-schema');
      if (!schema) { schema = document.createElement('script'); schema.id = 'product-schema'; schema.setAttribute('type', 'application/ld+json'); document.head.appendChild(schema); }
      schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: formatProductName(product.name), sku: product.code, description: description?.content, image, ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}) });
    }
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (robots && status === 'missing') robots.content = 'noindex, follow';
  }, [product, status]);
  return <main className="min-h-screen bg-background"><Header shopHref={returnToShop} /><div className="max-w-6xl mx-auto px-4 pt-28 pb-16">
    <Link href={returnToShop} onClick={event => {
      if (!fromShop) return;
      event.preventDefault();
      window.history.back();
    }} className="text-primary underline">← Volver a la tienda</Link>
    {status === 'loading' && <p role="status" className="py-12">Cargando producto...</p>}
    {status === 'missing' && <h1 className="text-2xl font-bold py-12">Este producto no está disponible</h1>}
    {status === 'error' && <div role="alert" className="py-12">No pudimos cargar el producto. <button onClick={() => setAttempt(n => n + 1)} className="underline">Reintentar</button></div>}
    {product && status === 'ready' && <div className="grid md:grid-cols-2 gap-8 mt-8">
      <div><div className="aspect-square bg-muted rounded-2xl flex items-center justify-center">{product.images[photo] ? <img src={product.images[photo]} alt={`${formatProductName(product.name)} — foto ${photo + 1}`} className="w-full h-full object-contain p-4" /> : <p>Sin foto disponible</p>}</div>
        {product.images.length > 1 && <div className="flex flex-wrap gap-2 mt-3">{product.images.map((image, i) => <button key={i} aria-label={`Ver foto ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)} className="rounded border border-border p-1"><img src={image} alt="" className="h-16 w-16 object-contain" /></button>)}</div>}
      </div>
      <div className="space-y-4"><p className="text-primary">{product.category}</p><h1 className="text-3xl font-bold">{formatProductName(product.name)}</h1><p>{product.brand}</p><p className="text-sm text-muted-foreground">Código: {product.code}</p><p className="whitespace-pre-line">{product.description}</p>
        {product.price != null && !product.shop_offer && <p className="text-xl font-bold text-primary">{formatPrecio(product.price)}</p>}
        <ProductOffer offer={product.shop_offer} />
        <ShareProduct key={product.code} code={product.code} name={formatProductName(product.name)} />
        <form className="space-y-4" onSubmit={event => {
          event.preventDefault();
          if (missingMeasurements) {
            setShowMeasurementError(true);
            return;
          }
          cart.save(cartItem, editingKey);
          if (editingKey) navigate(location, { replace: true, state: { returnToShop: savedReturn } });
          cart.setOpen(true);
        }}>
          {needsMeasurements && <p className="text-sm text-muted-foreground">Completá las medidas para cotizar la variante correcta.</p>}
          {product.custom_fields.map(field => (
            <label key={field.key} className="block text-sm">
              {field.label}
              <input
                className="mt-1 block w-full rounded-lg border border-border bg-background p-2"
                value={fields[field.key] ?? ''}
                placeholder={field.placeholder}
                aria-required={needsMeasurements || undefined}
                aria-invalid={showMeasurementError && !fields[field.key]?.trim() ? true : undefined}
                onChange={event => setFields(current => ({ ...current, [field.key]: event.target.value }))}
              />
            </label>
          ))}
          {showMeasurementError && missingMeasurements && <p role="alert" className="text-sm text-destructive">Completá todos los campos de la variante antes de continuar.</p>}
          <label className="block">Cantidad<input type="number" min="1" step="1" aria-label="Cantidad del producto" value={quantity} onChange={e => setQuantity(e.target.value)} onBlur={event => setQuantity(normalizeQuantity(event.currentTarget.value))} className="ml-3 w-24 border border-border rounded-lg p-2 bg-background" /></label>
          <button type="submit" className="block rounded-lg bg-primary text-white px-5 py-3">{(editingKey || cart.has(cartItem)) ? 'Actualizar mi cotización' : 'Agregar a cotización'}</button>
          {missingMeasurements ? (
            <button type="button" className="text-sm text-primary underline" onClick={() => setShowMeasurementError(true)}>Consultar este producto por WhatsApp</button>
          ) : (
            <a href={quoteUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-primary underline">Consultar este producto por WhatsApp</a>
          )}
        </form>
      </div>
    </div>}
  </div><Footer shopHref={returnToShop} /><WhatsAppButton /></main>;
}
