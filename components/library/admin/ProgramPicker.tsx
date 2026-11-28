'use client';

import { BookOpen } from 'lucide-react';

export interface PickerProgram {
  id: string;
  name: string;
  accent_color: string | null;
  /** Quantos livros publicados o programa tem — ajuda a decidir o que liberar. */
  bookCount?: number;
}

interface ProgramPickerProps {
  programs: PickerProgram[];
  /** Ids já liberados, usados como estado inicial das caixas. */
  selectedIds?: string[];
  /** Prefixo dos `id`/`htmlFor`, para não colidir quando há vários no mesmo documento. */
  idPrefix: string;
  legend: string;
  hint?: string;
}

/**
 * Lista de programas com caixas de seleção, enviada no formulário como
 * múltiplos campos `program_ids`. Não controla estado: as caixas nascem com
 * `defaultChecked` e quem lê é a server action, o que mantém o componente
 * utilizável tanto na criação de um município quanto na edição de um
 * existente.
 */
export function ProgramPicker({ programs, selectedIds = [], idPrefix, legend, hint }: ProgramPickerProps) {
  const selected = new Set(selectedIds);

  if (programs.length === 0) {
    return (
      <p className="text-sm text-bib-text-light-muted">
        Nenhum programa cadastrado ainda — cadastre um programa antes de liberar acesso.
      </p>
    );
  }

  return (
    <fieldset>
      <legend className="block text-sm font-medium text-bib-text-light-secondary mb-1.5">{legend}</legend>
      {hint && <p className="mb-2 text-xs text-bib-text-light-muted">{hint}</p>}

      <div className="space-y-1.5">
        {programs.map(program => {
          const accent = program.accent_color || '#009CA4';
          const inputId = `${idPrefix}-${program.id}`;
          return (
            <label
              key={program.id}
              htmlFor={inputId}
              className="flex items-center gap-3 rounded-bib-md border border-bib-border-light bg-white px-3 py-2.5 cursor-pointer transition-colors hover:bg-bib-gray-bg has-[:checked]:border-bib-teal/40 has-[:checked]:bg-bib-teal/5"
            >
              <input
                id={inputId}
                type="checkbox"
                name="program_ids"
                value={program.id}
                defaultChecked={selected.has(program.id)}
                className="h-4 w-4 shrink-0 accent-bib-teal"
              />
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span className="min-w-0 flex-1 text-sm text-bib-text-light-primary">{program.name}</span>
              {typeof program.bookCount === 'number' && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-bib-text-light-muted">
                  <BookOpen size={12} aria-hidden="true" />
                  {program.bookCount}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
