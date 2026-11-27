import React, { useState, useEffect } from 'react';
import { fetchSiteSettingsAPI } from '../api/client';

export default function AnnouncementBar() {
  const [text, setText] = useState('Gratis ongkir seluruh Jawa & subsidi ongkir luar pulau untuk pembelian Paket Bundling · Pembayaran QRIS, E-Wallet, & VA Bank');

  useEffect(() => {
    let isMounted = true;
    fetchSiteSettingsAPI().then(data => {
      if (isMounted && data?.announcement_text) {
        setText(data.announcement_text);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  return (
    <aside aria-label="Pengumuman promo" className="bg-light-secondary text-light-on-secondary py-gutter-xs px-gutter-md text-center">
      <p className="font-body text-label-sm">
        {text}
      </p>
    </aside>
  );
}
