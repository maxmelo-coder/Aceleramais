'use client';

import { useActionState, useEffect, useState } from 'react';
import { Check, Loader2, SlidersHorizontal } from 'lucide-react';
import {
  updateMunicipalityPrograms,
  type MunicipalityActionState,
} from '@/app/biblioteca/admin/(dashboard)/municipios/actions';
import { ProgramPicker, type PickerProgram } from '@/components/library/admin/ProgramPicker';

const initialState: MunicipalityActionState = { error: null, success: false };

interface MunicipalityProgramsFormProps {
  userId: string;
  municipalityName: string;
  programs: PickerProgram[];
  grantedIds: string[];
}

/**
 * Edita, para um município já existente, quais programas ele enxerga. Fica
 * recolhido por padrão: a lista de municípios continua legível, e o painel
 * só ocupa espaço quando o admin decide mexer naquele município.
 */
export function MunicipalityProgramsForm({
  userId,
  municipalityName,
  programs,
  grantedIds,
}: MunicipalityProgramsFormProps) {
  const updateForThisMunicipality = updateMunicipalityPrograms.bind(null, userId);
  const [state, formAction, pending] = useActionState(updateForThisMunicipality, initialState);
  const [open, setOpen] = useState(false);

  // Fecha sozinho depois de salvar, para o admin voltar à visão da lista.
  useEffect(() => {
    if (state.success && !state.error) {
      const timeout = setTimeout(() => setOpen(false), 1200);
      return () => clearTimeout(timeout);
    }
  }, [state.success, state.error]);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-bib-md px-2 py-1 text-xs font-medium text-bib-text-light-secondary transition-colors hover:bg-bib-gray-bg hover:text-bib-text-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-bib-blue/40"
      >
        <SlidersHorizontal size={13} aria-hidden="true" />
        {grantedIds.length} de {programs.length}
      </button>

      {open && (
        <form action={formAction} className="mt-3 space-y-3 rounded-bib-md border border-bib-border-light bg-bib-gray-bg/60 p-3">
          <ProgramPicker
            programs={programs}
            selectedIds={grantedIds}
            idPrefix={`municipio-${userId}`}
            legend={`Programas de ${municipalityName}`}
          />

          {state.error && (
            <p className="rounded-bib-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {state.error}
            </p>
          )}
          {state.success && !state.error && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-bib-teal">
              <Check size={13} aria-hidden="true" />
              Acesso atualizado.
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-bib-md bg-bib-teal px-3 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-60"
            >
              {pending && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
              {pending ? 'Salvando…' : 'Salvar acesso'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-bib-md px-3 py-1.5 text-xs font-medium text-bib-text-light-muted transition-colors hover:text-bib-text-light-primary"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
