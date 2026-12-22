import { describe, expect, it } from 'vitest';
import {
  jeDenPripominkyUklidu,
  klicPripominkyUklidu,
  maPripominkuUklidu,
  UKLID_PRIPOMINKA_TEXT,
} from './uklid-pripominka';

describe('uklid pripominka', () => {
  it('vyskočí v pondělí a ve čtvrtek', () => {
    expect(jeDenPripominkyUklidu('2026-12-21')).toBe(true);
    expect(jeDenPripominkyUklidu('2026-12-24')).toBe(true);
    expect(jeDenPripominkyUklidu('2026-12-22')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-23')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-25')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-26')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-27')).toBe(false);
  });

  it('text je ten vybraný a klíč drží den i byt', () => {
    expect(UKLID_PRIPOMINKA_TEXT).toBe('Použijte čističku vzduchu. Doplňte mýdlo a šampon.');
    expect(klicPripominkyUklidu('2026-12-24', '120260001')).toBe('uklid-pripominka:2026-12-24:120260001');
  });

  it('když v pondělí nebo ve čtvrtek host ještě bydlí, připomínka jde na konec pobytu', () => {
    expect(maPripominkuUklidu('2026-12-22', '2026-12-20', '2026-12-22')).toBe(true);
    expect(maPripominkuUklidu('2026-12-23', '2026-12-21', '2026-12-23')).toBe(true);
    expect(maPripominkuUklidu('2026-12-25', '2026-12-23', '2026-12-25')).toBe(true);
    expect(maPripominkuUklidu('2026-12-26', '2026-12-24', '2026-12-26')).toBe(true);
    expect(maPripominkuUklidu('2026-12-27', '2026-12-24', '2026-12-27')).toBe(true);
    expect(maPripominkuUklidu('2026-12-20', '2026-12-19', '2026-12-20')).toBe(false);
    expect(maPripominkuUklidu('2026-12-26', '2026-12-25', '2026-12-26')).toBe(false);
    expect(maPripominkuUklidu('2026-12-21', '2026-12-19', '2026-12-21')).toBe(true);
  });
});
