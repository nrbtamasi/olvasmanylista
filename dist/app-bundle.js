"use strict";
// Számítások: minden származtatott érték itt készül, a sablon csak az eredményt jeleníti meg.
var ReadingApp;
(function (ReadingApp) {
    var Calc;
    (function (Calc) {
        const STATUS_META = {
            todo: { label: 'Várólistán', badge: 'text-bg-secondary' },
            reading: { label: 'Olvasom', badge: 'text-bg-warning' },
            done: { label: 'Kész', badge: 'text-bg-success' },
        };
        const FALLBACK_COLOR = '#adb5bd';
        /** Bármilyen bemenetből számot csinál; üres, „abc”, NaN, Infinity esetén null. */
        function toNumber(value) {
            if (typeof value === 'number') {
                return isFinite(value) ? value : null;
            }
            if (typeof value !== 'string') {
                return null;
            }
            const text = value.trim().replace(',', '.');
            if (!/^-?\d+(\.\d+)?$/.test(text)) {
                return null;
            }
            return Number(text);
        }
        Calc.toNumber = toNumber;
        /** Nemnegatív egész szám vagy null (negatív és nem szám bemenetre). */
        function toNonNegativeInt(value) {
            const n = toNumber(value);
            return n === null || n < 0 ? null : Math.floor(n);
        }
        Calc.toNonNegativeInt = toNonNegativeInt;
        /** Szövegmező biztonságos olvasása (undefined/null → üres string), szóközök levágásával. */
        function textOf(value) {
            return value === null || value === undefined ? '' : String(value).trim();
        }
        Calc.textOf = textOf;
        function clamp(value, min, max) {
            return Math.min(Math.max(value, min), max);
        }
        Calc.clamp = clamp;
        function progressPercent(pages, pagesRead) {
            if (!(pages > 0)) {
                return 0;
            }
            return Math.round((clamp(pagesRead, 0, pages) / pages) * 100);
        }
        Calc.progressPercent = progressPercent;
        function statusOf(pages, pagesRead) {
            if (pages > 0 && pagesRead >= pages) {
                return 'done';
            }
            return pagesRead > 0 ? 'reading' : 'todo';
        }
        Calc.statusOf = statusOf;
        function statusLabel(status) {
            return STATUS_META[status].label;
        }
        Calc.statusLabel = statusLabel;
        function progressBarClass(percent) {
            if (percent >= 100) {
                return 'bg-success';
            }
            return percent >= 34 ? 'bg-info' : 'bg-danger';
        }
        Calc.progressBarClass = progressBarClass;
        /** „Szabó Magda” → „SM”, „J. R. R. Tolkien” → „JT”, üres → „?”. */
        function toInitials(name) {
            const words = String(name !== null && name !== void 0 ? name : '')
                .split(/\s+/)
                .map((w) => w.replace(/[^\p{L}]/gu, ''))
                .filter((w) => w.length > 0);
            if (words.length === 0) {
                return '?';
            }
            const first = words[0].charAt(0);
            const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
            return (first + last).toLocaleUpperCase('hu-HU');
        }
        Calc.toInitials = toInitials;
        function ratingStars(rating) {
            var _a;
            const r = clamp((_a = toNonNegativeInt(rating)) !== null && _a !== void 0 ? _a : 0, 0, 5);
            return '★'.repeat(r) + '☆'.repeat(5 - r);
        }
        Calc.ratingStars = ratingStars;
        function bookView(book, genre) {
            const status = statusOf(book.pages, book.pagesRead);
            const percent = progressPercent(book.pages, book.pagesRead);
            return {
                book,
                genre,
                status,
                statusLabel: STATUS_META[status].label,
                badgeClass: STATUS_META[status].badge,
                percent,
                barClass: progressBarClass(percent),
                initials: toInitials(book.author),
                stars: ratingStars(book.rating),
                isDone: status === 'done',
            };
        }
        Calc.bookView = bookView;
        /** Élő előnézet az űrlaphoz – hibás számokat is stabilan kezel. */
        function previewOf(draft) {
            var _a, _b;
            const pages = (_a = toNonNegativeInt(draft.pages)) !== null && _a !== void 0 ? _a : 0;
            const pagesRead = clamp((_b = toNonNegativeInt(draft.pagesRead)) !== null && _b !== void 0 ? _b : 0, 0, pages);
            const status = statusOf(pages, pagesRead);
            const percent = progressPercent(pages, pagesRead);
            return {
                title: textOf(draft.title) || 'Könyv címe',
                author: textOf(draft.author) || 'Szerző neve',
                titleLength: textOf(draft.title).length,
                initials: toInitials(draft.author),
                color: draft.genre ? draft.genre.color : FALLBACK_COLOR,
                genreName: draft.genre ? draft.genre.name : 'Nincs műfaj',
                statusLabel: STATUS_META[status].label,
                badgeClass: STATUS_META[status].badge,
                percent,
                barClass: progressBarClass(percent),
                remainingPages: pages - pagesRead,
                stars: ratingStars(draft.rating),
            };
        }
        Calc.previewOf = previewOf;
        function computeTotals(books) {
            const totals = {
                count: books.length,
                finished: 0,
                reading: 0,
                todo: 0,
                totalPages: 0,
                readPages: 0,
                remainingPages: 0,
                overallPercent: 0,
                averageRating: null,
            };
            let ratingSum = 0;
            let ratedCount = 0;
            books.forEach((b) => {
                const status = statusOf(b.pages, b.pagesRead);
                if (status === 'done')
                    totals.finished++;
                else if (status === 'reading')
                    totals.reading++;
                else
                    totals.todo++;
                totals.totalPages += b.pages;
                totals.readPages += clamp(b.pagesRead, 0, b.pages);
                if (b.rating > 0) {
                    ratingSum += b.rating;
                    ratedCount++;
                }
            });
            totals.remainingPages = totals.totalPages - totals.readPages;
            totals.overallPercent = progressPercent(totals.totalPages, totals.readPages);
            totals.averageRating = ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null;
            return totals;
        }
        Calc.computeTotals = computeTotals;
        function groupByGenre(books, genres) {
            const totalPages = books.reduce((sum, b) => sum + b.pages, 0);
            return genres
                .map((genre) => {
                const own = books.filter((b) => b.genreId === genre.id);
                const pages = own.reduce((sum, b) => sum + b.pages, 0);
                return { genre, count: own.length, pages, share: progressPercent(totalPages, pages) };
            })
                .filter((s) => s.count > 0)
                .sort((a, b) => b.pages - a.pages);
        }
        Calc.groupByGenre = groupByGenre;
        /** Hátralévő olvasási idő órában; érvénytelen sebességnél (üres, ≤ 0, „abc”) null. */
        function estimateHours(remainingPages, pagesPerHour) {
            const speed = toNumber(pagesPerHour);
            if (speed === null || speed <= 0) {
                return null;
            }
            return Math.max(remainingPages, 0) / speed;
        }
        Calc.estimateHours = estimateHours;
        function describeDuration(hours) {
            if (hours === null) {
                return '—';
            }
            const totalMinutes = Math.round(hours * 60);
            const h = Math.floor(totalMinutes / 60);
            const m = totalMinutes % 60;
            if (h === 0) {
                return `${m} perc`;
            }
            return m === 0 ? `${h} óra` : `${h} óra ${m} perc`;
        }
        Calc.describeDuration = describeDuration;
    })(Calc = ReadingApp.Calc || (ReadingApp.Calc = {}));
})(ReadingApp || (ReadingApp = {}));
// Űrlap-ellenőrzés: a sablon csak a hibaüzeneteket jeleníti meg.
var ReadingApp;
(function (ReadingApp) {
    var Validation;
    (function (Validation) {
        Validation.LIMITS = {
            titleMin: 2,
            titleMax: 120,
            authorMin: 3,
            authorMax: 80,
            pagesMax: 10000,
        };
        function isWholeNumber(n) {
            return n !== null && Math.floor(n) === n;
        }
        function validateDraft(draft) {
            const errors = {};
            const title = ReadingApp.Calc.textOf(draft.title);
            const author = ReadingApp.Calc.textOf(draft.author);
            if (title.length === 0) {
                errors.title = 'A cím megadása kötelező.';
            }
            else if (title.length < Validation.LIMITS.titleMin) {
                errors.title = `A cím legalább ${Validation.LIMITS.titleMin} karakter legyen.`;
            }
            else if (title.length > Validation.LIMITS.titleMax) {
                errors.title = `A cím legfeljebb ${Validation.LIMITS.titleMax} karakter lehet.`;
            }
            if (author.length === 0) {
                errors.author = 'A szerző megadása kötelező.';
            }
            else if (author.length < Validation.LIMITS.authorMin) {
                errors.author = `A szerző neve legalább ${Validation.LIMITS.authorMin} karakter legyen.`;
            }
            else if (author.length > Validation.LIMITS.authorMax) {
                errors.author = `A szerző neve legfeljebb ${Validation.LIMITS.authorMax} karakter lehet.`;
            }
            else if (!/\p{L}/u.test(author)) {
                errors.author = 'A szerző neve betűt is tartalmazzon.';
            }
            if (!draft.genre) {
                errors.genre = 'Válassz műfajt.';
            }
            const pages = ReadingApp.Calc.toNumber(draft.pages);
            if (draft.pages === null || draft.pages === undefined || draft.pages === '') {
                errors.pages = 'Az oldalszám megadása kötelező.';
            }
            else if (!isWholeNumber(pages) || pages < 1 || pages > Validation.LIMITS.pagesMax) {
                errors.pages = `Az oldalszám 1 és ${Validation.LIMITS.pagesMax} közötti egész szám legyen.`;
            }
            const emptyRead = draft.pagesRead === null || draft.pagesRead === undefined || draft.pagesRead === '';
            const pagesRead = emptyRead ? 0 : ReadingApp.Calc.toNumber(draft.pagesRead);
            if (!isWholeNumber(pagesRead) || pagesRead < 0) {
                errors.pagesRead = 'Az elolvasott oldalak száma nemnegatív egész szám legyen.';
            }
            else if (!errors.pages && pagesRead > pages) {
                errors.pagesRead = 'Nem olvashattál többet, mint a könyv oldalszáma.';
            }
            const rating = ReadingApp.Calc.toNumber(draft.rating);
            if (!isWholeNumber(rating) || rating < 0 || rating > 5) {
                errors.rating = 'Az értékelés 0 és 5 közötti egész szám.';
            }
            return { valid: Object.keys(errors).length === 0, errors };
        }
        Validation.validateDraft = validateDraft;
        function emptyDraft() {
            return { title: '', author: '', genre: null, pages: null, pagesRead: null, rating: 0 };
        }
        Validation.emptyDraft = emptyDraft;
        function bookToDraft(book, genres) {
            return {
                title: book.title,
                author: book.author,
                genre: genres.find((g) => g.id === book.genreId) || null,
                pages: book.pages,
                pagesRead: book.pagesRead,
                rating: book.rating,
            };
        }
        Validation.bookToDraft = bookToDraft;
        /** Csak ellenőrzött piszkozatból hívható; normalizált könyvadatot ad vissza. */
        function draftToBook(draft) {
            var _a, _b;
            return {
                title: ReadingApp.Calc.textOf(draft.title).replace(/\s+/g, ' '),
                author: ReadingApp.Calc.textOf(draft.author).replace(/\s+/g, ' '),
                genreId: draft.genre.id,
                pages: ReadingApp.Calc.toNonNegativeInt(draft.pages),
                pagesRead: (_a = ReadingApp.Calc.toNonNegativeInt(draft.pagesRead)) !== null && _a !== void 0 ? _a : 0,
                rating: (_b = ReadingApp.Calc.toNonNegativeInt(draft.rating)) !== null && _b !== void 0 ? _b : 0,
            };
        }
        Validation.draftToBook = draftToBook;
    })(Validation = ReadingApp.Validation || (ReadingApp.Validation = {}));
})(ReadingApp || (ReadingApp = {}));
// Valós idejű keresés és rendezés (kis-/nagybetű és ékezet független).
var ReadingApp;
(function (ReadingApp) {
    var Filtering;
    (function (Filtering) {
        Filtering.SORT_OPTIONS = [
            { key: 'title', label: 'Cím szerint (A–Z)' },
            { key: 'author', label: 'Szerző szerint (A–Z)' },
            { key: 'progress', label: 'Haladás szerint (csökkenő)' },
            { key: 'pages', label: 'Oldalszám szerint (csökkenő)' },
        ];
        function normalize(text) {
            return String(text !== null && text !== void 0 ? text : '')
                .normalize('NFD')
                .replace(/[̀-ͯ]/g, '')
                .toLocaleLowerCase('hu-HU')
                .trim();
        }
        Filtering.normalize = normalize;
        function filterBooks(books, query, genreId) {
            const q = normalize(query);
            return books.filter((b) => {
                if (genreId && b.genreId !== genreId) {
                    return false;
                }
                return q === '' || normalize(b.title).includes(q) || normalize(b.author).includes(q);
            });
        }
        Filtering.filterBooks = filterBooks;
        function sortBooks(books, option) {
            const key = option ? option.key : 'title';
            const byText = (a, b) => a.localeCompare(b, 'hu-HU');
            return books.slice().sort((a, b) => {
                switch (key) {
                    case 'author':
                        return byText(a.author, b.author);
                    case 'progress':
                        return ReadingApp.Calc.progressPercent(b.pages, b.pagesRead) - ReadingApp.Calc.progressPercent(a.pages, a.pagesRead);
                    case 'pages':
                        return b.pages - a.pages;
                    default:
                        return byText(a.title, b.title);
                }
            });
        }
        Filtering.sortBooks = sortBooks;
    })(Filtering = ReadingApp.Filtering || (ReadingApp.Filtering = {}));
})(ReadingApp || (ReadingApp = {}));
// Statikus törzsadatok és a betöltött JSON előfeldolgozása.
var ReadingApp;
(function (ReadingApp) {
    var Data;
    (function (Data) {
        Data.GENRES = [
            { id: 'novel', name: 'Regény', color: '#0d6efd' },
            { id: 'scifi', name: 'Sci-fi', color: '#6f42c1' },
            { id: 'fantasy', name: 'Fantasy', color: '#198754' },
            { id: 'crime', name: 'Krimi', color: '#dc3545' },
            { id: 'poetry', name: 'Vers', color: '#20c997' },
            { id: 'nonfiction', name: 'Szakkönyv', color: '#fd7e14' },
        ];
        /** Tartalék adatok arra az esetre, ha az assets/data.json nem tölthető be (pl. file:// alatt). */
        Data.SEED_BOOKS = [
            { id: 1, title: 'Az ajtó', author: 'Szabó Magda', genreId: 'novel', pages: 280, pagesRead: 280, rating: 5 },
            { id: 2, title: 'Alapítvány', author: 'Isaac Asimov', genreId: 'scifi', pages: 304, pagesRead: 120, rating: 4 },
            { id: 3, title: 'A hobbit', author: 'J. R. R. Tolkien', genreId: 'fantasy', pages: 336, pagesRead: 0, rating: 0 },
        ];
        /**
         * Nyers (JSON-ból vagy localStorage-ból érkező) adatok tisztítása:
         * hiányos elemek kiszűrése, számok korlátozása, ismeretlen műfaj pótlása, egyedi azonosítók.
         */
        function preprocess(raw) {
            if (!Array.isArray(raw)) {
                return [];
            }
            const usedIds = new Set();
            const books = [];
            raw.forEach((item) => {
                var _a, _b, _c, _d;
                if (!item || typeof item !== 'object') {
                    return;
                }
                const r = item;
                const title = String((_a = r.title) !== null && _a !== void 0 ? _a : '').trim();
                const author = String((_b = r.author) !== null && _b !== void 0 ? _b : '').trim();
                const pages = ReadingApp.Calc.toNonNegativeInt(r.pages);
                if (!title || !author || !pages) {
                    return;
                }
                const id = ReadingApp.Calc.toNonNegativeInt(r.id);
                const genre = Data.GENRES.find((g) => g.id === r.genreId) || Data.GENRES[0];
                const book = {
                    id: id !== null && id > 0 && !usedIds.has(id) ? id : 0,
                    title,
                    author,
                    genreId: genre.id,
                    pages,
                    pagesRead: ReadingApp.Calc.clamp((_c = ReadingApp.Calc.toNonNegativeInt(r.pagesRead)) !== null && _c !== void 0 ? _c : 0, 0, pages),
                    rating: ReadingApp.Calc.clamp((_d = ReadingApp.Calc.toNonNegativeInt(r.rating)) !== null && _d !== void 0 ? _d : 0, 0, 5),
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
        Data.preprocess = preprocess;
    })(Data = ReadingApp.Data || (ReadingApp.Data = {}));
})(ReadingApp || (ReadingApp = {}));
// Rövid, automatikusan eltűnő visszajelző üzenetek.
var ReadingApp;
(function (ReadingApp) {
    var Services;
    (function (Services) {
        class NotifyService {
            constructor($timeout) {
                this.$timeout = $timeout;
                this.message = null;
                this.type = 'success';
                this.timer = null;
            }
            show(message, type = 'success', durationMs = 3500) {
                this.message = message;
                this.type = type;
                if (this.timer) {
                    this.$timeout.cancel(this.timer);
                }
                this.timer = this.$timeout(() => this.dismiss(), durationMs);
            }
            dismiss() {
                this.message = null;
            }
        }
        NotifyService.$inject = ['$timeout'];
        Services.NotifyService = NotifyService;
    })(Services = ReadingApp.Services || (ReadingApp.Services = {}));
})(ReadingApp || (ReadingApp = {}));
// A könyvlista egyetlen forrása: betöltés (localStorage → JSON → tartalék tömb), módosítás, mentés.
var ReadingApp;
(function (ReadingApp) {
    var Services;
    (function (Services) {
        const STORAGE_KEY = 'readingApp.books.v1';
        const DATA_URL = 'assets/data.json';
        class BookStore {
            constructor($http, $q, $window) {
                this.$http = $http;
                this.$q = $q;
                this.$window = $window;
                this.genres = ReadingApp.Data.GENRES;
                /** Minden változásnál nő – a vezérlők ezt figyelik. */
                this.version = 0;
                this.books = [];
                this.loading = null;
            }
            load() {
                if (!this.loading) {
                    const saved = this.readStorage();
                    const source = saved !== null
                        ? this.$q.resolve(saved)
                        : this.$http.get(DATA_URL).then((response) => ReadingApp.Data.preprocess(response.data), () => ReadingApp.Data.preprocess(ReadingApp.Data.SEED_BOOKS));
                    this.loading = source.then((books) => {
                        this.books = books;
                        this.changed();
                        return books;
                    });
                }
                return this.loading;
            }
            all() {
                return this.books.map((b) => ({ ...b }));
            }
            find(id) {
                const book = this.books.find((b) => b.id === id);
                return book ? { ...book } : undefined;
            }
            genreById(id) {
                return this.genres.find((g) => g.id === id) || this.genres[0];
            }
            add(data) {
                const nextId = this.books.reduce((max, b) => Math.max(max, b.id), 0) + 1;
                const book = { ...data, id: nextId };
                this.books.push(book);
                this.changed();
                return { ...book };
            }
            update(id, data) {
                const index = this.books.findIndex((b) => b.id === id);
                if (index < 0) {
                    return false;
                }
                this.books[index] = { ...data, id };
                this.changed();
                return true;
            }
            /** Elolvasott oldalak módosítása; az eredmény mindig 0 és az oldalszám közé esik. */
            addPages(id, delta) {
                const book = this.books.find((b) => b.id === id);
                if (!book) {
                    return undefined;
                }
                book.pagesRead = ReadingApp.Calc.clamp(book.pagesRead + delta, 0, book.pages);
                this.changed();
                return { ...book };
            }
            setPagesRead(id, pagesRead) {
                const book = this.books.find((b) => b.id === id);
                if (book) {
                    book.pagesRead = ReadingApp.Calc.clamp(pagesRead, 0, book.pages);
                    this.changed();
                }
            }
            remove(id) {
                this.books = this.books.filter((b) => b.id !== id);
                this.changed();
            }
            clear() {
                this.books = [];
                this.changed();
            }
            /** Mentett állapot törlése és a mintaadatok újratöltése. */
            resetToSample() {
                try {
                    this.$window.localStorage.removeItem(STORAGE_KEY);
                }
                catch (e) {
                    /* a localStorage nem elérhető – nincs mit törölni */
                }
                this.loading = null;
                return this.load();
            }
            changed() {
                this.version++;
                try {
                    this.$window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.books));
                }
                catch (e) {
                    /* privát mód / letiltott tárhely: az alkalmazás mentés nélkül is működik */
                }
            }
            readStorage() {
                try {
                    const text = this.$window.localStorage.getItem(STORAGE_KEY);
                    return text === null ? null : ReadingApp.Data.preprocess(JSON.parse(text));
                }
                catch (e) {
                    return null;
                }
            }
        }
        BookStore.$inject = ['$http', '$q', '$window'];
        Services.BookStore = BookStore;
    })(Services = ReadingApp.Services || (ReadingApp.Services = {}));
})(ReadingApp || (ReadingApp = {}));
// Fejléc: menü aktív állapota, összesítő számláló, értesítések.
var ReadingApp;
(function (ReadingApp) {
    var Controllers;
    (function (Controllers) {
        class NavController {
            constructor($scope, $location, bookStore, notify) {
                this.$location = $location;
                this.bookStore = bookStore;
                this.notify = notify;
                this.finished = 0;
                this.count = 0;
                $scope.$watch(() => this.bookStore.version, () => this.refresh());
            }
            isActive(path) {
                return this.$location.path().indexOf(path) === 0;
            }
            refresh() {
                const totals = ReadingApp.Calc.computeTotals(this.bookStore.all());
                this.finished = totals.finished;
                this.count = totals.count;
            }
        }
        NavController.$inject = ['$scope', '$location', 'bookStore', 'notify'];
        Controllers.NavController = NavController;
    })(Controllers = ReadingApp.Controllers || (ReadingApp.Controllers = {}));
})(ReadingApp || (ReadingApp = {}));
// Lista oldal: keresés, szűrés, rendezés és gyors haladás-frissítés.
var ReadingApp;
(function (ReadingApp) {
    var Controllers;
    (function (Controllers) {
        class ListController {
            constructor($window, bookStore, notify) {
                this.$window = $window;
                this.bookStore = bookStore;
                this.notify = notify;
                this.query = '';
                this.genreFilter = null;
                this.sortOptions = ReadingApp.Filtering.SORT_OPTIONS;
                this.sortBy = ReadingApp.Filtering.SORT_OPTIONS[0];
                this.rows = [];
                this.totalCount = 0;
                this.genres = bookStore.genres;
                this.refresh();
            }
            get isFiltered() {
                return this.query.trim() !== '' || this.genreFilter !== null;
            }
            refresh() {
                const all = this.bookStore.all();
                this.totalCount = all.length;
                this.totals = ReadingApp.Calc.computeTotals(all);
                const visible = ReadingApp.Filtering.sortBooks(ReadingApp.Filtering.filterBooks(all, this.query, this.genreFilter ? this.genreFilter.id : null), this.sortBy);
                this.rows = visible.map((b) => ReadingApp.Calc.bookView(b, this.bookStore.genreById(b.genreId)));
            }
            /** Escape a keresőmezőben ugyanazt teszi, mint a „×” gomb. */
            onSearchKey(event) {
                if (event.key === 'Escape') {
                    this.clearFilters();
                }
            }
            clearFilters() {
                this.query = '';
                this.genreFilter = null;
                this.refresh();
            }
            addPages(row, delta) {
                const updated = this.bookStore.addPages(row.book.id, delta);
                this.refresh();
                if (updated && updated.pagesRead === updated.pages && !row.isDone) {
                    this.notify.show(`Gratulálok, kiolvastad: „${updated.title}”!`);
                }
            }
            toggleDone(row) {
                this.bookStore.setPagesRead(row.book.id, row.isDone ? 0 : row.book.pages);
                this.refresh();
                this.notify.show(row.isDone ? `„${row.book.title}” visszakerült a várólistára.` : `„${row.book.title}” késznek jelölve.`, 'info');
            }
            remove(row) {
                if (this.$window.confirm(`Biztosan törlöd: „${row.book.title}”?`)) {
                    this.bookStore.remove(row.book.id);
                    this.refresh();
                    this.notify.show(`„${row.book.title}” törölve.`, 'warning');
                }
            }
        }
        ListController.$inject = ['$window', 'bookStore', 'notify'];
        Controllers.ListController = ListController;
    })(Controllers = ReadingApp.Controllers || (ReadingApp.Controllers = {}));
})(ReadingApp || (ReadingApp = {}));
// Új könyv felvétele / meglévő szerkesztése élő előnézettel és ellenőrzéssel.
var ReadingApp;
(function (ReadingApp) {
    var Controllers;
    (function (Controllers) {
        class FormController {
            constructor($scope, $routeParams, $location, bookStore, notify) {
                this.$location = $location;
                this.bookStore = bookStore;
                this.notify = notify;
                this.limits = ReadingApp.Validation.LIMITS;
                this.ratingOptions = [0, 1, 2, 3, 4, 5].map((value) => ({
                    value,
                    label: value === 0 ? 'Nincs értékelés' : ReadingApp.Calc.ratingStars(value),
                }));
                this.editingId = null;
                this.genres = bookStore.genres;
                this.draft = ReadingApp.Validation.emptyDraft();
                if ($routeParams.id !== undefined) {
                    const book = bookStore.find(ReadingApp.Calc.toNonNegativeInt($routeParams.id));
                    if (book) {
                        this.editingId = book.id;
                        this.draft = ReadingApp.Validation.bookToDraft(book, this.genres);
                    }
                    else {
                        notify.show('A keresett könyv nem található.', 'danger');
                        $location.path('/lista');
                    }
                }
                // Minden módosításnál újraszámoljuk az ellenőrzést és az előnézetet.
                $scope.$watch(() => this.draft, () => this.revalidate(), true);
            }
            get isEditing() {
                return this.editingId !== null;
            }
            get canSubmit() {
                return !!this.bookForm && this.bookForm.$valid && this.validation.valid;
            }
            /** Hiba csak akkor látszik, ha a mezőt már érintették vagy beküldési kísérlet volt. */
            isInvalid(field) {
                const control = this.bookForm ? this.bookForm[field] : undefined;
                const shown = !!control && (control.$touched || this.bookForm.$submitted);
                return shown && (control.$invalid || !!this.validation.errors[field]);
            }
            isValid(field) {
                const control = this.bookForm ? this.bookForm[field] : undefined;
                return !!control && control.$dirty && !this.isInvalid(field) && !this.validation.errors[field];
            }
            errorFor(field) {
                return this.validation.errors[field] || 'Érvénytelen érték.';
            }
            /** Gombkattintás és Enter (ng-submit) egyaránt ide fut be. */
            submit() {
                this.revalidate();
                if (!this.canSubmit) {
                    this.notify.show('Javítsd a hibás mezőket a mentés előtt.', 'danger');
                    return;
                }
                const data = ReadingApp.Validation.draftToBook(this.draft);
                if (this.editingId !== null) {
                    this.bookStore.update(this.editingId, data);
                    this.notify.show(`„${data.title}” módosítva.`);
                }
                else {
                    this.bookStore.add(data);
                    this.notify.show(`„${data.title}” felkerült a listára.`);
                }
                this.$location.path('/lista');
            }
            resetForm() {
                this.draft = ReadingApp.Validation.emptyDraft();
                if (this.bookForm) {
                    this.bookForm.$setPristine();
                    this.bookForm.$setUntouched();
                }
            }
            revalidate() {
                this.validation = ReadingApp.Validation.validateDraft(this.draft);
                this.preview = ReadingApp.Calc.previewOf(this.draft);
            }
        }
        FormController.$inject = ['$scope', '$routeParams', '$location', 'bookStore', 'notify'];
        Controllers.FormController = FormController;
    })(Controllers = ReadingApp.Controllers || (ReadingApp.Controllers = {}));
})(ReadingApp || (ReadingApp = {}));
// Statisztika oldal: összesítések, műfaj szerinti bontás, olvasási idő becslés.
var ReadingApp;
(function (ReadingApp) {
    var Controllers;
    (function (Controllers) {
        class StatsController {
            constructor($window, bookStore, notify) {
                this.$window = $window;
                this.bookStore = bookStore;
                this.notify = notify;
                this.pagesPerHour = '30';
                this.byGenre = [];
                this.estimate = '—';
                this.speedInvalid = false;
                this.refresh();
            }
            refresh() {
                const books = this.bookStore.all();
                this.totals = ReadingApp.Calc.computeTotals(books);
                this.byGenre = ReadingApp.Calc.groupByGenre(books, this.bookStore.genres);
                this.recalculateEstimate();
            }
            /** Az olvasási sebesség mező minden változásánál fut. */
            recalculateEstimate() {
                const hours = ReadingApp.Calc.estimateHours(this.totals.remainingPages, this.pagesPerHour);
                this.speedInvalid = hours === null;
                this.estimate = ReadingApp.Calc.describeDuration(hours);
            }
            clearAll() {
                if (this.$window.confirm('Biztosan törlöd az összes könyvet?')) {
                    this.bookStore.clear();
                    this.refresh();
                    this.notify.show('A lista kiürítve.', 'warning');
                }
            }
            restoreSample() {
                this.bookStore.resetToSample().then(() => {
                    this.refresh();
                    this.notify.show('Mintaadatok visszaállítva.', 'info');
                });
            }
        }
        StatsController.$inject = ['$window', 'bookStore', 'notify'];
        Controllers.StatsController = StatsController;
    })(Controllers = ReadingApp.Controllers || (ReadingApp.Controllers = {}));
})(ReadingApp || (ReadingApp = {}));
// Az AngularJS modul regisztrációja és az útvonalak (ngRoute).
var ReadingApp;
(function (ReadingApp) {
    routeConfig.$inject = ['$routeProvider'];
    function routeConfig($routeProvider) {
        // Minden oldal csak a lista betöltése után jelenik meg.
        const resolve = { books: ['bookStore', (store) => store.load()] };
        const formRoute = {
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
        .service('notify', ReadingApp.Services.NotifyService)
        .service('bookStore', ReadingApp.Services.BookStore)
        .controller('NavController', ReadingApp.Controllers.NavController)
        .controller('ListController', ReadingApp.Controllers.ListController)
        .controller('FormController', ReadingApp.Controllers.FormController)
        .controller('StatsController', ReadingApp.Controllers.StatsController);
})(ReadingApp || (ReadingApp = {}));
//# sourceMappingURL=app-bundle.js.map