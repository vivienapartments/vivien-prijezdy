import v6Pravidla from '@/data/v6-pravidla.json';
import type { StayRule } from './texts';
import type { AptId, LText } from './types';

const texty = v6Pravidla as {
  v6_kde_se_kouri: LText;
  v6_kola: LText;
  v6_klid_vecer: LText;
};

/** U V6 vymění tři texty pravidel. Nadpisy a ostatní pravidla zůstanou. */
export function pravidloProApt(rule: StayRule, apt: AptId): StayRule {
  if (apt !== 'V6') return rule;
  if (rule.vic && rule.title.cs === 'Kouření') {
    return { ...rule, vic: { ...rule.vic, text: texty.v6_kde_se_kouri } };
  }
  if (rule.title.cs === 'Kola') return { ...rule, text: texty.v6_kola };
  if (rule.title.cs === 'Klid večer') return { ...rule, text: texty.v6_klid_vecer };
  return rule;
}
