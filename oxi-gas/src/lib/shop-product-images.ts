type CatalogPhotos = { code: string; images?: unknown };

const ingcoPhotoReplacements = new Map([
  ['9295/HKSDS0828', { legacyFile: '1780926171179-6eslywbuukt.png', file: 'hksds0828.webp' }],
  ['HKSDS2728', { legacyFile: '1780926577706-mbteylm3kbn.png', file: 'hksds2728.webp' }],
  ['9280-HSDPH3150', { legacyFile: '651a5a6c-50c3-470b-ad65-5bdef2e21d29.webp', file: 'hsdph3150.webp' }],
]);

export function storefrontImages(product: CatalogPhotos, base: string): string[] {
  const images = Array.isArray(product.images)
    ? product.images.filter((image): image is string => typeof image === 'string')
    : [];
  const replacement = ingcoPhotoReplacements.get(product.code);
  // Only replace the old photo. Future uploads from the admin panel take precedence.
  return replacement
    ? images.map(image => image.endsWith(`/${replacement.legacyFile}`) ? `${base}images/ingco/${replacement.file}` : image)
    : images;
}

export function storefrontPreviewImage(images: readonly string[], origin: string): string {
  for (const image of images) {
    if (!/^https?:\/\//i.test(image) && !image.startsWith('/')) continue;
    try { return new URL(image, origin).href; } catch { /* Skip malformed URLs from older catalog rows. */ }
  }
  return new URL('/og-image.jpg', origin).href;
}
