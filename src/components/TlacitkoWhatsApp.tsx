'use client';

import { type ReactNode } from 'react';
import { odkazWhatsAppPrehled } from '@/lib/whatsapp-zprava';

/**
 * Zelené tlačítko. Jen otevře WhatsApp se zprávou, samo nic neodešle.
 * Na telefonu jde odkaz přímo do aplikace. Nové okno a webová adresa
 * zprávu nechají viset na načítání.
 */
export function TlacitkoWhatsApp({
  wa,
  zprava,
  userAgent,
  onPredOtevrenim,
  trida = '',
  children,
}: {
  wa: string;
  zprava: string;
  userAgent: string;
  onPredOtevrenim?: () => void | Promise<void>;
  trida?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={`${trida} ph-wa--zeleny`.trim()}
      href={odkazWhatsAppPrehled(wa, zprava, userAgent)}
      onClick={() => {
        if (onPredOtevrenim) void Promise.resolve(onPredOtevrenim());
      }}
    >
      {children}
    </a>
  );
}
