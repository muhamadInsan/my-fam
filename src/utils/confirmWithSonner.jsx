import React from 'react';
import { toast } from 'sonner';

export function confirmWithSonner({
  title,
  description,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  destructive = false,
}) {
  return new Promise(resolve => {
    let settled = false;
    const finish = (confirmed, toastId) => {
      if (settled) return;
      settled = true;
      resolve(confirmed);
      toast.dismiss(toastId);
    };

    toast.custom(toastId => (
      <div className="w-[min(420px,calc(100vw-32px))] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-light-on-surface shadow-xl">
        <p className="font-title text-title-sm font-semibold">{title}</p>
        {description && <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">{description}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => finish(false, toastId)}
            className="min-h-9 rounded-full border border-light-outline-variant px-4 font-label text-label-sm hover:bg-light-surface-container-low"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => finish(true, toastId)}
            className={`min-h-9 rounded-full px-4 font-label text-label-sm ${
              destructive
                ? 'bg-light-error text-light-on-error hover:opacity-90'
                : 'bg-light-primary text-light-on-primary hover:opacity-90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      onDismiss: () => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      },
    });
  });
}
