export function getProductTypeLabel(product) {
  if (product.product_type_label || product.productTypeLabel) {
    return product.product_type_label || product.productTypeLabel;
  }

  const format = product.format;
  if (format === 'bundling') return 'Paket Bundling';
  if (format === 'wipe') return 'Buku Aktivitas';
  if (format === 'komik' || format === 'ensiklopedia') return 'Buku Pengetahuan';
  return 'Buku Cerita';
}
