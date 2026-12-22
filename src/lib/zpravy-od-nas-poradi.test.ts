import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Guide } from '@/components/Guide';
import { kodyProHosta } from './kody-pruvodce';
import type { GuideSecrets } from './secrets';
import type { ZpravaOdNasData } from './zpravy-od-nas';

const secrets: GuideSecrets = {
  WIFI_HESLO_V1: 'DOPLNIT',
  WIFI_HESLO_V2: 'DOPLNIT',
  WIFI_HESLO_V3: 'DOPLNIT',
  WIFI_HESLO_V4: 'DOPLNIT',
  WIFI_HESLO_V5: 'DOPLNIT',
  WIFI_HESLO_V6: 'DOPLNIT',
  WIFI_HESLO_ZAHRADA: 'DOPLNIT',
  BRANA_TELEFON: '+420604692573',
};

function zprava(id: ZpravaOdNasData['id'], titulek: string, nova: boolean): ZpravaOdNasData {
  return {
    id,
    nova,
    nadpis: titulek,
    text: titulek,
    sbalenyTitulek: titulek,
  };
}

function html(zpravy: ZpravaOdNasData[]): string {
  return renderToStaticMarkup(
    createElement(Guide, {
      apt: 'V2',
      lang: 'cs',
      secrets,
      stay: { noci: 2, osob: 2 },
      kody: kodyProHosta(true, 'V2', '4821', 'cs'),
      initialPrijezd: 'pesky',
      zpravyOdNas: zpravy,
    }),
  );
}

describe('přečtené zprávy od nás', () => {
  it('jsou až pod kroky průvodce', () => {
    const stranka = html([
      zprava('cas', 'Zpráva k času příjezdu', false),
      zprava('shrnuti', 'Shrnutí po vyplnění', false),
      zprava('odjezd', 'Zpráva k času odjezdu', false),
    ]);
    const kroky = stranka.indexOf('Kroky průvodce');
    const cas = stranka.indexOf('Zpráva k času příjezdu');
    const shrnuti = stranka.indexOf('Shrnutí po vyplnění');
    const odjezd = stranka.indexOf('Zpráva k času odjezdu');
    expect(kroky).toBeGreaterThan(-1);
    expect(cas).toBeGreaterThan(kroky);
    expect(shrnuti).toBeGreaterThan(cas);
    expect(odjezd).toBeGreaterThan(shrnuti);
  });

  it('tipy a doporučení apartmánů mají Rozbalit', () => {
    const stranka = html([]);
    const cast = (id: string) => stranka.split(`id="${id}"`)[1]?.split('id="pv-')[0] || '';
    expect(cast('pv-tipy-na-webu')).toContain('Rozbalit');
    expect(cast('pv-tipy-na-webu')).toContain('Sbalit');
    expect(cast('pv-ps-apartmany')).toContain('Rozbalit');
    expect(cast('pv-ps-apartmany')).toContain('Sbalit');
  });

  it('nepřečtená zpráva ještě není dole ve sbaleném boxu', () => {
    const stranka = html([zprava('cas', 'Zpráva k času příjezdu', true)]);
    expect(stranka).not.toContain('pv-zprava-box');
    expect(stranka).not.toContain('pv-zpravy-dole');
  });
});
