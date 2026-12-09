import { test, expect, type Page } from '@playwright/test';

const product = { id: 'p1', code: 'A', name: 'TUBO PVC 42 mm', description: 'Descripción completa', brand: 'Bosch', category: 'Insumos', visible: true, images: [], custom_fields: [{ key: 'medida', label: 'Medida', placeholder: 'Ej: 42 mm' }] };
async function setup(page: Page, admin = false, fixture = product) {
  if (admin) await page.addInitScript(() => localStorage.setItem('sb-fixture-auth-token', JSON.stringify({ access_token: 'fixture', refresh_token: 'fixture', expires_at: 4102444800, expires_in: 3600, token_type: 'bearer', user: { id: 'admin', aud: 'authenticated', role: 'authenticated' } })));
  await page.route('https://fixture.supabase.co/**', route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/auth/v1/user')) return route.fulfill({ json: { id: 'admin', aud: 'authenticated', role: 'authenticated' } });
    if (url.pathname.endsWith('/admin_users')) return route.fulfill({ json: { user_id: 'admin', role: 'admin' } });
    if (url.pathname.endsWith('/products')) return route.fulfill({ json: url.searchParams.get('code')?.startsWith('eq.') ? fixture : [fixture].slice(Number(url.searchParams.get('offset') || 0)) });
    return route.fulfill({ json: [] });
  });
}

test('cotización permite borrar cantidad, corregirla y conservar campos al recargar', async ({ page }) => {
  await setup(page);
  await page.goto('./productos');
  await page.getByLabel('Medida', { exact: true }).fill('42 mm');
  await page.getByRole('button', { name: '+ Agregar a cotización', exact: true }).click();
  await page.getByRole('button', { name: 'Ver mi cotización · 1 producto' }).click();
  const input = page.getByRole('spinbutton', { name: 'Cantidad de Tubo PVC 42 mm en cotización', exact: true });
  await input.fill(''); await expect(input).toHaveValue(''); await input.fill('3'); await input.blur();
  await expect(page.getByRole('link', { name: 'Enviar cotización por WhatsApp' })).toHaveAttribute('href', /Cantidad%3A%203/);
  await expect(page.getByRole('link', { name: 'Enviar cotización por WhatsApp' })).toHaveAttribute('href', /Medida%3A%2042%20mm/);
  await page.reload();
  await page.getByRole('button', { name: 'Ver mi cotización · 1 producto' }).click();
  await expect(input).toHaveValue('3');
});

test('el mismo producto conserva varias medidas con cantidades independientes', async ({ page }) => {
  await setup(page);
  await page.goto('./producto/A');
  const measure = page.getByLabel('Medida', { exact: true });
  const quantity = page.getByLabel('Cantidad del producto');
  const cart = page.getByRole('dialog', { name: 'Mi cotización' });

  await measure.fill('3 mm');
  await quantity.fill('2');
  await page.getByRole('button', { name: 'Agregar a cotización', exact: true }).click();
  await expect(cart).toContainText('Medida: 3 mm');
  await page.keyboard.press('Escape');

  await measure.fill('5 mm');
  await quantity.fill('4');
  await page.getByRole('button', { name: 'Agregar a cotización', exact: true }).click();
  await expect(cart.getByRole('listitem')).toHaveCount(2);
  await expect(cart).toContainText('Medida: 5 mm');
  await page.reload();
  await page.getByRole('button', { name: 'Ver mi cotización · 2 productos' }).click();
  const three = cart.getByRole('listitem').filter({ hasText: 'Medida: 3 mm' });
  const five = cart.getByRole('listitem').filter({ hasText: 'Medida: 5 mm' });
  await expect(three.getByRole('spinbutton')).toHaveValue('2');
  await expect(five.getByRole('spinbutton')).toHaveValue('4');
  await five.getByRole('spinbutton').fill('6');
  await five.getByRole('spinbutton').blur();
  const send = cart.getByRole('link', { name: 'Enviar cotización por WhatsApp' });
  await expect(send).toHaveAttribute('href', /Cantidad%3A%202%2C%20Medida%3A%203%20mm/);
  await expect(send).toHaveAttribute('href', /Cantidad%3A%206%2C%20Medida%3A%205%20mm/);
  await three.getByRole('button', { name: 'Quitar Tubo PVC 42 mm' }).click();
  await expect(cart.getByRole('listitem')).toHaveCount(1);
  await expect(five.getByRole('spinbutton')).toHaveValue('6');

  await page.keyboard.press('Escape');
  await page.goto('./productos');
  await measure.fill('8 mm');
  await page.getByRole('button', { name: '+ Agregar a cotización', exact: true }).click();
  await measure.fill('5 mm');
  await page.getByRole('button', { name: 'Actualizar esta variante', exact: true }).click();
  await page.getByRole('button', { name: 'Ver mi cotización · 2 productos' }).click();
  await expect(five.getByRole('spinbutton')).toHaveValue('1');
  await expect(cart).toContainText('Medida: 8 mm');
});

