// Új könyv felvétele / meglévő szerkesztése élő előnézettel és ellenőrzéssel.
namespace ReadingApp.Controllers {
  import BookDraft = Models.BookDraft;
  import Genre = Models.Genre;
  import Field = Validation.Field;
  import ValidationResult = Validation.ValidationResult;
  import BookStore = Services.BookStore;
  import NotifyService = Services.NotifyService;

  export class FormController {
    static $inject = ['$scope', '$routeParams', '$location', 'bookStore', 'notify'];

    readonly limits = Validation.LIMITS;
    readonly ratingOptions = [0, 1, 2, 3, 4, 5].map((value) => ({
      value,
      label: value === 0 ? 'Nincs értékelés' : Calc.ratingStars(value),
    }));

    genres: Genre[];
    editingId: number | null = null;
    draft: BookDraft;
    validation!: ValidationResult;
    preview!: ReturnType<typeof Calc.previewOf>;
    /** A sablon `name="vm.bookForm"` attribútuma tölti ki. */
    bookForm?: ng.IFormController;

    constructor(
      $scope: ng.IScope,
      $routeParams: ng.route.IRouteParamsService,
      private $location: ng.ILocationService,
      private bookStore: BookStore,
      private notify: NotifyService,
    ) {
      this.genres = bookStore.genres;
      this.draft = Validation.emptyDraft();

      if ($routeParams.id !== undefined) {
        const book = bookStore.find(Calc.toNonNegativeInt($routeParams.id));
        if (book) {
          this.editingId = book.id;
          this.draft = Validation.bookToDraft(book, this.genres);
        } else {
          notify.show('A keresett könyv nem található.', 'danger');
          $location.path('/lista');
        }
      }

      // Minden módosításnál újraszámoljuk az ellenőrzést és az előnézetet.
      $scope.$watch(
        () => this.draft,
        () => this.revalidate(),
        true,
      );
    }

    get isEditing(): boolean {
      return this.editingId !== null;
    }

    get canSubmit(): boolean {
      return !!this.bookForm && this.bookForm.$valid && this.validation.valid;
    }

    /** Hiba csak akkor látszik, ha a mezőt már érintették vagy beküldési kísérlet volt. */
    isInvalid(field: Field): boolean {
      const control = this.bookForm ? (this.bookForm[field] as ng.INgModelController | undefined) : undefined;
      const shown = !!control && (control.$touched || this.bookForm!.$submitted);
      return shown && (control!.$invalid || !!this.validation.errors[field]);
    }

    isValid(field: Field): boolean {
      const control = this.bookForm ? (this.bookForm[field] as ng.INgModelController | undefined) : undefined;
      return !!control && control.$dirty && !this.isInvalid(field) && !this.validation.errors[field];
    }

    errorFor(field: Field): string {
      return this.validation.errors[field] || 'Érvénytelen érték.';
    }

    /** Gombkattintás és Enter (ng-submit) egyaránt ide fut be. */
    submit(): void {
      this.revalidate();
      if (!this.canSubmit) {
        this.notify.show('Javítsd a hibás mezőket a mentés előtt.', 'danger');
        return;
      }
      const data = Validation.draftToBook(this.draft);
      if (this.editingId !== null) {
        this.bookStore.update(this.editingId, data);
        this.notify.show(`„${data.title}” módosítva.`);
      } else {
        this.bookStore.add(data);
        this.notify.show(`„${data.title}” felkerült a listára.`);
      }
      this.$location.path('/lista');
    }

    resetForm(): void {
      this.draft = Validation.emptyDraft();
      if (this.bookForm) {
        this.bookForm.$setPristine();
        this.bookForm.$setUntouched();
      }
    }

    private revalidate(): void {
      this.validation = Validation.validateDraft(this.draft);
      this.preview = Calc.previewOf(this.draft);
    }
  }
}
