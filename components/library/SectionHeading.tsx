import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  /** Linha de apoio opcional, logo abaixo do título. */
  description?: string | null;
  /** Conteúdo alinhado à direita (ex.: contagem, link "ver todos"). */
  action?: ReactNode;
}

/**
 * Cabeçalho de seção do acervo. Um fio vertical na cor da marca ancora o
 * título à esquerda e dá ritmo visual entre as prateleiras, no lugar de um
 * `h2` solto. A tipografia e as cores saem dos tokens `bib-*`.
 */
export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="mt-1 w-[3px] h-5 rounded-full bg-gradient-to-b from-bib-teal to-bib-blue shrink-0"
        />
        <div className="min-w-0">
          <h2
            className="text-bib-h2 font-bold text-bib-text-light-primary"
            style={{ fontFamily: 'var(--font-bib-display)' }}
          >
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-bib-caption text-bib-text-light-muted">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
