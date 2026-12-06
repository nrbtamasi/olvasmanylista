// Az alkalmazás adattípusai.
namespace ReadingApp.Models {
  export interface Genre {
    id: string;
    name: string;
    color: string;
  }

  export interface Book {
    id: number;
    title: string;
    author: string;
    genreId: string;
    pages: number;
    pagesRead: number;
    /** 0 = nincs értékelve, 1–5 csillag */
    rating: number;
  }

  export type BookStatus = 'todo' | 'reading' | 'done';

  /** Az űrlap nyers (még nem ellenőrzött) állapota. */
  export interface BookDraft {
    title: string;
    author: string;
    genre: Genre | null;
    pages: unknown;
    pagesRead: unknown;
    rating: number;
  }

  /** Egy könyv megjelenítéshez előkészített, számított adatai. */
  export interface BookView {
    book: Book;
    genre: Genre;
    status: BookStatus;
    statusLabel: string;
    badgeClass: string;
    percent: number;
    barClass: string;
    initials: string;
    stars: string;
    isDone: boolean;
  }

  export interface Totals {
    count: number;
    finished: number;
    reading: number;
    todo: number;
    totalPages: number;
    readPages: number;
    remainingPages: number;
    overallPercent: number;
    averageRating: number | null;
  }

  export interface GenreStat {
    genre: Genre;
    count: number;
    pages: number;
    share: number;
  }
}
