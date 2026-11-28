import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  /** Mensagem principal — vem de quem chama, para não inventar texto novo. */
  title: string;
  description?: string | null;
}

/**
 * Estado vazio do acervo — painel tracejado com ícone, no lugar de um
 * parágrafo cinza solto. Usado quando não há programas cadastrados, quando
 * um programa ainda não tem livros publicados e quando uma busca ou filtro
 * não encontra resultados.
 */
export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-bib-xl border border-dashed border-bib-border-strong bg-white/60 px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-bib-teal/10 text-bib-teal"
      >
        <Icon size={20} />
      </span>
      <p className="text-bib-body font-medium text-bib-text-light-secondary max-w-sm">{title}</p>
      {description && (
        <p className="text-bib-caption text-bib-text-light-muted max-w-sm">{description}</p>
      )}
    </div>
  );
}
