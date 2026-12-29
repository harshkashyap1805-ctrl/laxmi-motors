export const DEFAULT_WHATSAPP = '+91 94316-20842';
export const DEFAULT_PHONE = '+91 6299-204326';

export function formatINR(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) {
    return null;
  }
  return `₹ ${Number(value).toLocaleString('en-IN')}`;
}

export function getDisplayPrice(product, selectedVariant = null) {
  const selling =
    selectedVariant && typeof selectedVariant.sellingPrice === 'number'
      ? selectedVariant.sellingPrice
      : typeof product?.sellingPrice === 'number'
      ? product.sellingPrice
      : null;

  const mrp =
    selectedVariant && typeof selectedVariant.mrp === 'number'
      ? selectedVariant.mrp
      : typeof product?.mrp === 'number'
      ? product.mrp
      : null;

  return {
    sellingPrice: selling,
    mrp,
    formattedSelling: selling !== null ? formatINR(selling) : 'Contact for Price',
    formattedMrp: mrp !== null ? formatINR(mrp) : null,
  };
}

export function buildWhatsAppUrl({
  whatsappNumber = DEFAULT_WHATSAPP,
  productName = '',
  packaging = '',
  priceLabel = 'Contact for Price',
  customMessage = '',
}) {
  const digits = String(whatsappNumber || DEFAULT_WHATSAPP).replace(/[^\d]/g, '');
  const text =
    customMessage ||
    (productName
      ? `Hello Laxmi Motors,\n\nI am interested in the following product:\n\nProduct: ${productName}\nPackaging: ${packaging || 'Standard / Confirm size'}\nListed Price: ${priceLabel}\n\nPlease share availability and further details.`
      : `Hello Laxmi Motors,\n\nI would like to enquire about Balmerol automotive and industrial lubricants. Please share product availability and pricing.`);

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(phone = DEFAULT_PHONE) {
  const digits = String(phone || DEFAULT_PHONE).replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

export function availabilityMeta(status) {
  switch (status) {
    case 'in_stock':
      return { label: 'In Stock', className: 'bg-[#075B3B]/10 text-[#075B3B] border-[#075B3B]/25' };
    case 'low_stock':
      return { label: 'Low Stock', className: 'bg-[#C9A45C]/15 text-[#7d5e1f] border-[#C9A45C]/40' };
    case 'out_of_stock':
      return { label: 'Out of Stock', className: 'bg-[#C8282B]/10 text-[#C8282B] border-[#C8282B]/25' };
    case 'on_order':
      return { label: 'Available on Order', className: 'bg-[#062A20]/10 text-[#062A20] border-[#062A20]/20' };
    default:
      return { label: 'Confirm Availability', className: 'bg-neutral-100 text-neutral-700 border-neutral-200' };
  }
}
