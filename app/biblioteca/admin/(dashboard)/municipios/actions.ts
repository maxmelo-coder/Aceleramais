'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface MunicipalityActionState {
  error: string | null;
  success: boolean;
}

async function assertIsAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado.');

  const { data: profile } = await supabase.from('library_profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') throw new Error('Apenas administradores podem gerenciar municípios.');
}

/** Ids de programa marcados no formulário, sem duplicatas e sem valores vazios. */
function readProgramIds(formData: FormData): string[] {
  return Array.from(new Set(formData.getAll('program_ids').map(v => String(v).trim()).filter(Boolean)));
}

export async function createMunicipalityLogin(
  _prevState: MunicipalityActionState,
  formData: FormData,
): Promise<MunicipalityActionState> {
  try {
    await assertIsAdmin();
  } catch (err) {
    return { error: (err as Error).message, success: false };
  }

  const municipalityName = String(formData.get('municipality_name') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const programIds = readProgramIds(formData);

  if (!municipalityName || !email) {
    return { error: 'Nome do município e e-mail são obrigatórios.', success: false };
  }
  if (password.length < 8) {
    return { error: 'A senha precisa ter pelo menos 8 caracteres.', success: false };
  }
  if (programIds.length === 0) {
    return {
      error: 'Selecione ao menos um programa — sem isso o município entra e não vê nenhum conteúdo.',
      success: false,
    };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { role: 'municipality', municipality_name: municipalityName },
  });

  if (error) {
    return { error: `Falha ao criar login: ${error.message}`, success: false };
  }

  const newUserId = data?.user?.id;
  if (!newUserId) {
    return { error: 'Login criado, mas o id do usuário não voltou — libere os programas pela lista.', success: false };
  }

  // O perfil em library_profiles é criado pelo gatilho `library_on_auth_user_created`
  // no mesmo instante do usuário, então a chave estrangeira do vínculo já tem destino.
  const { error: grantError } = await admin
    .from('library_municipality_programs')
    .insert(programIds.map(programId => ({ municipality_id: newUserId, program_id: programId })));

  if (grantError) {
    return {
      error: `Login criado, mas os programas não foram liberados: ${grantError.message}. Ajuste pela lista de municípios.`,
      success: false,
    };
  }

  revalidatePath('/biblioteca/admin/municipios');
  return { error: null, success: true };
}

/**
 * Substitui o conjunto de programas liberados para um município. Trabalha por
 * diferença (insere o que falta, remove o que sobra) em vez de apagar tudo e
 * regravar, para preservar o `granted_at` de quem já tinha acesso.
 */
export async function updateMunicipalityPrograms(
  userId: string,
  _prevState: MunicipalityActionState,
  formData: FormData,
): Promise<MunicipalityActionState> {
  try {
    await assertIsAdmin();
  } catch (err) {
    return { error: (err as Error).message, success: false };
  }

  const selected = new Set(readProgramIds(formData));
  const admin = createAdminClient();

  const { data: current, error: readError } = await admin
    .from('library_municipality_programs')
    .select('program_id')
    .eq('municipality_id', userId);

  if (readError) {
    return { error: `Falha ao ler os programas atuais: ${readError.message}`, success: false };
  }

  const currentIds = new Set((current ?? []).map(row => row.program_id as string));
  const toInsert = [...selected].filter(id => !currentIds.has(id));
  const toRemove = [...currentIds].filter(id => !selected.has(id));

  if (toInsert.length > 0) {
    const { error } = await admin
      .from('library_municipality_programs')
      .insert(toInsert.map(programId => ({ municipality_id: userId, program_id: programId })));
    if (error) return { error: `Falha ao liberar programas: ${error.message}`, success: false };
  }

  if (toRemove.length > 0) {
    const { error } = await admin
      .from('library_municipality_programs')
      .delete()
      .eq('municipality_id', userId)
      .in('program_id', toRemove);
    if (error) return { error: `Falha ao remover programas: ${error.message}`, success: false };
  }

  revalidatePath('/biblioteca/admin/municipios');
  return { error: null, success: true };
}

export async function resetMunicipalityPassword(
  userId: string,
  _prevState: MunicipalityActionState,
  formData: FormData,
): Promise<MunicipalityActionState> {
  try {
    await assertIsAdmin();
  } catch (err) {
    return { error: (err as Error).message, success: false };
  }

  const password = String(formData.get('password') || '');
  if (password.length < 8) {
    return { error: 'A senha precisa ter pelo menos 8 caracteres.', success: false };
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, { password });
  if (error) {
    return { error: `Falha ao resetar senha: ${error.message}`, success: false };
  }

  revalidatePath('/biblioteca/admin/municipios');
  return { error: null, success: true };
}
