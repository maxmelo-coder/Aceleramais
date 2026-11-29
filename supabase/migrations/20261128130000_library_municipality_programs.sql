-- Acesso por programa: cada município passa a enxergar apenas os programas
-- que lhe foram liberados, em vez de todo o acervo.
--
-- Antes desta migration, `library_programs` tinha SELECT liberado com
-- `using (true)` e `library_books` liberava qualquer livro publicado — ou
-- seja, todo município autenticado via tudo.
--
-- A ordem aqui importa: a tabela de vínculo é criada e PREENCHIDA com o
-- estado atual (todos os programas para todos os municípios existentes)
-- ANTES de as políticas serem apertadas. Assim nenhum município em uso
-- perde acesso no instante da migração; a curadoria do que cada um de fato
-- adquiriu passa a ser feita pelo painel do admin.

-- 1. Vínculo município → programa -------------------------------------------

create table if not exists public.library_municipality_programs (
  municipality_id uuid not null references public.library_profiles (id) on delete cascade,
  program_id      uuid not null references public.library_programs (id) on delete cascade,
  granted_at      timestamptz not null default now(),
  primary key (municipality_id, program_id)
);

create index if not exists library_municipality_programs_program_idx
  on public.library_municipality_programs (program_id);

alter table public.library_municipality_programs enable row level security;

-- 2. Predicado reutilizado pelas políticas -----------------------------------

-- SECURITY DEFINER para que a checagem não dispare recursivamente as próprias
-- políticas de leitura, no mesmo padrão já usado por `library_is_admin()`.
create or replace function public.library_has_program(p_program_id uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select public.library_is_admin()
      or exists (
           select 1
             from public.library_municipality_programs mp
            where mp.program_id = p_program_id
              and mp.municipality_id = auth.uid()
         );
$$;

-- 3. Políticas da tabela de vínculo ------------------------------------------

drop policy if exists library_municipality_programs_select_own_or_admin
  on public.library_municipality_programs;
create policy library_municipality_programs_select_own_or_admin
  on public.library_municipality_programs
  for select
  using (municipality_id = auth.uid() or public.library_is_admin());

drop policy if exists library_municipality_programs_write_admin
  on public.library_municipality_programs;
create policy library_municipality_programs_write_admin
  on public.library_municipality_programs
  for all
  using (public.library_is_admin())
  with check (public.library_is_admin());

-- 4. Backfill: preserva o acesso de quem já usa ------------------------------

insert into public.library_municipality_programs (municipality_id, program_id)
select p.id, pr.id
  from public.library_profiles p
 cross join public.library_programs pr
 where p.role = 'municipality'
on conflict do nothing;

-- 5. Leitura passa a depender do vínculo -------------------------------------

drop policy if exists library_programs_select_authenticated on public.library_programs;
drop policy if exists library_programs_select_granted_or_admin on public.library_programs;
create policy library_programs_select_granted_or_admin
  on public.library_programs
  for select
  using (public.library_has_program(id));

drop policy if exists library_books_select_published_or_admin on public.library_books;
drop policy if exists library_books_select_granted_or_admin on public.library_books;
create policy library_books_select_granted_or_admin
  on public.library_books
  for select
  using (
    public.library_is_admin()
    or (status = 'published' and public.library_has_program(program_id))
  );

-- As páginas do livro seguem o mesmo vínculo do livro a que pertencem — sem
-- isto, o conteúdo continuaria acessível por rota direta mesmo com o
-- programa bloqueado.
drop policy if exists library_book_pages_select_published_or_admin on public.library_book_pages;
drop policy if exists library_book_pages_select_granted_or_admin on public.library_book_pages;
create policy library_book_pages_select_granted_or_admin
  on public.library_book_pages
  for select
  using (
    public.library_is_admin()
    or exists (
         select 1
           from public.library_books b
          where b.id = library_book_pages.book_id
            and b.status = 'published'
            and public.library_has_program(b.program_id)
       )
  );
