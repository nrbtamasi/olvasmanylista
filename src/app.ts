// Az AngularJS modul regisztrációja és az útvonalak (ngRoute).
namespace ReadingApp {
  routeConfig.$inject = ['$routeProvider'];
  function routeConfig($routeProvider: ng.route.IRouteProvider): void {
    // Minden oldal csak a lista betöltése után jelenik meg.
    const resolve = { books: ['bookStore', (store: Services.BookStore) => store.load()] };

    const formRoute: ng.route.IRoute = {
      templateUrl: 'views/form.html',
      controller: 'FormController',
      controllerAs: 'vm',
      resolve,
    };

    $routeProvider
      .when('/lista', { templateUrl: 'views/list.html', controller: 'ListController', controllerAs: 'vm', resolve })
      .when('/uj', formRoute)
      .when('/szerkeszt/:id', formRoute)
      .when('/statisztika', {
        templateUrl: 'views/stats.html',
        controller: 'StatsController',
        controllerAs: 'vm',
        resolve,
      })
      .otherwise({ redirectTo: '/lista' });
  }

  angular
    .module('readingApp', ['ngRoute'])
    .config(routeConfig)
    .service('notify', Services.NotifyService)
    .service('bookStore', Services.BookStore)
    .controller('NavController', Controllers.NavController)
    .controller('ListController', Controllers.ListController)
    .controller('FormController', Controllers.FormController)
    .controller('StatsController', Controllers.StatsController);
}
