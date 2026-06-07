import React from "react";
import { Manga, LibraryItem } from "../types";
import MangaCoverSVG from "./MangaCoverSVG";
import { Star, Flame, Eye, BookmarkCheck, Heart } from "lucide-react";
import { useMangaProgress } from "../hooks/useMangaProgress";

interface MangaCardProps {
  key?: string | number;
  manga: Manga;
  libraryEntry?: LibraryItem;
  onClick: () => void;
  onToggleFavorite?: (mangaId: string) => void;
}

export default function MangaCard({ manga, libraryEntry, onClick, onToggleFavorite }: MangaCardProps) {
  const progress = useMangaProgress(manga);

  // Translate library states for badges
  const getStatusBadge = () => {
    if (!libraryEntry) return null;
    switch (libraryEntry.status) {
      case "reading":
        return { text: "Reading", bg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
      case "completed":
        return { text: "Completed", bg: "bg-blue-500/20 text-blue-300 border-blue-500/30" };
      case "planned":
        return { text: "Plan to Read", bg: "bg-amber-500/20 text-amber-300 border-amber-500/30" };
      case "favorite":
        return { text: "Favorite ❤️", bg: "bg-pink-500/20 text-pink-300 border-pink-500/30" };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div
      onClick={onClick}
      id={`manga-card-${manga.id}`}
      className="group relative flex flex-col bg-stone-900 border border-stone-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/5 hover:-translate-y-1"
    >
      {/* Popularity ribbon tag */}
      {manga.popularRank <= 2 && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-amber-500 text-stone-950 text-xs px-2.5 py-0.5 rounded-full font-bold shadow-md">
          <Flame className="w-3 h-3 fill-stone-950" />
          RANK #{manga.popularRank}
        </div>
      )}

      {/* Bookmarked quick status badge overlay */}
      {statusBadge && libraryEntry?.status !== "favorite" && (
        <div className="absolute top-3 right-12 z-10 text-xs px-2 py-0.5 rounded-md border font-medium bg-stone-900/90 backdrop-blur-md shadow-md animate-fade-in border-stone-800">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-stone-300 font-mono text-[10px] tracking-tight uppercase">{statusBadge.text}</span>
          </span>
        </div>
      )}

      {/* Favorite/Heart Circle glass toggle button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (onToggleFavorite) {
            onToggleFavorite(manga.id);
          }
        }}
        id={`manga-card-fav-${manga.id}`}
        className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-stone-900/95 hover:bg-stone-850 border border-stone-800 hover:border-rose-500/40 text-stone-400 hover:text-rose-500 active:scale-90 transition-all shadow-md backdrop-blur-md cursor-pointer"
        title={libraryEntry?.status === "favorite" ? "Remove from Favorites" : "Add to Favorites"}
      >
        <Heart className={`w-3.5 h-3.5 transition-all duration-300 ${libraryEntry?.status === "favorite" ? "text-rose-500 fill-rose-500 scale-110" : ""}`} />
      </button>

      {/* Visual cover ratio container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-950">
        <MangaCoverSVG id={manga.coverUrl === "custom" ? "custom" : manga.id} title={manga.title} coverUrl={manga.coverUrl} />
        
        {/* Subtle hover zoom overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />
        
        {/* Quick action helper overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 bg-gradient-to-t from-black/90 to-transparent">
          <button className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-lg transition-colors shadow">
            <Eye className="w-3.5 h-3.5" />
            READ CHAPTERS
          </button>
        </div>
      </div>

      {/* Info elements with staggered typography sizes */}
      <div className="flex-1 flex flex-col p-4">
        {/* Genres tag pill row */}
        <div className="flex flex-wrap gap-1 mb-2.5">
          {manga.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="px-2 py-0.5 bg-stone-850 text-stone-400 border border-stone-800 text-[10px] font-medium rounded"
            >
              {genre}
            </span>
          ))}
        </div>

        <h3 className="text-sm font-semibold text-stone-100 group-hover:text-amber-500 transition-colors line-clamp-1">
          {manga.title}
        </h3>
        
        <p className="text-[11px] text-stone-500 font-mono mb-3 line-clamp-1">
          By {manga.author}
        </p>

        {progress.pagesRead > 0 && (
          <div className="mb-3 mt-1 bg-stone-950/65 border border-stone-850/50 p-2 rounded-lg text-stone-300">
            <div className="flex justify-between items-center text-[10px] font-mono mb-1">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span>{progress.pagesRead}/{progress.totalPages} pgs</span>
              </span>
              <span className="font-bold text-amber-400">{progress.percentage}%</span>
            </div>
            <div className="w-full bg-stone-900 h-1 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer info containing rating, status, year */}
        <div className="mt-auto pt-2 border-t border-stone-850/60 flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center gap-1 font-mono text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
            <span className="font-semibold">{manga.rating.toFixed(1)}</span>
          </div>

          <span className="text-[11px] text-stone-500">
            {manga.releaseYear} • {manga.status}
          </span>
        </div>
      </div>
    </div>
  );
}
