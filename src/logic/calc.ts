// Számítások: minden származtatott érték itt készül, a sablon csak az eredményt jeleníti meg.
namespace ReadingApp.Calc {
  import Book = Models.Book;
  import BookDraft = Models.BookDraft;
  import BookStatus = Models.BookStatus;
  import BookView = Models.BookView;
  import Genre = Models.Genre;
  import GenreStat = Models.GenreStat;
  import Totals = Models.Totals;

  const STATUS_META: { [key in BookStatus]: { label: string; badge: string } } = {
    todo: { label: 'Várólistán', badge: 'text-bg-secondary' },
    reading: { label: 'Olvasom', badge: 'text-bg-warning' },
    done: { label: 'Kész', badge: 'text-bg-success' },
  };

  const FALLBACK_COLOR = '#adb5bd';

  /** Bármilyen bemenetből számot csinál; üres, „abc”, NaN, Infinity esetén null. */
  export function toNumber(value: unknown): number | null {
    if (typeof value === 'number') {
      return isFinite(value) ? value : null;
    }
    if (typeof value !== 'string') {
      return null;
    }
    const text = value.trim().replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(text)) {
      return null;
    }
    return Number(text);
  }

  /** Nemnegatív egész szám vagy null (negatív és nem szám bemenetre). */
  export function toNonNegativeInt(value: unknown): number | null {
    const n = toNumber(value);
    return n === null || n < 0 ? null : Math.floor(n);
  }

  /** Szövegmező biztonságos olvasása (undefined/null → üres string), szóközök levágásával. */
  export function textOf(value: unknown): string {
    return value === null || value === undefined ? '' : String(value).trim();
  }

  export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  export function progressPercent(pages: number, pagesRead: number): number {
    if (!(pages > 0)) {
      return 0;
    }
    return Math.round((clamp(pagesRead, 0, pages) / pages) * 100);
  }

  export function statusOf(pages: number, pagesRead: number): BookStatus {
    if (pages > 0 && pagesRead >= pages) {
      return 'done';
    }
    return pagesRead > 0 ? 'reading' : 'todo';
  }

  export function statusLabel(status: BookStatus): string {
    return STATUS_META[status].label;
  }

  export function progressBarClass(percent: number): string {
    if (percent >= 100) {
      return 'bg-success';
    }
    return percent >= 34 ? 'bg-info' : 'bg-danger';
  }

  /** „Szabó Magda” → „SM”, „J. R. R. Tolkien” → „JT”, üres → „?”. */
  export function toInitials(name: unknown): string {
    const words = String(name ?? '')
      .split(/\s+/)
      .map((w) => w.replace(/[^\p{L}]/gu, ''))
      .filter((w) => w.length > 0);
    if (words.length === 0) {
      return '?';
    }
    const first = words[0].charAt(0);
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
    return (first + last).toLocaleUpperCase('hu-HU');
  }

  export function ratingStars(rating: unknown): string {
    const r = clamp(toNonNegativeInt(rating) ?? 0, 0, 5);
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  export function bookView(book: Book, genre: Genre): BookView {
    const status = statusOf(book.pages, book.pagesRead);
    const percent = progressPercent(book.pages, book.pagesRead);
    return {
      book,
      genre,
      status,
      statusLabel: STATUS_META[status].label,
      badgeClass: STATUS_META[status].badge,
      percent,
      barClass: progressBarClass(percent),
      initials: toInitials(book.author),
      stars: ratingStars(book.rating),
      isDone: status === 'done',
    };
  }

  /** Élő előnézet az űrlaphoz – hibás számokat is stabilan kezel. */
  export function previewOf(draft: BookDraft) {
    const pages = toNonNegativeInt(draft.pages) ?? 0;
    const pagesRead = clamp(toNonNegativeInt(draft.pagesRead) ?? 0, 0, pages);
    const status = statusOf(pages, pagesRead);
    const percent = progressPercent(pages, pagesRead);
    return {
      title: textOf(draft.title) || 'Könyv címe',
      author: textOf(draft.author) || 'Szerző neve',
      titleLength: textOf(draft.title).length,
      initials: toInitials(draft.author),
      color: draft.genre ? draft.genre.color : FALLBACK_COLOR,
      genreName: draft.genre ? draft.genre.name : 'Nincs műfaj',
      statusLabel: STATUS_META[status].label,
      badgeClass: STATUS_META[status].badge,
      percent,
      barClass: progressBarClass(percent),
      remainingPages: pages - pagesRead,
      stars: ratingStars(draft.rating),
    };
  }

  export function computeTotals(books: Book[]): Totals {
    const totals: Totals = {
      count: books.length,
      finished: 0,
      reading: 0,
      todo: 0,
      totalPages: 0,
      readPages: 0,
      remainingPages: 0,
      overallPercent: 0,
      averageRating: null,
    };
    let ratingSum = 0;
    let ratedCount = 0;

    books.forEach((b) => {
      const status = statusOf(b.pages, b.pagesRead);
      if (status === 'done') totals.finished++;
      else if (status === 'reading') totals.reading++;
      else totals.todo++;

      totals.totalPages += b.pages;
      totals.readPages += clamp(b.pagesRead, 0, b.pages);
      if (b.rating > 0) {
        ratingSum += b.rating;
        ratedCount++;
      }
    });

    totals.remainingPages = totals.totalPages - totals.readPages;
    totals.overallPercent = progressPercent(totals.totalPages, totals.readPages);
    totals.averageRating = ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null;
    return totals;
  }

  export function groupByGenre(books: Book[], genres: Genre[]): GenreStat[] {
    const totalPages = books.reduce((sum, b) => sum + b.pages, 0);
    return genres
      .map((genre) => {
        const own = books.filter((b) => b.genreId === genre.id);
        const pages = own.reduce((sum, b) => sum + b.pages, 0);
        return { genre, count: own.length, pages, share: progressPercent(totalPages, pages) };
      })
      .filter((s) => s.count > 0)
      .sort((a, b) => b.pages - a.pages);
  }

  /** Hátralévő olvasási idő órában; érvénytelen sebességnél (üres, ≤ 0, „abc”) null. */
  export function estimateHours(remainingPages: number, pagesPerHour: unknown): number | null {
    const speed = toNumber(pagesPerHour);
    if (speed === null || speed <= 0) {
      return null;
    }
    return Math.max(remainingPages, 0) / speed;
  }

  export function describeDuration(hours: number | null): string {
    if (hours === null) {
      return '—';
    }
    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    if (h === 0) {
      return `${m} perc`;
    }
    return m === 0 ? `${h} óra` : `${h} óra ${m} perc`;
  }
}
