// Statikus törzsadatok és a betöltött JSON előfeldolgozása.
namespace ReadingApp.Data {
  import Book = Models.Book;
  import Genre = Models.Genre;

  export const GENRES: Genre[] = [
    { id: 'novel', name: 'Regény', color: '#0d6efd' },
    { id: 'scifi', name: 'Sci-fi', color: '#6f42c1' },
    { id: 'fantasy', name: 'Fantasy', color: '#198754' },
    { id: 'crime', name: 'Krimi', color: '#dc3545' },
    { id: 'poetry', name: 'Vers', color: '#20c997' },
    { id: 'nonfiction', name: 'Szakkönyv', color: '#fd7e14' },
  ];

  /** Tartalék adatok arra az esetre, ha az assets/data.json nem tölthető be (pl. file:// alatt). */
  export const SEED_BOOKS: unknown[] = [
    { id: 1, title: 'Az ajtó', author: 'Szabó Magda', genreId: 'novel', pages: 280, pagesRead: 280, rating: 5 },
    { id: 2, title: 'Alapítvány', author: 'Isaac Asimov', genreId: 'scifi', pages: 304, pagesRead: 120, rating: 4 },
    { id: 3, title: 'A hobbit', author: 'J. R. R. Tolkien', genreId: 'fantasy', pages: 336, pagesRead: 0, rating: 0 },
  ];

  /**
   * Nyers (JSON-ból vagy localStorage-ból érkező) adatok tisztítása:
   * hiányos elemek kiszűrése, számok korlátozása, ismeretlen műfaj pótlása, egyedi azonosítók.
   */
  export function preprocess(raw: unknown): Book[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const usedIds = new Set<number>();
    const books: Book[] = [];

    raw.forEach((item) => {
      if (!item || typeof item !== 'object') {
        return;
      }
      const r = item as { [key: string]: unknown };
      const title = String(r.title ?? '').trim();
      const author = String(r.author ?? '').trim();
      const pages = Calc.toNonNegativeInt(r.pages);
      if (!title || !author || !pages) {
        return;
      }
      const id = Calc.toNonNegativeInt(r.id);
      const genre = GENRES.find((g) => g.id === r.genreId) || GENRES[0];
      const book: Book = {
        id: id !== null && id > 0 && !usedIds.has(id) ? id : 0,
        title,
        author,
        genreId: genre.id,
        pages,
        pagesRead: Calc.clamp(Calc.toNonNegativeInt(r.pagesRead) ?? 0, 0, pages),
        rating: Calc.clamp(Calc.toNonNegativeInt(r.rating) ?? 0, 0, 5),
      };
      if (book.id > 0) {
        usedIds.add(book.id);
      }
      books.push(book);
    });

    let nextId = Math.max(0, ...Array.from(usedIds)) + 1;
    books.forEach((b) => {
      if (b.id === 0) {
        b.id = nextId++;
      }
    });
    return books;
  }
}
