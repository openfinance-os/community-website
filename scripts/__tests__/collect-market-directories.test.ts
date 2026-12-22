import { describe, expect, it } from 'vitest';
import {
  assertPlausible,
  plainText,
  transformAustralia,
  transformBrazil,
} from '../collect-market-directories';

const server = (name: string, ...families: string[]) => ({
  CustomerFriendlyName: name,
  ApiResources: families.map((ApiFamilyType) => ({ ApiFamilyType })),
});

describe('market directories', () => {
  it('groups Brazilian API families and counts organisations, not servers', () => {
    const result = transformBrazil([
      {
        OrganisationName: 'Banco B',
        AuthorisationServers: [
          server('Banco B Empresas', 'accounts', 'loans'),
          server('B', 'accounts', 'payments-pix'),
        ],
      },
      { OrganisationName: 'Banco A' },
    ]);
    expect(result.entries).toEqual([
      { name: 'Banco A', brands: [], publishes: [] },
      {
        name: 'Banco B',
        brands: ['B', 'Banco B Empresas'],
        publishes: ['Account data', 'Loans and credit', 'Payments'],
      },
    ]);
    expect(result.servers).toBe(2);
    expect(result.families.accounts).toBe(1);
  });

  it('names Australian industries and keeps ones it does not know', () => {
    expect(
      transformAustralia([
        { brandName: 'Z', industries: ['non-bank-lending'] },
        { brandName: 'A', industries: ['banking', 'telco'] },
      ])
    ).toEqual([
      { name: 'A', publishes: ['Account data', 'telco'] },
      { name: 'Z', publishes: ['Non-bank lending'] },
    ]);
  });

  it('keeps names as plain text', () => {
    expect(plainText(' Itaú\n<b>Unibanco</b>\u202e ')).toBe('Itaú b Unibanco /b');
    expect(plainText('x'.repeat(500))).toHaveLength(160);
    expect(plainText(undefined)).toBe('');
  });

  it('refuses an empty or sharply shorter read', () => {
    expect(() => assertPlausible('X', 100, 0)).toThrow();
    expect(() => assertPlausible('X', 100, 50)).toThrow();
    expect(() => assertPlausible('X', undefined, 5)).not.toThrow();
    expect(() => assertPlausible('X', 100, 95)).not.toThrow();
  });
});
