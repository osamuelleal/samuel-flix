import { useRef } from 'react'
import type { Movie } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { MovieCard } from './MovieCard'

interface CarouselItem {
  movie: Movie
  matchPercent?: number
}

interface CarouselProps {
  title: string
  items: CarouselItem[]
  onOpen: (movie: Movie) => void
}

export function Carousel({ title, items, onOpen }: CarouselProps) {
  const { t } = useI18n()
  const scroller = useRef<HTMLDivElement>(null)

  const scrollBy = (direction: number) => {
    const node = scroller.current
    if (!node) return
    node.scrollBy({ left: direction * node.clientWidth * 0.8, behavior: 'smooth' })
  }

  if (items.length === 0) return null

  return (
    <section className="group/row relative mb-8">
      <div className="mb-3 flex items-end justify-between px-4 md:px-10">
        <h2 className="text-lg font-bold md:text-xl">{title}</h2>
      </div>
      <div className="relative">
        <button
          type="button"
          aria-label={t.scrollLeft(title)}
          onClick={() => scrollBy(-1)}
          className="absolute left-1 top-1/3 z-20 hidden h-12 w-10 -translate-y-1/2 items-center justify-center rounded bg-black/70 text-2xl text-white opacity-0 transition hover:bg-black group-hover/row:opacity-100 md:flex"
        >
          ‹
        </button>
        <div ref={scroller} className="row-scroll flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 md:gap-4 md:px-10">
          {items.map((item) => (
            <div key={item.movie.id} className="w-[42vw] shrink-0 sm:w-[28vw] md:w-[18vw] lg:w-[14vw] xl:w-[12vw]">
              <MovieCard
                movie={item.movie}
                matchPercent={item.matchPercent}
                onClick={() => onOpen(item.movie)}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label={t.scrollRight(title)}
          onClick={() => scrollBy(1)}
          className="absolute right-1 top-1/3 z-20 hidden h-12 w-10 -translate-y-1/2 items-center justify-center rounded bg-black/70 text-2xl text-white opacity-0 transition hover:bg-black group-hover/row:opacity-100 md:flex"
        >
          ›
        </button>
      </div>
    </section>
  )
}
