"use client";

import Image from "next/image";
import { User } from "lucide-react";
import { ProfileSocialStats } from "@/components/profile/profile-social-stats";
import { getTmdbPosterUrl } from "@/lib/tmdb-images";
import type { PublicUserProfile, UserProfile } from "@/lib/types";

interface ProfileHeaderProps {
  profile: UserProfile | PublicUserProfile;
  isOwn?: boolean;
}

export function ProfileHeader({ profile, isOwn }: ProfileHeaderProps) {
  return (
    <div className="space-y-4 rounded-2xl glass border border-white/6 p-5">
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
      <div className="relative shrink-0">
        <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-gold/30 bg-neutral-800">
          {profile.image ? (
            <Image
              src={profile.image}
              alt={profile.name}
              fill
              sizes="80px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gold/10">
              <User className="size-8 text-gold" />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 text-center sm:text-left space-y-1 min-w-0">
        <h1 className="font-display tracking-wider uppercase text-2xl text-foreground truncate">
          {profile.name}
        </h1>
        {"username" in profile && profile.username && (
          <p className="font-sans text-sm text-gold">@{profile.username}</p>
        )}
        {profile.bio && (
          <p className="font-sans text-sm text-muted-foreground whitespace-pre-wrap break-words max-w-prose">
            {profile.bio}
          </p>
        )}
        {isOwn && "email" in profile && (
          <p className="font-sans text-xs text-muted-foreground truncate">{profile.email}</p>
        )}
      </div>

      <ProfileSocialStats
        userId={profile.id}
        username={"username" in profile ? profile.username : null}
        followersCount={profile.followersCount}
        followingCount={profile.followingCount}
        watchedMovies={profile.watchedMovies}
        listsCount={profile.listsCount}
      />
    </div>
    {(profile.favoriteGenres?.length > 0 || profile.featuredMovies?.length > 0) && (
      <div className="space-y-3 border-t border-white/6 pt-4">
        {profile.favoriteGenres?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.favoriteGenres.map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 font-sans text-xs text-gold"
              >
                {genre}
              </span>
            ))}
          </div>
        )}
        {profile.featuredMovies?.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {profile.featuredMovies.map((movie) => (
              <div key={movie.id} className="space-y-1">
                <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-neutral-800">
                  {movie.posterPath ? (
                    <Image
                      src={getTmdbPosterUrl(movie.posterPath, "w154") ?? movie.posterPath}
                      alt={movie.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : null}
                </div>
                <p className="line-clamp-2 font-sans text-[0.65rem] text-muted-foreground">{movie.title}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
    </div>
  );
}
