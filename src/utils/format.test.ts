import { countryFlag, countryName, formatMoney, formatRelative, prettyUrl } from './format';

describe('format', () => {
  it('prettyUrl tira protocolo e barra final', () => {
    expect(prettyUrl('https://mini-link.app/abc/')).toBe('mini-link.app/abc');
    expect(prettyUrl('http://x.com')).toBe('x.com');
  });

  it('dinheiro em reais', () => {
    expect(formatMoney(2900).replace(/\s/g, ' ')).toBe('R$ 29,00');
  });

  it('país e bandeira', () => {
    expect(countryName('BR')).toBe('Brasil');
    expect(countryName(null)).toBe('Não identificado');
    expect(countryFlag('BR')).toBe('🇧🇷');
    expect(countryFlag(null)).toBe('🌐');
  });

  it('tempo relativo', () => {
    const now = Date.parse('2026-12-17T12:00:00Z');
    expect(formatRelative(null, now)).toBe('nunca');
    expect(formatRelative('2026-12-17T11:59:30Z', now)).toBe('agora há pouco');
    expect(formatRelative('2026-12-15T12:00:00Z', now)).toBe('anteontem');
  });
});
