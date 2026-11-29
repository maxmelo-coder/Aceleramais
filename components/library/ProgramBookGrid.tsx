'use client';

import { useMemo, useState } from 'react';
import { BookOpen, Search, SearchX, X } from 'lucide-react';
import { BookCard } from '@/components/library/BookCard';
import { EmptyState } from '@/components/library/EmptyState';

interface ProgramBook {
  id: string;
  title: string;
  author: string | null;
  cover_image_url: string | null;
}

interface ProgramBookGridProps {
  books: ProgramBook[];
  accentColor: string;
}

/**
 * Grade de livros de um programa, com filtro local por título/autor. O
 * filtro é só client-side sobre os livros já carregados (mesma consulta com
 * RLS de sempre) — não substitui nem contorna a busca global do cabeçalho.
 *
 * O ritmo de colunas é o mesmo da home (2 / 3 / 4 / 5), para que o card de
 * livro tenha sempre o mesmo tamanho aparente em qualquer página do acervo.
 */
export function ProgramBookGrid({ books, accentColor }: ProgramBookGridProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      b => b.title.toLowerCase().includes(q) || (b.author ?? '').toLowerCase().includes(q),
    );
  }, [books, query]);

  if (books.length === 0) {
    return <EmptyState icon={BookOpen} title="Nenhum livro publicado neste programa ainda." />;
  }

  return (
    <div>
      {books.length > 6 && (
        <div className="relative mt-7 max-w-sm">
          <Search
            size={15}
            aria-hidden="true"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-bib-text-light-muted"
          />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filtrar por título ou autor…"
            aria-label="Filtrar livros deste programa por título ou autor"
            className="w-full rounded-full border border-bib-border-light bg-white/80 py-2.5 pl-11 pr-10 text-sm text-bib-text-light-primary shadow-bib-sm backdrop-blur placeholder:text-bib-text-light-muted transition-all duration-300 ease-bib-out hover:border-bib-border-strong focus:bg-white focus:shadow-bib-md focus:outline-none focus:ring-4"
            style={{
              // O anel de foco segue a cor do programa, amarrando o filtro à
              // prateleira em que ele age.
              ['--tw-ring-color' as string]: `color-mix(in oklab, ${accentColor} 22%, transparent)`,
              borderColor: query ? `color-mix(in oklab, ${accentColor} 40%, transparent)` : undefined,
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar filtro"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-bib-text-light-muted transition-colors hover:bg-bib-gray-bg hover:text-bib-text-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-teal/50"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState icon={SearchX} title={`Nenhum livro encontrado para “${query}”.`} />
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map(book => (
            <BookCard
              key={book.id}
              id={book.id}
              title={book.title}
              author={book.author}
              coverUrl={book.cover_image_url}
              accentColor={accentColor}
            />
          ))}
        </div>
      )}
    </div>
  );
}
