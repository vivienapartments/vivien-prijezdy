import { describe, expect, it } from 'vitest';
import { plochaJazykStitek } from './plocha-texty';
import { klicPlochy } from './plocha';
import { LANG_LABELS, LANG_NAZVY_VLASTNI } from './types';

describe('plocha', () => {
  it('klíč drží číslo rezervace', () => {
    expect(klicPlochy('42')).toBe('vivien-pv-plocha:42');
    expect(klicPlochy(null)).toBe('vivien-pv-plocha:x');
  });

  it('jazyk návodu je v jazyce hosta a nabídka má vlastní názvy', () => {
    expect(plochaJazykStitek.de).toBe('Sprache der Anleitung');
    expect(plochaJazykStitek.hu).toBe('Az útmutató nyelve');
    expect(plochaJazykStitek.cs).toBe('Jazyk návodu');
    expect(LANG_NAZVY_VLASTNI.de).toBe('Deutsch');
    expect(LANG_NAZVY_VLASTNI.hu).toBe('Magyar');
    expect(LANG_LABELS.de).toBe('Němčina');
  });
});
