import { describe, expect, it } from 'vitest';
import { hasUtm, readUtm, withUtm } from './utm';

describe('utm', () => {
  it('lê os parâmetros, decodificando', () => {
    const utm = readUtm('https://loja.com/p?utm_source=ig&utm_campaign=Promo%C3%A7%C3%A3o+de+Natal#topo');
    expect(utm.utm_source).toBe('ig');
    expect(utm.utm_campaign).toBe('Promoção de Natal');
    expect(utm.utm_medium).toBe('');
  });

  it('acrescenta no fim e mantém o fragmento', () => {
    expect(withUtm('https://loja.com/p#topo', 'utm_source', 'ig')).toBe('https://loja.com/p?utm_source=ig#topo');
    expect(withUtm('https://loja.com/p?cor=azul', 'utm_medium', 'e-mail')).toBe(
      'https://loja.com/p?cor=azul&utm_medium=e-mail',
    );
  });

  it('troca no mesmo lugar e não mexe nos outros parâmetros', () => {
    const url = 'https://x.com/?refId=fQz%2Fj3%3D%3D&utm_source=ig&a=1';
    expect(withUtm(url, 'utm_source', 'face book')).toBe('https://x.com/?refId=fQz%2Fj3%3D%3D&utm_source=face%20book&a=1');
  });

  it('valor vazio tira o parâmetro (e o "?" se sobrar nada)', () => {
    expect(withUtm('https://x.com/?utm_source=ig&a=1', 'utm_source', '')).toBe('https://x.com/?a=1');
    expect(withUtm('https://x.com/?utm_source=ig', 'utm_source', '')).toBe('https://x.com/');
  });

  it('mantém o espaço enquanto a pessoa digita', () => {
    const url = withUtm('https://x.com/', 'utm_campaign', 'natal ');
    expect(readUtm(url).utm_campaign).toBe('natal ');
  });

  it('hasUtm', () => {
    expect(hasUtm('https://x.com/?utm_term=a')).toBe(true);
    expect(hasUtm('https://x.com/?x_utm_term=a')).toBe(false);
  });
});
