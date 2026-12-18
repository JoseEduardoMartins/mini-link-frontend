import type { ReactNode } from 'react';

interface Feature {
  title: string;
  text: string;
  example: ReactNode;
}

const FEATURES: Feature[] = [
  {
    title: 'Endereço com a sua cara',
    text: 'Troque o código aleatório por uma palavra que as pessoas lembram e digitam.',
    example: (
      <>
        mini-link.app/<span className="short-highlight">black-friday</span>
      </>
    ),
  },
  {
    title: 'QR Code pronto para imprimir',
    text: 'Baixe em PNG ou SVG, nas cores da sua marca. Mudou o destino? O QR impresso continua valendo.',
    example: 'cardapio.png e cardapio.svg',
  },
  {
    title: 'Cada clique contado',
    text: 'Cliques por dia, país, dispositivo, navegador e de onde a pessoa veio. Robôs ficam de fora.',
    example: '1.284 cliques, 62% no celular',
  },
  {
    title: 'Data para acabar',
    text: 'Defina quando o link expira. Depois disso, quem clicar vê um aviso em vez da página.',
    example: 'expira em 31/12 às 23h59',
  },
  {
    title: 'API para integrar',
    text: 'Crie links a partir do seu sistema, CRM ou automação com uma chave de API.',
    example: 'POST /api/v1/links',
  },
];

/** Recursos como linhas: o que é, para que serve e um exemplo real ao lado. */
export function FeatureList() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20" aria-labelledby="recursos">
      <h2 id="recursos" className="font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        Mais do que um link curto
      </h2>
      <dl className="mt-10 border-t">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className="grid gap-2 border-b py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] md:items-baseline md:gap-8"
          >
            <dt className="font-display text-xl font-semibold tracking-[-0.02em]">{feature.title}</dt>
            <dd className="text-muted-foreground">{feature.text}</dd>
            <dd className="font-mono text-sm md:text-right">{feature.example}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
