// A könyvlista egyetlen forrása: betöltés (localStorage → JSON → tartalék tömb), módosítás, mentés.
namespace ReadingApp.Services {
  import Book = Models.Book;
  import Genre = Models.Genre;

  const STORAGE_KEY = 'readingApp.books.v1';
  const DATA_URL = 'assets/data.json';

  export class BookStore {
    static $inject = ['$http', '$q', '$window'];

    readonly genres: Genre[] = Data.GENRES;
    /** Minden változásnál nő – a vezérlők ezt figyelik. */
    version = 0;

    private books: Book[] = [];
    private loading: ng.IPromise<Book[]> | null = null;

    constructor(
      private $http: ng.IHttpService,
      private $q: ng.IQService,
      private $window: ng.IWindowService,
    ) {}

    load(): ng.IPromise<Book[]> {
      if (!this.loading) {
        const saved = this.readStorage();
        const source: ng.IPromise<Book[]> =
          saved !== null
            ? this.$q.resolve(saved)
            : this.$http.get<unknown>(DATA_URL).then(
                (response) => Data.preprocess(response.data),
                () => Data.preprocess(Data.SEED_BOOKS),
              );
        this.loading = source.then((books) => {
          this.books = books;
          this.changed();
          return books;
        });
      }
      return this.loading;
    }

    all(): Book[] {
      return this.books.map((b) => ({ ...b }));
    }

    find(id: number | null): Book | undefined {
      const book = this.books.find((b) => b.id === id);
      return book ? { ...book } : undefined;
    }

    genreById(id: string): Genre {
      return this.genres.find((g) => g.id === id) || this.genres[0];
    }

    add(data: Omit<Book, 'id'>): Book {
      const nextId = this.books.reduce((max, b) => Math.max(max, b.id), 0) + 1;
      const book: Book = { ...data, id: nextId };
      this.books.push(book);
      this.changed();
      return { ...book };
    }

    update(id: number, data: Omit<Book, 'id'>): boolean {
      const index = this.books.findIndex((b) => b.id === id);
      if (index < 0) {
        return false;
      }
      this.books[index] = { ...data, id };
      this.changed();
      return true;
    }

    /** Elolvasott oldalak módosítása; az eredmény mindig 0 és az oldalszám közé esik. */
    addPages(id: number, delta: number): Book | undefined {
      const book = this.books.find((b) => b.id === id);
      if (!book) {
        return undefined;
      }
      book.pagesRead = Calc.clamp(book.pagesRead + delta, 0, book.pages);
      this.changed();
      return { ...book };
    }

    setPagesRead(id: number, pagesRead: number): void {
      const book = this.books.find((b) => b.id === id);
      if (book) {
        book.pagesRead = Calc.clamp(pagesRead, 0, book.pages);
        this.changed();
      }
    }

    remove(id: number): void {
      this.books = this.books.filter((b) => b.id !== id);
      this.changed();
    }

    clear(): void {
      this.books = [];
      this.changed();
    }

    /** Mentett állapot törlése és a mintaadatok újratöltése. */
    resetToSample(): ng.IPromise<Book[]> {
      try {
        this.$window.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        /* a localStorage nem elérhető – nincs mit törölni */
      }
      this.loading = null;
      return this.load();
    }

    private changed(): void {
      this.version++;
      try {
        this.$window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.books));
      } catch (e) {
        /* privát mód / letiltott tárhely: az alkalmazás mentés nélkül is működik */
      }
    }

    private readStorage(): Book[] | null {
      try {
        const text = this.$window.localStorage.getItem(STORAGE_KEY);
        return text === null ? null : Data.preprocess(JSON.parse(text));
      } catch (e) {
        return null;
      }
    }
  }
}
