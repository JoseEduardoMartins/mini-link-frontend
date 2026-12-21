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

  it('tempo relativo conta dias do calendário, não blocos de 24 h', () => {
    // Datas sem "Z": hora local, como o usuário vê.
    const now = new Date('2026-12-21T09:38:00').getTime();
    expect(formatRelative(new Date('2026-12-18T10:15:00'), now)).toBe('há 3 dias');
    expect(formatRelative(new Date('2026-12-19T23:50:00'), now)).toBe('anteontem');
    expect(formatRelative(new Date('2026-12-20T08:00:00'), now)).toBe('ontem');
    expect(formatRelative(new Date('2026-12-20T20:38:00'), now)).toBe('há 13 horas');
    expect(formatRelative(new Date('2026-11-16T09:00:00'), now)).toBe('há 1 mês');
    expect(formatRelative(new Date('2025-12-01T09:00:00'), now)).toBe('há 1 ano');
  });
});
