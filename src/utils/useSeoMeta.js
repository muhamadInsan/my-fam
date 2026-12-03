import { useEffect } from 'react';

const DEFAULT_TITLE = 'My Fam — Buku Edukasi Anak Usia 1–12 Tahun';
const DEFAULT_DESCRIPTION = 'My Fam menyediakan buku edukasi anak usia 1–12 tahun yang dikurasi untuk menumbuhkan cinta membaca sejak dini.';

function getMetaElement(attribute, key) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  const created = !element;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  return { element, created, previous: element.getAttribute('content') };
}

export function useSeoMeta({ title, description, image, type = 'website', structuredData }) {
  const structuredDataJson = structuredData ? JSON.stringify(structuredData) : '';

  useEffect(() => {
    const previousTitle = document.title;
    document.title = title || DEFAULT_TITLE;

    const metadata = [
      ['name', 'description', description || DEFAULT_DESCRIPTION],
      ['property', 'og:title', title || DEFAULT_TITLE],
      ['property', 'og:description', description || DEFAULT_DESCRIPTION],
      ['property', 'og:type', type],
      ['property', 'og:url', window.location.href],
      ['property', 'og:locale', 'id_ID'],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', title || DEFAULT_TITLE],
      ['name', 'twitter:description', description || DEFAULT_DESCRIPTION],
    ];
    if (image) {
      const absoluteImage = new URL(image, window.location.origin).href;
      metadata.push(['property', 'og:image', absoluteImage]);
      metadata.push(['name', 'twitter:image', absoluteImage]);
    }

    const previousMetadata = metadata.map(([attribute, key, value]) => {
      const item = getMetaElement(attribute, key);
      item.element.setAttribute('content', value);
      return item;
    });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    const createdCanonical = !canonical;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    const previousCanonical = canonical.href;
    canonical.href = `${window.location.origin}${window.location.pathname}`;

    let schema = document.getElementById('page-structured-data');
    const createdSchema = !schema;
    if (structuredDataJson) {
      if (!schema) {
        schema = document.createElement('script');
        schema.id = 'page-structured-data';
        schema.type = 'application/ld+json';
        document.head.appendChild(schema);
      }
      schema.textContent = structuredDataJson;
    } else if (schema) {
      schema.remove();
      schema = null;
    }

    return () => {
      document.title = previousTitle || DEFAULT_TITLE;
      previousMetadata.forEach(({ element, created, previous }) => {
        if (created) element.remove();
        else if (previous === null) element.removeAttribute('content');
        else element.setAttribute('content', previous);
      });
      if (createdCanonical) canonical.remove();
      else canonical.href = previousCanonical;
      if (createdSchema) schema?.remove();
      else if (schema) schema.remove();
    };
  }, [title, description, image, type, structuredDataJson]);
}
