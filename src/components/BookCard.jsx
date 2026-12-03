import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatRupiah } from '../data/products';
import { getProductTypeLabel } from '../utils/productLabels';

export default function BookCard({ product, onLookInside }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.id);

  return (
    <article className="relative bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-md h-full transition-all duration-state-change hover:shadow-md hover:border-lemon">
      <Link
        to={`/produk/${product.slug}`}
        aria-label={`Lihat detail ${product.title}`}
        className="absolute inset-0 z-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary focus-visible:outline-offset-2"
      />
      <div className="relative z-10 flex flex-col gap-gutter-sm pointer-events-none">
        {/*  */}
        <div className="relative bg-light-surface-container-low rounded-md overflow-hidden aspect-[4/3] group pointer-events-auto">
          <Link
            to={`/produk/${product.slug}`}
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 z-0"
          />
          <img
            referrerPolicy="no-referrer"
            src={product.img}
            alt={product.title}
            className="pointer-events-none w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />

          {/*  */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
            aria-label="Simpan ke Wishlist"
            className={`wishlist-btn pointer-events-auto absolute z-10 top-2 right-2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest/95 border transition-colors duration-state-change ${
              wishlisted
                ? 'border-sunshine text-sunshine'
                : 'border-light-outline-variant text-light-on-surface hover:border-sunshine hover:text-sunshine'
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}
            >
              favorite
            </span>
          </button>

          {/*  */}
          {onLookInside && (
            <button
              type="button"
              onClick={() => onLookInside(product)}
              className="pointer-events-auto absolute z-10 bottom-2 left-2 right-2 hidden group-hover:flex items-center justify-center gap-1 min-h-[34px] rounded-full bg-light-surface-container-lowest/95 backdrop-blur-sm border border-light-outline-variant text-light-on-surface font-label text-label-sm shadow-sm transition-opacity"
            >
              <span className="material-symbols-outlined text-[16px]">menu_book</span>
              Intip Isi Buku
            </button>
          )}
        </div>

        {/*  */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <span className="font-label text-label-sm bg-light-primary-container text-light-on-primary-container px-gutter-sm py-gutter-xs rounded-full">
            {getProductTypeLabel(product)}
          </span>
          <span className="font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-gutter-xs rounded-full">
            {product.ageLabel}
          </span>
          <span className="font-label text-label-sm bg-light-tertiary-container text-light-on-tertiary-container px-gutter-sm py-gutter-xs rounded-full">
            {product.formatLabel}
          </span>
          {product.badge && (
            <span className="font-label text-label-sm bg-sunshine-container text-on-sunshine-container px-gutter-sm py-gutter-xs rounded-full">
              {product.badge}
            </span>
          )}
        </div>

        {/*  */}
        <header>
          <h3 className="font-title text-title-md text-light-on-surface line-clamp-1">{product.shortTitle || product.title}</h3>
          <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2 mt-1">{product.tagline || product.desc}</p>
        </header>

        {/*  */}
        <div className="flex items-center gap-gutter-xs">
          <div className="flex items-center text-sunshine">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
            ))}
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {product.rating} ({product.reviewCount})
          </span>
        </div>
      </div>

      {/*  */}
      <footer className="relative z-10 flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant pointer-events-none">
        <div>
          <span className="font-title text-title-md text-light-primary tabular-nums font-semibold">
            {formatRupiah(product.price)}
          </span>
          {product.originalPrice && (
            <span className="block font-body text-[12px] text-light-on-surface-variant line-through tabular-nums">
              {formatRupiah(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, 1)}
          className="pointer-events-auto inline-flex items-center justify-center min-h-[40px] px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors duration-state-change ease-state-change font-label text-label-lg"
        >
          <span>Tambah</span>
        </button>
      </footer>
    </article>
  );
}