test('ficha individual enlazada conserva nombre técnico y permite cotizar', async ({ page }) => {
  await setup(page);
  await page.goto('./productos');
  await page.getByRole('link', { name: 'Ver Tubo PVC 42 mm', exact: true }).click();
  await expect(page).toHaveURL(/\/producto\/A$/);
  await expect(page.getByRole('heading', { name: 'Tubo PVC 42 mm', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('Tubo PVC 42 mm | OXI-GAS');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Tubo PVC 42 mm | OXI-GAS');
  await expect(page.locator('#product-schema')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://oxigas.com.ar/producto/A');
  await page.getByLabel('Medida', { exact: true }).fill('42 mm');
  await page.getByLabel('Cantidad del producto').fill('2');
  await page.getByRole('button', { name: 'Agregar a cotización', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('spinbutton')).toHaveValue('2');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: '← Volver a la tienda', exact: true }).click();
  await expect(page.locator('#product-schema')).toHaveCount(0);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
});

test('fotos grandes se reducen y no se agrandan fotos pequeñas', async ({ page }) => {
  await setup(page); await page.goto('./');
  const result = await page.evaluate(async () => {
    const { optimizeImage } = await import('/OxigasWeb/src/lib/image-upload.ts');
    const canvas = document.createElement('canvas'); canvas.width = 3200; canvas.height = 2400;
    const ctx = canvas.getContext('2d')!; ctx.fillStyle = '#1562a0'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png'));
    const original = new File([blob], 'foto.png', { type: 'image/png' });
    const optimized = await optimizeImage(original), bitmap = await createImageBitmap(optimized);
    const output = { width: bitmap.width, height: bitmap.height, size: optimized.size, original: original.size, type: optimized.type }; bitmap.close(); return output;
  });
  expect(result.width).toBe(1600); expect(result.height).toBe(1200); expect(result.type).toBe('image/webp'); expect(result.size).toBeLessThan(result.original);
});

test('Ofertas permite elegir un producto y completar sus datos', async ({ page }) => {
  await setup(page, true);
  await page.goto('./admin/dashboard');
  await page.getByRole('button', { name: 'Ofertas', exact: true }).click();
  await page.getByRole('button', { name: 'Nueva oferta', exact: true }).click();
  await page.getByLabel('Elegir producto del catálogo (opcional)').fill('PVC');
  await page.getByRole('button', { name: 'A · TUBO PVC 42 mm', exact: true }).click();
  await expect(page.getByLabel('Nombre de la oferta')).toHaveValue('TUBO PVC 42 mm');
  await expect(page.getByRole('dialog').getByPlaceholder('Ej: BOSCH001')).toHaveValue('A');
  await expect(page.getByRole('dialog').getByText('seguirá en su categoría de la tienda', { exact: false })).toBeVisible();
});

test('respaldo descarga datos e imágenes y aborta si no puede descargarlas', async ({ page }) => {
  await setup(page, true);
  let broken = false;
  await page.route('**/storage/v1/object/list/product-images', route => {
    const body = route.request().postDataJSON();
    return route.fulfill({ json: body.offset ? [] : [{ id: 'image', name: 'foto.webp' }] });
  });
  await page.route('**/storage/v1/object/product-images/foto.webp', route => broken ? route.fulfill({ status: 403, json: { message: 'Fallo' } }) : route.fulfill({ contentType: 'image/webp', body: Buffer.from('imagen-de-prueba') }));
  await page.goto('./admin/dashboard');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar respaldo ZIP', exact: true }).click();
  const download = await downloadPromise;
  await download.saveAs('test-results/respaldo-verificacion.zip');
  await expect(page.getByRole('status').filter({ hasText: 'Descarga preparada: 1 productos y 1 imágenes.' })).toBeVisible();
  broken = true;
  await page.getByRole('button', { name: 'Descargar respaldo ZIP', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'No se generó una copia incompleta' })).toBeVisible();
});

test('la cotización de torno pide medidas y las incluye en ambos enlaces de WhatsApp', async ({ page }) => {
  await setup(page, false, {
    ...product, code: 'HYG011', name: 'BIT CILÍNDRICO',
    custom_fields: [
      { key: 'diametro', label: 'Diámetro (mm)', placeholder: 'Ej. 2,50' },
      { key: 'largo', label: 'Largo (mm)', placeholder: 'Ej. 100' },
      { key: 'variante', label: 'Variante', placeholder: 'Ej. 18%' },
    ],
  });
  await page.goto('./productos');
  await page.getByRole('link', { name: 'Indicar medidas y cotizar' }).click();
  await page.getByRole('button', { name: 'Agregar a cotización', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Completá todos los campos');
  await page.getByLabel('Diámetro (mm)').fill('2,50');
  await page.getByLabel('Largo (mm)').fill('100');
  await page.getByLabel('Variante').fill('18%');
  const direct = page.getByRole('link', { name: 'Consultar este producto por WhatsApp' });
  await expect(direct).toHaveAttribute('href', /2%2C50/);
  await page.getByRole('button', { name: 'Agregar a cotización', exact: true }).click();
  const cart = page.getByRole('dialog', { name: 'Mi cotización' });
  await expect(cart).toContainText('Largo (mm): 100');
  await expect(cart.getByRole('link', { name: 'Enviar cotización por WhatsApp' })).toHaveAttribute('href', /Variante%3A%2018%25/);
});
