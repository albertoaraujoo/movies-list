"use client";

import { useState, useTransition } from "react";
import type { Movie, PaginationMeta, Review } from "@/lib/types";
import { WatchedMovieCard } from "@/components/watched-movie-card";
import { Button } from "@/components/ui/button";
import { getWatchedMoviesAction } from "@/actions/movie-actions";

interface WatchedPageContentProps {
  movies: Movie[];
  meta: PaginationMeta;
}

function toCardReview(movie: Movie): Review {
  const { review, ...movieFields } = movie;
  if (review) return { ...review, movie: movieFields };
  return {
    id: movie.id,
    text: "",
    watchedAt: movie.updatedAt,
    movieId: movie.id,
    userId: movie.userId,
    createdAt: movie.createdAt,
    updatedAt: movie.updatedAt,
    movie: movieFields,
  };
}

export function WatchedPageContent({ movies: initialMovies, meta: initialMeta }: WatchedPageContentProps) {
  const [movies, setMovies] = useState(initialMovies);
  const [meta, setMeta] = useState(initialMeta);
  const [isPending, startTransition] = useTransition();
  const hasMore = movies.length < meta.total;

  function loadMore() {
    startTransition(async () => {
      const next = await getWatchedMoviesAction(meta.page + 1);
      setMovies((current) => {
        const seen = new Set(current.map((movie) => movie.id));
        return [...current, ...next.data.filter((movie) => !seen.has(movie.id))];
      });
      setMeta(next.meta);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display tracking-wider uppercase text-2xl sm:text-3xl text-foreground">
          Filmes Assistidos
        </h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          {movies.length} de {meta.total}{" "}
          {meta.total === 1 ? "filme assistido" : "filmes assistidos"}
        </p>
      </div>

      {movies.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-border">
          <p className="font-sans text-muted-foreground">
            Você ainda não marcou nenhum filme como assistido.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {movies.map((movie, i) => (
            <WatchedMovieCard
              key={movie.id}
              review={toCardReview(movie)}
              priority={i < 3}
            />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center">
          <Button variant="outline" disabled={isPending} onClick={loadMore}>
            {isPending ? "Carregando..." : "Carregar mais"}
          </Button>
        </div>
      )}
    </div>
  );
}
