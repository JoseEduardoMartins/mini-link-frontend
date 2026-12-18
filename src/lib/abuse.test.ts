import { extractCode } from './abuse';

describe('extractCode', () => {
  it('aceita código puro', () => expect(extractCode(' aZ3k9Qx ')).toBe('aZ3k9Qx'));
  it('aceita link curto com e sem protocolo', () => {
    expect(extractCode('https://mini-link.app/black-friday')).toBe('black-friday');
    expect(extractCode('mini-link.app/aZ3k9Qx')).toBe('aZ3k9Qx');
    expect(extractCode('http://localhost:3003/cardapio/')).toBe('cardapio');
  });
  it('vazio continua vazio', () => expect(extractCode('  ')).toBe(''));
});
