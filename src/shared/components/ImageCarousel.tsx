import { motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';

import { cn } from '@/shared/lib/cn';
import { resolveMediaUrl } from '@/shared/utils/media';

type ImageCarouselProps = {
  images: string[];
  alt?: string;
  className?: string;
};

export function ImageCarousel({ images, alt = '', className }: ImageCarouselProps) {
  const urls = images.map((src) => resolveMediaUrl(src));
  const [index, setIndex] = useState(0);
  const n = urls.length;

  useEffect(() => {
    setIndex(0);
  }, [images.join('\0')]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + n) % n);
  }, [n]);

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % n);
  }, [n]);

  if (n === 0) {
    return (
      <div
        className={cn(
          'flex aspect-square items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900',
          className,
        )}
      >
        No image
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900',
        className,
      )}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={alt ? `Images of ${alt}` : 'Product images'}
      onKeyDown={(e) => {
        if (n <= 1) return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
      }}
    >
      <motion.img
        key={index}
        src={urls[index]}
        alt={alt ? `${alt} (${index + 1}/${n})` : ''}
        className="h-full w-full object-cover"
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
        draggable={false}
      />

      {n > 1 ? (
        <>
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-xl font-light text-white shadow-md backdrop-blur-sm transition-colors hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Imagen anterior"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={goNext}
            className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-xl font-light text-white shadow-md backdrop-blur-sm transition-colors hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Imagen siguiente"
          >
            ›
          </button>
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className={cn(
                  'h-2 rounded-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                  i === index ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/70',
                )}
                aria-label={`Imagen ${i + 1} de ${n}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
