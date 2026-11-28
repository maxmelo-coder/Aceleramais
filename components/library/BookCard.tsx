'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { useTiltEffect } from '@/lib/library/use-tilt';

export interface BookCardProps {
  id: string;
  title: string;
  author?: string | null;
  coverUrl?: string | null;
  accentColor?: string | null;
  /** Texto pequeno opcional acima do título (ex.: nome do programa, "Aberto há 2 dias"). */
  meta?: string | null;
}

/**
 * Card de livro reutilizável — usado na home (continuar leitura, novidades) e
 * nas páginas de biblioteca/programa. A capa é tratada como objeto físico:
 * lombada na borda esquerda, verniz de luz no canto superior, inclinação 3D
 * que segue o cursor e um brilho que varre a superfície no hover. Tudo isso
 * é puramente decorativo e desaparece sob `prefers-reduced-motion` ou em
 * telas sem hover fino (touch/mobile), onde resta a capa limpa.
 */
export function BookCard({ id, title, author, coverUrl, accentColor, meta }: BookCardProps) {
  const { ref, rotateX, rotateY, handleMouseMove, handleMouseLeave } = useTiltEffect();
  const accent = accentColor || '#009CA4';

  return (
    <Link
      href={`/biblioteca/livro/${id}`}
      className="group block rounded-bib-md focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-teal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bib-gray-bg"
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        className="relative aspect-[3/4] rounded-bib-md bg-white shadow-bib-book group-hover:shadow-bib-book-hover transition-[box-shadow,transform] duration-500 ease-bib-out motion-safe:group-hover:-translate-y-1.5"
      >
        {/* Superfície da capa — a lombada e a varredura de luz vivem aqui,
            recortadas pelo mesmo raio da borda. */}
        <div className="bib-spine bib-sheen relative w-full h-full overflow-hidden rounded-bib-md ring-1 ring-inset ring-bib-border-light">
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-bib-out motion-safe:group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className="w-full h-full flex flex-col items-center justify-center gap-2.5 p-4 text-center text-white"
              style={{
                backgroundImage: `linear-gradient(150deg, ${accent} 0%, color-mix(in oklab, ${accent} 58%, #072441) 100%)`,
              }}
            >
              <BookOpen size={22} aria-hidden="true" className="opacity-70" />
              <span className="text-sm font-medium leading-snug line-clamp-4">{title}</span>
            </div>
          )}

          {/* Verniz — leve reflexo diagonal constante, que dá acabamento de
              papel couché à capa (inclusive às enviadas pelo município). */}
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[linear-gradient(135deg,rgb(255_255_255/18%)_0%,rgb(255_255_255/0%)_38%,rgb(255_255_255/0%)_70%,rgb(7_36_65/10%)_100%)]"
          />
        </div>
      </motion.div>

      <div className="mt-3">
        {meta && (
          <p className="flex items-center gap-1.5 text-bib-micro font-semibold uppercase tracking-bib-wide text-bib-teal truncate">
            <span
              aria-hidden="true"
              className="w-1 h-1 rounded-full shrink-0"
              style={{ backgroundColor: accent }}
            />
            {meta}
          </p>
        )}
        <p className="mt-1 text-sm font-semibold leading-snug text-bib-text-light-primary line-clamp-2 decoration-bib-teal/40 underline-offset-2 group-hover:underline">
          {title}
        </p>
        {author && <p className="mt-0.5 text-xs text-bib-text-light-muted truncate">{author}</p>}
      </div>
    </Link>
  );
}
