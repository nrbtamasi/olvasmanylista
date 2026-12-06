// Statisztika oldal: összesítések, műfaj szerinti bontás, olvasási idő becslés.
namespace ReadingApp.Controllers {
  import GenreStat = Models.GenreStat;
  import Totals = Models.Totals;
  import BookStore = Services.BookStore;
  import NotifyService = Services.NotifyService;

  export class StatsController {
    static $inject = ['$window', 'bookStore', 'notify'];

    pagesPerHour = '30';
    totals!: Totals;
    byGenre: GenreStat[] = [];
    estimate = '—';
    speedInvalid = false;

    constructor(
      private $window: ng.IWindowService,
      private bookStore: BookStore,
      private notify: NotifyService,
    ) {
      this.refresh();
    }

    refresh(): void {
      const books = this.bookStore.all();
      this.totals = Calc.computeTotals(books);
      this.byGenre = Calc.groupByGenre(books, this.bookStore.genres);
      this.recalculateEstimate();
    }

    /** Az olvasási sebesség mező minden változásánál fut. */
    recalculateEstimate(): void {
      const hours = Calc.estimateHours(this.totals.remainingPages, this.pagesPerHour);
      this.speedInvalid = hours === null;
      this.estimate = Calc.describeDuration(hours);
    }

    clearAll(): void {
      if (this.$window.confirm('Biztosan törlöd az összes könyvet?')) {
        this.bookStore.clear();
        this.refresh();
        this.notify.show('A lista kiürítve.', 'warning');
      }
    }

    restoreSample(): void {
      this.bookStore.resetToSample().then(() => {
        this.refresh();
        this.notify.show('Mintaadatok visszaállítva.', 'info');
      });
    }
  }
}
