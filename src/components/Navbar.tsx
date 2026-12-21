interface NavbarProps {
  query: string
  onQueryChange: (value: string) => void
  onReset: () => void
  resetLabel: string
  showReset: boolean
}

export function Navbar({ query, onQueryChange, onReset, resetLabel, showReset }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-gradient-to-b from-black/90 via-black/75 to-black/30 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 md:h-[4.5rem] md:gap-6 md:px-10">
        <a href="#inicio" className="shrink-0 font-display text-3xl leading-none tracking-[0.12em] text-flix md:text-4xl">
          SAMUEL FLIX
        </a>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Buscar filmes</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
          >
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar título, diretor, clima..."
            className="w-full rounded bg-white/10 py-2 pl-10 pr-3 text-sm text-white outline-none ring-1 ring-white/10 placeholder:text-white/40 focus:bg-black/60 focus:ring-white/40"
          />
        </label>
        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            className="shrink-0 rounded border border-white/20 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:border-white hover:bg-white/10 md:text-sm"
          >
            {resetLabel}
          </button>
        ) : null}
      </div>
    </header>
  )
}
