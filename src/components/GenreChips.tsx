import { useI18n } from '../i18n/LanguageContext'
import { genreLabel } from '../i18n/labels'

interface GenreChipsProps {
  genres: string[]
  counts: Map<string, number>
  active: string
  onChange: (genre: string) => void
}

export function GenreChips({ genres, counts, active, onChange }: GenreChipsProps) {
  const { locale, t } = useI18n()
  const options = ['Todos', ...genres]
  return (
    <div className="row-scroll flex gap-2 overflow-x-auto pb-1">
      {options.map((genre) => {
        const selected = genre === active
        const count = genre === 'Todos' ? null : counts.get(genre)
        const label = genre === 'Todos' ? t.allGenres : genreLabel(genre, locale)
        return (
          <button
            key={genre}
            type="button"
            onClick={() => onChange(genre)}
            aria-pressed={selected}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm transition ${
              selected
                ? 'bg-flix font-semibold text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            {label}
            {count != null ? <span className="ml-1 text-xs opacity-70">{count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
