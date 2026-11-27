import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../data/products';

export default function LookInsideModal({ isOpen, onClose, product }) {
  if (!isOpen || !product) return null;
  const { addToCart } = useCart();

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-secondary/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-2xl w-full p-gutter-lg flex flex-col gap-gutter-md shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/*  */}
        <div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
          <div>
            <span className="font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-gutter-xs rounded-full">
              {product.ageLabel} · {product.formatLabel}
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface mt-1">{product.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup intip buku"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/*  */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-center">
          <div className="rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant aspect-[4/3]">
            <img
              referrerPolicy="no-referrer"
              src={product.img}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-primary font-semibold">
              ✨ Ringkasan Halaman Pilihan:
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              {product.desc}
            </p>
            <div className="bg-light-surface-container-low p-gutter-sm rounded-md border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface font-semibold block mb-1">
                Kelebihan Buku Ini:
              </span>
              <ul className="text-xs text-light-on-surface-variant space-y-1 list-disc list-inside">
                {product.benefits?.slice(0, 3).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/*  */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Harga Resmi:</span>
            <span className="font-title text-title-lg text-light-primary font-bold">
              {formatRupiah(product.price)}
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm w-full sm:w-auto">
            <Link
              to={`/produk/${product.slug}`}
              onClick={onClose}
              className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md"
            >
              Lihat Detail Penuh
            </Link>
            <button
              type="button"
              onClick={() => {
                addToCart(product, 1);
                onClose();
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-md gap-1"
            >
              <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
              Tambah ke Keranjang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
