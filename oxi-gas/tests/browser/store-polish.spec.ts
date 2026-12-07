import { test, expect } from '@playwright/test';

const products = [
  { id:'a',code:'06013960H1',name:'AMOLAD/ANG BOSCH 900W',brand:'Bosch',images:['/images/maquinas/bosch-1.png'],visible:true },
  { id:'b',code:'B',name:'JUEGO DESTORNILLADORES 6P',brand:'IGNCO',visible:true },
  { id:'c',code:'C',name:'PINZA 10"',brand:'Ingco',visible:true },
  { id:'d',code:'D',name:'BUZO ALGODON',brand:'BUZOALGFRIZ',visible:true },
];
test.beforeEach(async ({page}) => {
  await page.route('https://fixture.supabase.co/**',route => {
    const u=new URL(route.request().url());
    return route.fulfill({json:u.pathname.endsWith('/products') ? products.slice(Number(u.searchParams.get('offset')||0)) : []});
  });
  await page.route(/https:\/\/(maps\.google\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//,route=>route.abort());
});

test('portada da acceso al catálogo y máquinas enlazan a sus fichas',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#inicio').getByRole('link',{name:'Ver productos',exact:true})).toHaveAttribute('href','/OxigasWeb/productos');
  await expect(page.locator('#maquinas').getByRole('link').filter({hasText:'Ver producto'})).toHaveAttribute('href','/OxigasWeb/producto/06013960H1');
  const gasLink = page.locator('#inicio').getByRole('link', { name: 'Gases y garrafas', exact: true });
  await expect(gasLink).toHaveAttribute('href', '#gases');
  await gasLink.click();
  await expect(page).toHaveURL(/#gases$/);
  await expect(page.locator('#gases').getByRole('heading', { name: 'Gases y garrafas', exact: true })).toBeInViewport();
});

test('marcas se unifican y un código interno no se ofrece como filtro',async({page})=>{
  await page.goto('./productos?marca=Ignco');
  await expect(page.getByRole('status').filter({hasText:'2 productos'})).toBeVisible();
  await page.getByRole('button',{name:/^Filtros/}).click();
  await expect(page.getByRole('checkbox',{name:'Ingco 2',exact:true})).toBeChecked();
  await expect(page.getByRole('checkbox',{name:/Buzoalgfriz/})).toHaveCount(0);
});

for(const width of [320,390]) test(`celular ${width}: tarjetas legibles y cotización sin globo superpuesto`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('./productos');
  await expect(page.getByRole('link',{name:'¿Necesitás ayuda? Consultar por WhatsApp',exact:true})).toBeHidden();
  await page.getByRole('button',{name:'+ Agregar a cotización',exact:true}).first().click();
  await page.locator('header').getByRole('button',{name:'Mi cotización',exact:true}).filter({visible:true}).click();
  await expect(page.getByRole('dialog',{name:'Mi cotización',exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`test-results/tienda-mejorada-${width}.png`,fullPage:false});
});

test('volver de la ficha conserva búsqueda, dos marcas, categoría, orden y página', async ({page}) => {
  const results = Array.from({length: 14}, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    return { id: number, code: `T/${number}`, name: `Tubo ${number}`,
      brand: index % 2 ? 'Ingco' : 'Bosch', category: 'Insumos', visible: true };
  });
  await page.route('https://fixture.supabase.co/**', route => {
    const url = new URL(route.request().url());
    if (!url.pathname.endsWith('/products')) return route.fulfill({json: []});
    const code = url.searchParams.get('code');
    return route.fulfill({json: code?.startsWith('eq.') ? results.find(product => product.code === code.slice(3)) ?? null : results.slice(Number(url.searchParams.get('offset') || 0))});
  });
  await page.goto('./productos?marca=Bosch&categoria=Insumos');
  await page.getByRole('searchbox').fill('Tub');
  await page.getByRole('button', {name: /^Filtros/}).click();
  await page.getByRole('checkbox', {name: /Ingco/}).check();
  await page.getByRole('button', {name: 'Ver 14 productos'}).click();
  await page.getByRole('combobox', {name: 'Ordenar productos'}).selectOption('name-asc');
  await page.getByRole('button', {name: 'Página 2', exact: true}).click();
  const row = page.getByRole('link', {name: 'Ver Tubo 13', exact: true});
  await expect(row).toHaveCount(1);
  await row.getByRole('heading').click();
  await expect(page).toHaveURL(/producto\/T%2F13$/);
  await expect(page.getByRole('heading', {name: 'Tubo 13', exact: true})).toBeVisible();
  await page.reload();
  await page.getByRole('link', {name: /Volver a la tienda/}).click();
  await expect(page.getByRole('searchbox')).toHaveValue('Tub');
  await expect(page.getByRole('button', {name: 'Quitar marca Bosch'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Quitar marca Ingco'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Quitar filtro de categoría'})).toHaveText('Insumos');
  await expect(page.getByRole('combobox', {name: 'Ordenar productos'})).toHaveValue('name-asc');
  await expect(page.getByRole('button', {name: 'Página 2', exact: true})).toHaveAttribute('aria-current', 'page');
  await expect(row).toBeVisible();
  const originalUrl = await page.url();
  const headerShop = () => page.locator('header').getByRole('link', { name: 'Tienda', exact: true }).filter({ visible: true });
  await row.click();
  await headerShop().click();
  await expect(page).toHaveURL(originalUrl);

  await page.setViewportSize({ width: 390, height: 844 });
  await row.click();
  await headerShop().click();
  await expect(page).toHaveURL(originalUrl);

  await row.click();
  await page.locator('footer').getByRole('link', { name: 'Tienda', exact: true }).click();
  await expect(page).toHaveURL(originalUrl);
  await expect(row).toBeVisible();
});

test('la foto mejorada de INGCO carga en la tarjeta y la ficha del código con barra', async ({page}) => {
  const product = {
    id: 'ingco-8', code: '9295/HKSDS0828', name: 'Juego Ingco 8 piezas', brand: 'Ingco', visible: true,
    images: ['https://example.com/product-images/1780926171179-6eslywbuukt.png'],
  };
  await page.route('https://fixture.supabase.co/**', route => {
    const url = new URL(route.request().url());
    const code = url.searchParams.get('code');
    return route.fulfill({json: !url.pathname.endsWith('/products') ? [] : code?.startsWith('eq.') ? product : [product].slice(Number(url.searchParams.get('offset') || 0))});
  });
  await page.goto('./productos?marca=Ingco');
  const card = page.getByRole('link', { name: 'Ver Juego Ingco 8 Piezas', exact: true });
  await expect(card.getByRole('img')).toHaveAttribute('src', '/OxigasWeb/images/ingco/hksds0828.webp');
  await card.getByRole('img').click();
  await expect(page).toHaveURL(/producto\/9295%2FHKSDS0828$/);
  const image = page.getByRole('img', {name: 'Juego Ingco 8 Piezas — foto 1'});
  await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBe(1200);
});
