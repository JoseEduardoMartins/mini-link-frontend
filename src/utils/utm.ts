/**
 * Parâmetros UTM editados direto no link de destino. Só mexe nos utm_*: o resto
 * da URL (outros parâmetros, a codificação deles e o #fragmento) fica como está.
 */
export const UTM_FIELDS = [
  { key: 'utm_source', label: 'Origem', placeholder: 'instagram' },
  { key: 'utm_medium', label: 'Mídia', placeholder: 'stories' },
  { key: 'utm_campaign', label: 'Campanha', placeholder: 'promo-verao' },
  { key: 'utm_term', label: 'Termo', placeholder: 'tenis-corrida' },
  { key: 'utm_content', label: 'Conteúdo', placeholder: 'banner-topo' },
] as const;

export type UtmKey = (typeof UTM_FIELDS)[number]['key'];
export type UtmValues = Record<UtmKey, string>;

const KEYS = UTM_FIELDS.map((f) => f.key) as UtmKey[];
const isUtmKey = (k: string): k is UtmKey => (KEYS as string[]).includes(k);

function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function split(url: string) {
  const hashAt = url.indexOf('#');
  const hash = hashAt < 0 ? '' : url.slice(hashAt);
  const rest = hashAt < 0 ? url : url.slice(0, hashAt);
  const queryAt = rest.indexOf('?');
  return {
    base: queryAt < 0 ? rest : rest.slice(0, queryAt),
    parts: queryAt < 0 ? [] : rest.slice(queryAt + 1).split('&').filter(Boolean),
    hash,
  };
}

const nameOf = (part: string) => decode(part.split('=')[0]);

export function readUtm(url: string): UtmValues {
  const values = Object.fromEntries(KEYS.map((k) => [k, ''])) as UtmValues;
  for (const part of split(url).parts) {
    const name = nameOf(part);
    if (isUtmKey(name) && !values[name]) values[name] = decode(part.slice(name.length + 1));
  }
  return values;
}

export const hasUtm = (url: string) => Object.values(readUtm(url)).some(Boolean);

/** Troca (ou tira, com valor vazio) um parâmetro UTM, no lugar onde ele já estava. */
export function withUtm(url: string, key: UtmKey, value: string): string {
  const { base, parts, hash } = split(url);
  const encoded = `${key}=${encodeURIComponent(value)}`;
  let placed = value === '';
  const next: string[] = [];
  for (const part of parts) {
    if (nameOf(part) !== key) next.push(part);
    else if (!placed) {
      next.push(encoded);
      placed = true;
    }
  }
  if (!placed) next.push(encoded);
  return `${base}${next.length ? `?${next.join('&')}` : ''}${hash}`;
}
