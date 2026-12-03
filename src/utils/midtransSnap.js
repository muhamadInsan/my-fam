export function loadMidtransSnap(clientKey, isProduction) {
  if (window.snap) return Promise.resolve(window.snap);
  const existingScript = document.querySelector('script[data-midtrans-snap]');
  if (existingScript) {
    if (existingScript.dataset.clientKey !== clientKey) {
      return Promise.reject(new Error('Konfigurasi Midtrans pada halaman tidak sesuai.'));
    }
    if (existingScript.dataset.loadStatus === 'error') existingScript.remove();
    else if (existingScript.dataset.loadStatus === 'loaded') {
      return window.snap
        ? Promise.resolve(window.snap)
        : Promise.reject(new Error('Midtrans Snap gagal diinisialisasi.'));
    } else if (existingScript.dataset.loadStatus === 'loading') {
      return new Promise((resolve, reject) => {
        existingScript.addEventListener('load', () => resolve(window.snap), { once: true });
        existingScript.addEventListener('error', () => reject(new Error('Gagal memuat pembayaran Midtrans.')), { once: true });
      });
    } else {
      existingScript.remove();
    }
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.dataset.midtransSnap = 'true';
    script.dataset.clientKey = clientKey;
    script.dataset.loadStatus = 'loading';
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.onload = () => {
      script.dataset.loadStatus = 'loaded';
      if (window.snap) resolve(window.snap);
      else reject(new Error('Midtrans Snap gagal diinisialisasi.'));
    };
    script.onerror = () => {
      script.dataset.loadStatus = 'error';
      reject(new Error('Gagal memuat pembayaran Midtrans.'));
    };
    document.head.appendChild(script);
  });
}
