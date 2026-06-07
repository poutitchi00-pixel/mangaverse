export interface MangaPanel {
  id: string;
  type: "action" | "scenery" | "portrait" | "fight" | "climax";
  imageDescription: string;
  characterPose?: string;
  dialogue?: string[];
  soundEffect?: string;
  composition?: "speed-lines" | "zoom" | "wide" | "explosion" | "grid-corner" | "portrait-tall";
}

export interface MangaPage {
  pageNumber: number;
  layout: "grid-3" | "focus-single" | "diagonal-split" | "action-heavy" | "image-only";
  panels: MangaPanel[];
  imageUrl?: string;
}

export interface Chapter {
  id: string;
  title: string;
  chapterNumber: number;
  pages: MangaPage[];
}

export interface Manga {
  id: string;
  title: string;
  originalTitle: string;
  author: string;
  artist: string;
  coverUrl: string;
  bannerColor: string;
  synopsis: string;
  rating: number;
  status: "Ongoing" | "Completed";
  genres: string[];
  releaseYear: number;
  popularRank: number;
  chapters: Chapter[];
}

export interface ReadingHistoryItem {
  mangaId: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  timestamp: number;
  progressPage: number;
  totalPages: number;
}

export interface LibraryItem {
  mangaId: string;
  status: "reading" | "completed" | "planned" | "favorite";
  addedAt: number;
  rating?: number;
  notes?: string;
}

export interface UserStats {
  chaptersRead: number;
  totalPagesScrolled: number;
  minutesSpent: number;
  preferredGenre: string;
}

export interface GeneratedMangaChapter {
  id: string;
  mangaId: string;
  title: string;
  prompt: string;
  createdAt: number;
  chapterNumber: number;
  pages: MangaPage[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  timestamp: string;
  room: string;
  isSystem?: boolean;
}

