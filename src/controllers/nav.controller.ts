// Fejléc: menü aktív állapota, összesítő számláló, értesítések.
namespace ReadingApp.Controllers {
  import BookStore = Services.BookStore;
  import NotifyService = Services.NotifyService;

  export class NavController {
    static $inject = ['$scope', '$location', 'bookStore', 'notify'];

    finished = 0;
    count = 0;

    constructor(
      $scope: ng.IScope,
      private $location: ng.ILocationService,
      private bookStore: BookStore,
      public notify: NotifyService,
    ) {
      $scope.$watch(
        () => this.bookStore.version,
        () => this.refresh(),
      );
    }

    isActive(path: string): boolean {
      return this.$location.path().indexOf(path) === 0;
    }

    private refresh(): void {
      const totals = Calc.computeTotals(this.bookStore.all());
      this.finished = totals.finished;
      this.count = totals.count;
    }
  }
}
