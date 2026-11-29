import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { libraryLogout } from '@/app/biblioteca/logout-action';
import { bibFontVariables } from '@/lib/library/fonts';
import { AppHeader } from '@/components/library/AppHeader';
import { resolveAccountName } from '@/lib/library/identity';
import { AIFloatingButton } from '@/components/library/ia/AIFloatingButton';

// Título da aba para toda a área do município. Sobrescreve o metadata do
// layout raiz ("Acelera+ Escola de Empreendedorismo"), que é o nome da
// plataforma e não diz nada ao educador que abre a biblioteca.
export const metadata: Metadata = {
  title: 'Biblioteca Digital do Município',
};

export default async function LibraryAppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');

  const { data: profile } = await supabase
    .from('library_profiles')
    .select('role, municipality_name')
    .eq('id', user.id)
    .single();

  // Programas reais cadastrados alimentam a navegação principal (fazem as
  // vezes de "coleções") — nada de itens de menu fictícios ou sem destino.
  const { data: programs } = await supabase
    .from('library_programs')
    .select('id, name, slug, accent_color')
    .order('sort_order', { ascending: true });

  const logoutForMunicipality = libraryLogout.bind(null, '/biblioteca/login');

  return (
    <div className={bibFontVariables} style={{ fontFamily: 'var(--font-bib-sans)' }}>
      <div className="bib-app-canvas min-h-screen">
        <AppHeader
          programs={programs ?? []}
          municipalityName={resolveAccountName(user, profile)}
          isAdmin={profile?.role === 'admin'}
          logoutAction={logoutForMunicipality}
        />
        <main id="library-main-content" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {children}
        </main>
        <AIFloatingButton />
      </div>
    </div>
  );
}
