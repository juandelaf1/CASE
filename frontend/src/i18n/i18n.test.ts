import { describe, it, expect } from 'vitest';
import { es } from './es';
import { en } from './en';

function keys(obj: any, prefix=''): string[] {
  return Object.entries(obj).flatMap(([k,v]) => typeof v === 'object' && v ? keys(v, prefix+k+'.') : [prefix+k]);
}

describe('i18n dictionaries', () => {
  it('es and en have same keys', () => {
    expect(keys(en).sort()).toEqual(keys(es).sort());
  });
  it('has core nav keys', () => {
    expect(es.nav.overview).toBeTruthy();
    expect(en.nav.overview).toBeTruthy();
  });
});
