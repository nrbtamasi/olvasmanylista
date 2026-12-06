// Rövid, automatikusan eltűnő visszajelző üzenetek.
namespace ReadingApp.Services {
  export type NotifyType = 'success' | 'info' | 'warning' | 'danger';

  export class NotifyService {
    static $inject = ['$timeout'];

    message: string | null = null;
    type: NotifyType = 'success';
    private timer: ng.IPromise<void> | null = null;

    constructor(private $timeout: ng.ITimeoutService) {}

    show(message: string, type: NotifyType = 'success', durationMs = 3500): void {
      this.message = message;
      this.type = type;
      if (this.timer) {
        this.$timeout.cancel(this.timer);
      }
      this.timer = this.$timeout(() => this.dismiss(), durationMs);
    }

    dismiss(): void {
      this.message = null;
    }
  }
}
