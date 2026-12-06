// Valós idejű keresés és rendezés (kis-/nagybetű és ékezet független).
namespace ReadingApp.Filtering {
  import Book = Models.Book;

  export interface SortOption {
    key: 'title' | 'author' | 'progress' | 'pages';
    label: string;
  }

  export const SORT_OPTIONS: SortOption[] = [
    { key: 'title', label: 'Cím szerint (A–Z)' },
    { key: 'author', label: 'Szerző szerint (A–Z)' },
    { key: 'progress', label: 'Haladás szerint (csökkenő)' },
    { key: 'pages', label: 'Oldalszám szerint (csökkenő)' },
  ];

  export function normalize(text: unknown): string {
    return String(text ?? '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLocaleLowerCase('hu-HU')
      .trim();
  }

  export function filterBooks(books: Book[], query: string, genreId: string | null): Book[] {
    const q = normalize(query);
    return books.filter((b) => {
      if (genreId && b.genreId !== genreId) {
        return false;
      }
      return q === '' || normalize(b.title).includes(q) || normalize(b.author).includes(q);
    });
  }

  export function sortBooks(books: Book[], option: SortOption | null): Book[] {
    const key = option ? option.key : 'title';
    const byText = (a: string, b: string) => a.localeCompare(b, 'hu-HU');
    return books.slice().sort((a, b) => {
      switch (key) {
        case 'author':
          return byText(a.author, b.author);
        case 'progress':
          return Calc.progressPercent(b.pages, b.pagesRead) - Calc.progressPercent(a.pages, a.pagesRead);
        case 'pages':
          return b.pages - a.pages;
        default:
          return byText(a.title, b.title);
      }
    });
  }
}
