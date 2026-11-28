/**
 * Esqueleto de carregamento da página inicial da biblioteca — evita "salto"
 * de layout enquanto os dados (programas, livros, histórico) são buscados no
 * servidor. Espelha o novo ritmo de colunas (2 / 3 / 4 / 5) e o painel de
 * boas-vindas arredondado, para que o conteúdo real assente exatamente onde
 * o esqueleto estava. `motion-safe:` respeita prefers-reduced-motion
 * automaticamente (sem JS: quem prefere menos movimento vê o esqueleto
 * estático).
 */
export default function LibraryHomeLoading() {
  return (
    <div className="space-y-14 motion-safe:animate-pulse" aria-hidden="true">
      <div className="h-64 rounded-bib-2xl border border-bib-border-light bg-white/60 sm:h-60" />

      <div>
        <div className="h-5 w-40 rounded bg-bib-border-light" />
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[3/4] rounded-bib-md bg-bib-border-light" />
              <div className="mt-3 h-3 w-1/2 rounded bg-bib-border-light" />
              <div className="mt-2 h-3.5 w-3/4 rounded bg-bib-border-light" />
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="h-5 w-52 rounded bg-bib-border-light" />
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-bib-xl border border-bib-border-light bg-white/60" />
          ))}
        </div>
      </div>
    </div>
  );
}
