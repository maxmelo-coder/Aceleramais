import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ProgramBookGrid } from '@/components/library/ProgramBookGrid';

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: program } = await supabase
    .from('library_programs')
    .select('id, name, description, accent_color')
    .eq('slug', slug)
    .single();

  if (!program) notFound();

  const { data: books } = await supabase
    .from('library_books')
    .select('id, title, author, cover_image_url')
    .eq('program_id', program.id)
    .eq('status', 'published')
    .order('title', { ascending: true });

  const accent = program.accent_color || '#009CA4';

  return (
    <div>
      <Link
        href="/biblioteca"
        className="group inline-flex items-center gap-1.5 rounded-full py-1 text-sm text-bib-text-light-muted transition-colors hover:text-bib-text-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-teal/50"
      >
        <ArrowLeft
          size={14}
          aria-hidden="true"
          className="transition-transform duration-300 ease-bib-out motion-safe:group-hover:-translate-x-0.5"
        />
        Voltar para a biblioteca
      </Link>

      {/* Banner do programa — a cor cadastrada deixa de ser um filete de 3px e
          passa a banhar o cabeçalho inteiro, identificando a prateleira. */}
      <header
        className="relative mt-4 overflow-hidden rounded-bib-2xl border border-bib-border-light bg-white px-6 py-7 shadow-bib-sm sm:px-8 sm:py-8"
        style={{
          backgroundImage: `linear-gradient(120deg, color-mix(in oklab, ${accent} 12%, white) 0%, white 58%)`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
          style={{ backgroundColor: accent }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: accent }}
        />
        <div className="relative">
          <h1
            className="text-bib-h1 font-bold tracking-tight text-bib-text-light-primary"
            style={{ fontFamily: 'var(--font-bib-display)' }}
          >
            {program.name}
          </h1>
          {program.description && (
            <p className="mt-1.5 max-w-xl text-bib-caption text-bib-text-light-secondary">
              {program.description}
            </p>
          )}
        </div>
      </header>

      <ProgramBookGrid books={books ?? []} accentColor={accent} />
    </div>
  );
}
