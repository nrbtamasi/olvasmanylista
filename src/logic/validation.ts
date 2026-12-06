// Űrlap-ellenőrzés: a sablon csak a hibaüzeneteket jeleníti meg.
namespace ReadingApp.Validation {
  import Book = Models.Book;
  import BookDraft = Models.BookDraft;
  import Genre = Models.Genre;

  export const LIMITS = {
    titleMin: 2,
    titleMax: 120,
    authorMin: 3,
    authorMax: 80,
    pagesMax: 10000,
  };

  export type Field = 'title' | 'author' | 'genre' | 'pages' | 'pagesRead' | 'rating';

  export interface ValidationResult {
    valid: boolean;
    errors: { [field in Field]?: string };
  }

  function isWholeNumber(n: number | null): n is number {
    return n !== null && Math.floor(n) === n;
  }

  export function validateDraft(draft: BookDraft): ValidationResult {
    const errors: ValidationResult['errors'] = {};
    const title = Calc.textOf(draft.title);
    const author = Calc.textOf(draft.author);

    if (title.length === 0) {
      errors.title = 'A cím megadása kötelező.';
    } else if (title.length < LIMITS.titleMin) {
      errors.title = `A cím legalább ${LIMITS.titleMin} karakter legyen.`;
    } else if (title.length > LIMITS.titleMax) {
      errors.title = `A cím legfeljebb ${LIMITS.titleMax} karakter lehet.`;
    }

    if (author.length === 0) {
      errors.author = 'A szerző megadása kötelező.';
    } else if (author.length < LIMITS.authorMin) {
      errors.author = `A szerző neve legalább ${LIMITS.authorMin} karakter legyen.`;
    } else if (author.length > LIMITS.authorMax) {
      errors.author = `A szerző neve legfeljebb ${LIMITS.authorMax} karakter lehet.`;
    } else if (!/\p{L}/u.test(author)) {
      errors.author = 'A szerző neve betűt is tartalmazzon.';
    }

    if (!draft.genre) {
      errors.genre = 'Válassz műfajt.';
    }

    const pages = Calc.toNumber(draft.pages);
    if (draft.pages === null || draft.pages === undefined || draft.pages === '') {
      errors.pages = 'Az oldalszám megadása kötelező.';
    } else if (!isWholeNumber(pages) || pages < 1 || pages > LIMITS.pagesMax) {
      errors.pages = `Az oldalszám 1 és ${LIMITS.pagesMax} közötti egész szám legyen.`;
    }

    const emptyRead = draft.pagesRead === null || draft.pagesRead === undefined || draft.pagesRead === '';
    const pagesRead = emptyRead ? 0 : Calc.toNumber(draft.pagesRead);
    if (!isWholeNumber(pagesRead) || pagesRead < 0) {
      errors.pagesRead = 'Az elolvasott oldalak száma nemnegatív egész szám legyen.';
    } else if (!errors.pages && pagesRead > (pages as number)) {
      errors.pagesRead = 'Nem olvashattál többet, mint a könyv oldalszáma.';
    }

    const rating = Calc.toNumber(draft.rating);
    if (!isWholeNumber(rating) || rating < 0 || rating > 5) {
      errors.rating = 'Az értékelés 0 és 5 közötti egész szám.';
    }

    return { valid: Object.keys(errors).length === 0, errors };
  }

  export function emptyDraft(): BookDraft {
    return { title: '', author: '', genre: null, pages: null, pagesRead: null, rating: 0 };
  }

  export function bookToDraft(book: Book, genres: Genre[]): BookDraft {
    return {
      title: book.title,
      author: book.author,
      genre: genres.find((g) => g.id === book.genreId) || null,
      pages: book.pages,
      pagesRead: book.pagesRead,
      rating: book.rating,
    };
  }

  /** Csak ellenőrzött piszkozatból hívható; normalizált könyvadatot ad vissza. */
  export function draftToBook(draft: BookDraft): Omit<Book, 'id'> {
    return {
      title: Calc.textOf(draft.title).replace(/\s+/g, ' '),
      author: Calc.textOf(draft.author).replace(/\s+/g, ' '),
      genreId: (draft.genre as Genre).id,
      pages: Calc.toNonNegativeInt(draft.pages) as number,
      pagesRead: Calc.toNonNegativeInt(draft.pagesRead) ?? 0,
      rating: Calc.toNonNegativeInt(draft.rating) ?? 0,
    };
  }
}
