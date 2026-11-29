import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { BookCard } from '@/components/library/BookCard';
import { EmptyState } from '@/components/library/EmptyState';
import { HomeSearch } from '@/components/library/HomeSearch';
import { Reveal } from '@/components/library/Reveal';
import { SectionHeading } from '@/components/library/SectionHeading';
import { formatRelativeTime } from '@/lib/library/format';
import { resolveAccountName } from '@/lib/library/identity';
import { BookOpen, ArrowRight, Library } from 'lucide-react';

/** Mesmo ritmo de colunas em toda prateleira do acervo (home e programa). */
const BOOK_GRID = 'grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5';

export default async function LibraryHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase.from('library_profiles').select('role, municipality_name').eq('id', user.id).single()
    : { data: null };

  const { data: programs } = await supabase
    .from('library_programs')
    .select('id, name, slug, description, accent_color')
    .order('sort_order', { ascending: true });

  const { data: books } = await supabase
    .from('library_books')
    .select('id, program_id, title, author, cover_image_url, published_at')
    .eq('status', 'published');

  const { data: accessLogs } = user
    ? await supabase
        .from('library_book_access_logs')
        .select('book_id, opened_at')
        .eq('municipality_id', user.id)
        .order('opened_at', { ascending: false })
        .limit(30)
    : { data: null };

  const programsById = new Map((programs ?? []).map(p => [p.id, p]));
  const booksById = new Map((books ?? []).map(b => [b.id, b]));

  const countsByProgram = new Map<string, number>();
  for (const book of books ?? []) {
    countsByProgram.set(book.program_id, (countsByProgram.get(book.program_id) ?? 0) + 1);
  }

  // "Continuar leitura" — só livros que este município de fato abriu, e que
  // ainda estão publicados. Sem progresso de página (não é rastreado), só a
  // indicação de quando foi aberto pela última vez.
  const seenBooks = new Set<string>();
  const continueReading: { book: NonNullable<typeof books>[number]; lastOpened: string }[] = [];
  for (const log of accessLogs ?? []) {
    if (seenBooks.has(log.book_id)) continue;
    const book = booksById.get(log.book_id);
    if (!book) continue;
    seenBooks.add(log.book_id);
    continueReading.push({ book, lastOpened: log.opened_at });
    if (continueReading.length >= 5) break;
  }

  // "Novidades" — livros publicados mais recentemente, entre os disponíveis.
  const newest = (books ?? [])
    .filter(b => b.published_at)
    .sort((a, b) => new Date(b.published_at!).getTime() - new Date(a.published_at!).getTime())
    .slice(0, 5);

  const greetingName = resolveAccountName(user, profile);
  const totalBooks = (books ?? []).length;
  const totalPrograms = (programs ?? []).length;

  return (
    <div className="space-y-14">
      {/* Boas-vindas — painel editorial em vidro: compacto como antes, mas
          com um véu de cor da marca atrás do texto, números promovidos a
          pastilhas e a busca à vista, em vez de só no cabeçalho. */}
      <Reveal as="header">
        <div className="relative overflow-hidden rounded-bib-2xl border border-bib-border-light bg-white/70 px-6 py-8 shadow-bib-sm backdrop-blur-sm sm:px-9 sm:py-10">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-bib-teal/12 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-bib-orange/10 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-bib-teal/40 to-transparent"
          />

          <div className="relative">
            <p className="text-bib-micro font-semibold uppercase tracking-bib-wide text-bib-teal">
              Biblioteca Digital Acelera+
            </p>
            <h1
              className="mt-2 text-bib-display font-bold tracking-tight text-bib-text-light-primary"
              style={{ fontFamily: 'var(--font-bib-display)' }}
            >
              Olá, {greetingName}
            </h1>
            <p className="mt-2.5 max-w-md text-bib-body text-bib-text-light-secondary">
              Bem-vindo ao acervo digital disponibilizado para a sua rede municipal de educação.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-bib-border-light bg-white px-3 py-1.5 text-bib-micro font-medium text-bib-text-light-secondary shadow-bib-sm">
                <Library size={12} aria-hidden="true" className="text-bib-teal" />
                {totalPrograms} {totalPrograms === 1 ? 'programa' : 'programas'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-bib-border-light bg-white px-3 py-1.5 text-bib-micro font-medium text-bib-text-light-secondary shadow-bib-sm">
                <BookOpen size={12} aria-hidden="true" className="text-bib-teal" />
                {totalBooks} {totalBooks === 1 ? 'livro disponível' : 'livros disponíveis'}
              </span>
            </div>

            <div className="mt-6">
              <HomeSearch />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Continuar leitura — só aparece com histórico real de leitura */}
      {continueReading.length > 0 && (
        <Reveal as="section" delay={60}>
          <SectionHeading title="Continuar leitura" />
          <div className={`mt-5 ${BOOK_GRID}`}>
            {continueReading.map(({ book, lastOpened }) => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                coverUrl={book.cover_image_url}
                accentColor={programsById.get(book.program_id)?.accent_color}
                meta={`Aberto ${formatRelativeTime(lastOpened)}`}
              />
            ))}
          </div>
        </Reveal>
      )}

      {/* Novidades — só aparece se houver livros publicados */}
      {newest.length > 0 && (
        <Reveal as="section" delay={80}>
          <SectionHeading title="Novidades" />
          <div className={`mt-5 ${BOOK_GRID}`}>
            {newest.map(book => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                coverUrl={book.cover_image_url}
                accentColor={programsById.get(book.program_id)?.accent_color}
                meta={programsById.get(book.program_id)?.name}
              />
            ))}
          </div>
        </Reveal>
      )}

      {/* Explorar por programa */}
      <Reveal as="section" delay={100}>
        <SectionHeading
          title="Explorar por programa"
          description="Selecione uma prateleira para ver os livros disponíveis."
        />

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(programs ?? []).map(program => {
            const count = countsByProgram.get(program.id) ?? 0;
            const accent = program.accent_color || '#009CA4';
            return (
              <Link
                key={program.id}
                href={`/biblioteca/programa/${program.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-bib-xl border border-bib-border-light bg-white p-6 shadow-bib-sm transition-all duration-400 ease-bib-out hover:border-bib-border-strong hover:shadow-bib-card-hover motion-safe:hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-teal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bib-gray-bg"
              >
                {/* Fio superior na cor do programa — cresce da esquerda no hover. */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-400 ease-bib-out group-hover:scale-x-100"
                  style={{ backgroundColor: accent }}
                />
                {/* Véu de cor que acende atrás do card. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{ backgroundColor: accent }}
                />

                <div className="relative">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-bib-md text-white shadow-bib-sm transition-transform duration-400 ease-bib-out motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105"
                    style={{
                      backgroundImage: `linear-gradient(140deg, ${accent} 0%, color-mix(in oklab, ${accent} 62%, #072441) 100%)`,
                    }}
                    aria-hidden="true"
                  >
                    <BookOpen size={20} />
                  </div>
                  <h3
                    className="mt-4 text-bib-h3 font-bold text-bib-text-light-primary decoration-bib-teal/40 underline-offset-2 group-hover:underline"
                    style={{ fontFamily: 'var(--font-bib-display)' }}
                  >
                    {program.name}
                  </h3>
                  {program.description && (
                    <p className="mt-1 line-clamp-2 text-bib-caption text-bib-text-light-muted">
                      {program.description}
                    </p>
                  )}
                  <p className="mt-5 flex items-center gap-1 text-bib-micro font-semibold uppercase tracking-bib-wide text-bib-text-light-muted transition-colors group-hover:text-bib-teal">
                    {count} {count === 1 ? 'livro disponível' : 'livros disponíveis'}
                    <ArrowRight
                      size={13}
                      aria-hidden="true"
                      className="ml-auto -translate-x-1.5 opacity-0 transition-all duration-400 ease-bib-out group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {(programs ?? []).length === 0 && (
          <EmptyState icon={Library} title="Nenhum programa disponível para este acesso ainda." />
        )}
      </Reveal>
    </div>
  );
}
