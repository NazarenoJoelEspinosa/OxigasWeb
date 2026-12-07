import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { productUrl } from '@/lib/shop-links';

export function ShareProduct({ code, name }: { code: string; name: string }) {
  const [message, setMessage] = useState('');
  const [showLink, setShowLink] = useState(false);
  const url = productUrl(code);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage('Enlace copiado. Ya podés enviarlo.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShowLink(true);
      setMessage('Seleccioná y copiá este enlace para compartirlo.');
    }
  };

  return (
    <div>
      <button type="button" onClick={() => void share()} className="inline-flex min-h-11 items-center gap-2 text-sm text-primary font-semibold">
        <Share2 aria-hidden="true" size={16} />Compartir producto
      </button>
      <p role="status" className="text-xs text-muted-foreground">{message}</p>
      {showLink && <input aria-label="Enlace del producto" readOnly value={url} onFocus={event => event.currentTarget.select()} className="w-full border rounded p-2 text-sm" />}
    </div>
  );
}
