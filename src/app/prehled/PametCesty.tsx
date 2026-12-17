'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { dnesVPraze } from '@/lib/prehled';
import { KLIC_CESTY, cestaKNavratu } from '@/lib/pamet-prehledu';

/** Po novém otevření aplikace vrátí poptávky, doporučitele, firmy nebo klienty. */
export function PametCesty() {
  const pathname = usePathname();
  const router = useRouter();
  const hotovo = useRef(false);

  useEffect(() => {
    let search = '';
    let hash = '';
    try {
      search = window.location.search;
      hash = window.location.hash;
    } catch {
      /* adresa */
    }
    const tady = `${pathname}${search}${hash}`;
    const den = dnesVPraze(new Date());

    function uloz() {
      if (pathname !== '/prehled' && !cestaKNavratu(tady)) return;
      try {
        localStorage.setItem(KLIC_CESTY, JSON.stringify({ den, cesta: tady }));
      } catch {
        /* prohlížeč paměť nemá */
      }
    }

    if (!hotovo.current) {
      hotovo.current = true;
      const vychozi = pathname === '/prehled' && !search && !hash;
      if (vychozi) {
        try {
          const raw = localStorage.getItem(KLIC_CESTY);
          const ulozena = raw ? (JSON.parse(raw) as { den?: string; cesta?: string }) : null;
          const kam =
            ulozena?.den === den && typeof ulozena.cesta === 'string' ? cestaKNavratu(ulozena.cesta) : null;
          if (kam) {
            router.replace(kam);
            return;
          }
        } catch {
          /* paměť */
        }
      }
    }
    uloz();
  }, [pathname, router]);

  return null;
}
