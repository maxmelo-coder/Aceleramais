import { AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { CreateMunicipalityForm } from '@/components/library/admin/CreateMunicipalityForm';
import { MunicipalityProgramsForm } from '@/components/library/admin/MunicipalityProgramsForm';
import { ResetPasswordButton } from '@/components/library/admin/ResetPasswordButton';

export default async function MunicipiosPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from('library_profiles')
    .select('id, municipality_name, created_at')
    .eq('role', 'municipality')
    .order('municipality_name');

  // Programas disponíveis para liberar, com a contagem de livros publicados —
  // o admin decide melhor vendo quanto conteúdo há em cada prateleira.
  const [{ data: programs }, { data: publishedBooks }, { data: grants }] = await Promise.all([
    supabase.from('library_programs').select('id, name, accent_color').order('sort_order'),
    supabase.from('library_books').select('program_id').eq('status', 'published'),
    supabase.from('library_municipality_programs').select('municipality_id, program_id'),
  ]);

  const bookCountByProgram = new Map<string, number>();
  for (const book of publishedBooks ?? []) {
    bookCountByProgram.set(book.program_id, (bookCountByProgram.get(book.program_id) ?? 0) + 1);
  }

  const pickerPrograms = (programs ?? []).map(program => ({
    id: program.id,
    name: program.name,
    accent_color: program.accent_color,
    bookCount: bookCountByProgram.get(program.id) ?? 0,
  }));

  const grantedByMunicipality = new Map<string, string[]>();
  for (const grant of grants ?? []) {
    const list = grantedByMunicipality.get(grant.municipality_id) ?? [];
    list.push(grant.program_id);
    grantedByMunicipality.set(grant.municipality_id, list);
  }

  let emailById = new Map<string, string>();
  let serviceRoleMissing = false;
  try {
    const admin = createAdminClient();
    const { data } = await admin.auth.admin.listUsers({ perPage: 200 });
    emailById = new Map((data?.users ?? []).map(u => [u.id, u.email ?? '—']));
  } catch {
    serviceRoleMissing = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-bib-text-light-primary"
          style={{ fontFamily: 'var(--font-bib-display)' }}
        >
          Municípios
        </h1>
        <p className="mt-1 text-sm text-bib-text-light-secondary">
          Criação e gestão das credenciais compartilhadas de cada município.
        </p>
      </div>

      {serviceRoleMissing && (
        <div className="flex items-start gap-3 px-4 py-3 bg-bib-orange/10 border border-bib-orange/30 rounded-bib-md text-sm text-bib-orange max-w-xl">
          <AlertTriangle size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
          <p>
            A chave <code>SUPABASE_SERVICE_ROLE_KEY</code> não está configurada em <code>.env.local</code>. Criação e
            reset de senha de municípios ficam indisponíveis até que ela seja adicionada (copie em Supabase → Project
            Settings → API e cole apenas localmente, nunca no chat).
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          {!serviceRoleMissing && <CreateMunicipalityForm programs={pickerPrograms} />}
        </div>

        <div className="rounded-bib-lg border border-bib-border-light bg-white overflow-hidden h-fit">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bib-gray-bg text-bib-text-light-muted text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">Município</th>
                  <th className="text-left px-5 py-3 font-medium">E-mail</th>
                  <th className="text-left px-5 py-3 font-medium">Programas</th>
                  <th className="text-right px-5 py-3 font-medium">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bib-border-light">
                {(profiles ?? []).map(profile => {
                  const granted = grantedByMunicipality.get(profile.id) ?? [];
                  return (
                    <tr key={profile.id} className="hover:bg-bib-gray-bg/60 transition-colors align-top">
                      <td className="px-5 py-3 text-bib-text-light-primary font-medium">
                        {profile.municipality_name ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-bib-text-light-secondary">{emailById.get(profile.id) ?? '—'}</td>
                      <td className="px-5 py-3">
                        <MunicipalityProgramsForm
                          userId={profile.id}
                          municipalityName={profile.municipality_name ?? 'município'}
                          programs={pickerPrograms}
                          grantedIds={granted}
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        {!serviceRoleMissing && <ResetPasswordButton userId={profile.id} />}
                      </td>
                    </tr>
                  );
                })}
                {(profiles ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-bib-text-light-muted">
                      Nenhum município cadastrado ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
