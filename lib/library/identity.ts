import type { User } from '@supabase/supabase-js';

/**
 * Nome exibido no topo da área municipal.
 *
 * O nome do município é gravado em dois lugares no momento em que o login é
 * criado (ver `createMunicipalityLogin`): na linha de `library_profiles` e no
 * `user_metadata` do próprio usuário de autenticação. Esta função consulta os
 * dois, nessa ordem, em vez de depender só do perfil — se a linha de perfil
 * não vier (consulta que falha, RLS, perfil recém-criado ainda não
 * propagado), o nome continua aparecendo, porque o metadado viaja junto com
 * a sessão.
 *
 * "Administrador" fica reservado a quem é de fato admin. Uma conta de
 * município nunca cai nesse rótulo: sem nenhum nome disponível, mostra-se um
 * termo neutro, não o nome de outro papel.
 */
export function resolveAccountName(
  user: Pick<User, 'user_metadata'> | null,
  profile: { role?: string | null; municipality_name?: string | null } | null,
): string {
  const fromProfile = profile?.municipality_name?.trim();
  if (fromProfile) return fromProfile;

  const fromMetadata =
    typeof user?.user_metadata?.municipality_name === 'string'
      ? user.user_metadata.municipality_name.trim()
      : '';
  if (fromMetadata) return fromMetadata;

  const role = profile?.role ?? (typeof user?.user_metadata?.role === 'string' ? user.user_metadata.role : null);
  return role === 'admin' ? 'Administrador' : 'Município';
}
