// Lista oldal: keresés, szűrés, rendezés és gyors haladás-frissítés.
namespace ReadingApp.Controllers {
  import BookView = Models.BookView;
  import Genre = Models.Genre;
  import Totals = Models.Totals;
  import SortOption = Filtering.SortOption;
  import BookStore = Services.BookStore;
  import NotifyService = Services.NotifyService;

  export class ListController {
    static $inject = ['$window', 'bookStore', 'notify'];

    query = '';
    genreFilter: Genre | null = null;
    sortOptions = Filtering.SORT_OPTIONS;
    sortBy: SortOption = Filtering.SORT_OPTIONS[0];
    genres: Genre[];

    rows: BookView[] = [];
    totalCount = 0;
    totals!: Totals;

    constructor(
      private $window: ng.IWindowService,
      private bookStore: BookStore,
      private notify: NotifyService,
    ) {
      this.genres = bookStore.genres;
      this.refresh();
    }

    get isFiltered(): boolean {
      return this.query.trim() !== '' || this.genreFilter !== null;
    }

    refresh(): void {
      const all = this.bookStore.all();
      this.totalCount = all.length;
      this.totals = Calc.computeTotals(all);
      const visible = Filtering.sortBooks(
        Filtering.filterBooks(all, this.query, this.genreFilter ? this.genreFilter.id : null),
        this.sortBy,
      );
      this.rows = visible.map((b) => Calc.bookView(b, this.bookStore.genreById(b.genreId)));
    }

    /** Escape a keresőmezőben ugyanazt teszi, mint a „×” gomb. */
    onSearchKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        this.clearFilters();
      }
    }

    clearFilters(): void {
      this.query = '';
      this.genreFilter = null;
      this.refresh();
    }

    addPages(row: BookView, delta: number): void {
      const updated = this.bookStore.addPages(row.book.id, delta);
      this.refresh();
      if (updated && updated.pagesRead === updated.pages && !row.isDone) {
        this.notify.show(`Gratulálok, kiolvastad: „${updated.title}”!`);
      }
    }

    toggleDone(row: BookView): void {
      this.bookStore.setPagesRead(row.book.id, row.isDone ? 0 : row.book.pages);
      this.refresh();
      this.notify.show(
        row.isDone ? `„${row.book.title}” visszakerült a várólistára.` : `„${row.book.title}” késznek jelölve.`,
        'info',
      );
    }

    remove(row: BookView): void {
      if (this.$window.confirm(`Biztosan törlöd: „${row.book.title}”?`)) {
        this.bookStore.remove(row.book.id);
        this.refresh();
        this.notify.show(`„${row.book.title}” törölve.`, 'warning');
      }
    }
  }
}
