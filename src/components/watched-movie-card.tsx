"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, Star, User2 } from "lucide-react";
import { FavoriteStarButton } from "@/components/favorite-star-button";
import { getTmdbPosterUrl } from "@/lib/tmdb-images";
import { buildMovieDetailHref } from "@/lib/grid-url-state";
import { formatUserRating, ratingBadgeClass } from "@/lib/rating-tone";
import type { Movie } from "@/lib/types";
import { cn } from "@/lib/utils";

interface WatchedMovieCardProps {
  movie: Movie;
  priority?: boolean;
  returnPath?: string;
}

function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function formatDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function RatingBadge({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        ratingBadgeClass(value),
        className,
      )}
    >
      <Star className="size-3 fill-current" />
      {formatUserRating(value)}
    </span>
  );
}

export function WatchedMovieCard({ movie, priority, returnPath = "/watched" }: WatchedMovieCardProps) {
  const movieHref = buildMovieDetailHref(movie.id, returnPath);
  const watchedDate = formatDate(movie.review?.watchedAt ?? movie.updatedAt);
  const reviewHref = movie.review?.id ? `/reviews/${movie.review.id}` : null;

  return (
    <article
      className="relative flex items-center gap-3 rounded-2xl border border-border bg-surface-raised/60 p-2 md:block md:border-0 md:bg-transparent md:p-0"
      data-slot="watched-movie-card"
    >
      <div className="relative shrink-0 md:w-full">
        <Link
          href={movieHref}
          className="relative block h-20 w-14 overflow-hidden rounded-lg border border-border md:aspect-[2/3] md:h-auto md:w-full md:rounded-2xl"
        >
          {movie.posterPath ? (
            <Image
              src={getTmdbPosterUrl(movie.posterPath, "w300") ?? movie.posterPath}
              alt={`Poster de ${movie.title}`}
              fill
              sizes="(max-width: 768px) 56px, 18vw"
              className="object-cover"
              loading={priority ? "eager" : "lazy"}
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-surface-raised text-xl">
              🎬
            </div>
          )}
        </Link>
        <div className="absolute right-2 top-2 z-10 hidden md:block">
          <FavoriteStarButton
            movieId={movie.id}
            isFavorite={movie.isFavorite}
            size="sm"
            className="min-h-9 min-w-9"
          />
        </div>
        {movie.userRating != null && (
          <RatingBadge value={movie.userRating} className="absolute bottom-2 right-2 z-10 hidden md:inline-flex" />
        )}
      </div>

      <div className="min-w-0 flex-1 md:mt-2 md:px-0.5">
        <Link
          href={movieHref}
          className="block truncate font-display text-sm uppercase tracking-wider text-foreground hover:text-gold md:text-[0.8rem]"
        >
          {movie.title}
        </Link>
        <div className="mt-1 space-y-0.5 font-sans text-xs text-muted-foreground">
          {movie.director && (
            <p className="flex items-center gap-1.5 truncate">
              <User2 className="size-3 shrink-0" />
              <span className="truncate">{movie.director}</span>
            </p>
          )}
          {(movie.runtime != null && movie.runtime > 0) || watchedDate ? (
            <p className="flex items-center gap-1.5">
              {movie.runtime != null && movie.runtime > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3 shrink-0" />
                  {formatRuntime(movie.runtime)}
                </span>
              )}
              {watchedDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3 shrink-0" />
                  {watchedDate}
                </span>
              )}
            </p>
          ) : null}
        </div>
        {reviewHref && (
          <Link href={reviewHref} className="mt-1.5 inline-block font-sans text-xs text-gold hover:underline">
            Sua review
          </Link>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5 md:hidden">
        <FavoriteStarButton
          movieId={movie.id}
          isFavorite={movie.isFavorite}
          size="sm"
          className="min-h-9 min-w-9"
        />
        {movie.userRating != null && <RatingBadge value={movie.userRating} />}
      </div>
    </article>
  );
}
