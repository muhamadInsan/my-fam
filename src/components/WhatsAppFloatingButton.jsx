import React, { useEffect, useState } from 'react';
import { fetchSiteSettingsAPI } from '../api/client';

function getWhatsAppUrl(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;

  const internationalNumber = digits.startsWith('00')
    ? digits.slice(2)
    : digits.startsWith('0')
      ? `62${digits.slice(1)}`
      : digits.startsWith('8')
        ? `62${digits}`
        : digits;

  return `https://wa.me/${internationalNumber}`;
}

export default function WhatsAppFloatingButton() {
  const [phone, setPhone] = useState('');

  useEffect(() => {
    let active = true;
    fetchSiteSettingsAPI()
      .then(settings => {
        if (active) setPhone(settings?.whatsapp_cs || '');
      })
      .catch(error => {
        console.error('Gagal memuat nomor WhatsApp customer service:', error);
      });

    return () => { active = false; };
  }, []);

  const href = getWhatsAppUrl(phone);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Hubungi customer service lewat WhatsApp ${phone}`}
      title={`Hubungi kami lewat WhatsApp: ${phone}`}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#1ebe5d] focus:outline-none focus:ring-4 focus:ring-[#25D366]/30"
    >
      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">call</span>
    </a>
  );
}
