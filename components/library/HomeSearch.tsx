'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Search, X } from 'lucide-react';
import { searchLibraryBooks, type BookSearchResult } from '@/app/biblioteca/search-action';

/**
 * Ponto de entrada de busca na própria home. O campo do cabeçalho é pequeno
 * e some no mobile atrás de um ícone; aqui a busca fica à vista no primeiro
 * bloco da página, que é onde o educador chega. Usa exatamente a mesma
 * server action (`searchLibraryBooks`) e, portanto, o mesmo RLS — não é uma
 * segunda fonte de dados, só uma segunda porta para a mesma.
 */
export function HomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BookSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timeout = setTimeout(async () => {
      const found = await searchLibraryBooks(trimmed);
      setResults(found);
      setSearching(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setResults(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setResults(null);
    }
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const open = query.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative w-full max-w-md">
      <Search
        size={16}
        aria-hidden="true"
        className="absolute left-4 top-1/2 -translate-y-1/2 text-bib-text-light-muted"
      />
      <input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Buscar livros por título ou autor…"
        aria-label="Buscar livros por título ou autor"
        className="w-full rounded-full border border-bib-border-light bg-white/80 py-3 pl-11 pr-10 text-sm text-bib-text-light-primary shadow-bib-sm backdrop-blur placeholder:text-bib-text-light-muted transition-all duration-300 ease-bib-out hover:border-bib-border-strong focus:border-bib-teal/50 focus:bg-white focus:shadow-bib-md focus:outline-none focus:ring-4 focus:ring-bib-teal/12"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label="Limpar busca"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-bib-text-light-muted transition-colors hover:bg-bib-gray-bg hover:text-bib-text-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-teal/50"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto overflow-hidden rounded-bib-lg border border-bib-border-light bg-white shadow-bib-glass">
          {searching && (
            <p className="px-4 py-6 text-center text-sm text-bib-text-light-muted">Buscando…</p>
          )}
          {!searching && results && results.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-bib-text-light-muted">
              Nenhum livro encontrado para &ldquo;{query}&rdquo;.
            </p>
          )}
          {!searching && results && results.length > 0 && (
            <ul role="listbox" aria-label="Resultados da busca">
              {results.map(book => (
                <li key={book.id}>
                  <button
                    type="button"
                    onClick={() => router.push(`/biblioteca/livro/${book.id}`)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-bib-gray-bg"
                  >
                    <span className="h-11 w-9 shrink-0 overflow-hidden rounded-bib-sm border border-bib-border-light bg-bib-gray-bg">
                      {book.cover_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={book.cover_image_url}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-bib-text-light-muted">
                          <BookOpen size={14} aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-bib-text-light-primary">
                        {book.title}
                      </span>
                      {book.author && (
                        <span className="block truncate text-xs text-bib-text-light-muted">
                          {book.author}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
