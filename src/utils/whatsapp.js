export function getWhatsAppUrl(phone, message) {
  if (!phone || !/^[\d\s()+.-]+$/.test(phone.trim())) return null;
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;

  const internationalNumber = digits.startsWith('00')
    ? digits.slice(2)
    : digits.startsWith('0')
      ? `62${digits.slice(1)}`
      : digits.startsWith('8')
        ? `62${digits}`
        : digits;

  if (internationalNumber.length < 8 || internationalNumber.length > 15) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${internationalNumber}${text}`;
}
