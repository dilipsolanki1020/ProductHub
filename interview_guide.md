# Comprehensive Angular Interview Guide (Mid/Senior Level)

This detailed guide compiles advanced Angular interview topics, matching sample Q&As, and direct linkages to the **ProductHub** codebase structure.

---

## 🚀 1. Dependency Injection (DI) & The `inject()` Function

### 💡 Core Concept: Constructor Injection vs. `inject()`
Angular 14+ introduced the `inject()` function to retrieve dependencies inside injection contexts (constructor, field initializers, provider factories).

| Feature | Constructor Injection | `inject()` Function |
|---------|-----------------------|---------------------|
| **Syntax** | `constructor(private svc: MyService) {}` | `readonly svc = inject(MyService);` |
| **Inheritance** | Requires calling `super()` and passing DI tokens. | Child classes inherit field initializers directly with no parent parameters. |
| **Type Safety** | Relies on constructor signatures. | Cleaner declaration, avoids constructor clutter. |
| **Usage Limit** | Anywhere within the class. | Restricted to **Injection Contexts** (initialization phase). |

```typescript
// ProductHub Example: src/app/features/products/product-form/product-form.component.ts
export class ProductFormComponent implements OnInit {
  readonly #fb         = inject(FormBuilder);
  readonly #productSvc = inject(ProductService);
  readonly #route      = inject(ActivatedRoute);
  readonly #router     = inject(Router);
  // ...
}
```

### ❓ Sample Interview Q&A
* **Q: Explain the Dependency Injection hierarchy in Angular.**
  * *A: Angular has two injector hierarchies: **ModuleInjector** (configured via `providedIn: 'root'` or `providers` in bootstrap) and **ElementInjector** (configured via `providers` inside `@Component` metadata). Angular searches upward from the ElementInjector to the Route Injector and finally to the Root ModuleInjector.*
* **Q: When would you configure component-level providers instead of `'root'`?**
  * *A: When you need a separate instance of a service per component instance (e.g., a component-scoped state store that should destroy itself when the component is destroyed).*
* **Q: What resolution flags/modifiers can be used with `inject()`?**
  * *A: You can pass options as a second parameter: `inject(MyService, { optional: true, self: true, skipSelf: true, host: true })`. This replicates the decorator-based flags like `@Optional()` or `@SkipSelf()` programmatically.*
* **Q: How does `inject()` affect unit testing?**
  * *A: Components or classes using `inject()` must be instantiated in an active **Injection Context** (like inside `TestBed` setup). For functional code (like route guards), we wrap them in `TestBed.runInInjectionContext(() => guard())` during testing.*

---

## 🛣️ 2. Lazy Loading, Resolvers & Preloading Strategies

### 💡 Core Concept: Route Optimization
Lazy loading partitions the application bundle into feature chunks, downloading them only on demand. Preloading loads chunks in the background after the initial screen renders.

```typescript
// ProductHub Example: src/app/app.routes.ts
export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.Shell),
    children: [
      {
        path: 'products/:id',
        loadComponent: () => import('./features/products/product-detail/product-detail.component').then(m => m.ProductDetailComponent),
        resolve: { product: productResolver } // Resolver
      }
    ]
  }
];
```

### ⚙️ Why use Resolvers?
Resolvers block navigation transitions until the backend yields critical route data. This prevents empty visual blocks or layout shifting (Cumulative Layout Shift) when detail pages render.

```typescript
// ProductHub Example: src/app/core/resolvers/product.resolver.ts
export const productResolver: ResolveFn<Product> = (route) => {
  const productSvc = inject(ProductService);
  const router     = inject(Router);
  const id         = Number(route.paramMap.get('id'));

  return productSvc.getById(id).pipe(
    catchError(() => {
      router.navigate(['/products']);
      return EMPTY;
    })
  );
};
```

### ❓ Sample Interview Q&A
* **Q: What is `PreloadAllModules`?**
  * *A: It is an Angular preloading strategy configured during router bootstrap. Once the initial application bundle completes loading and the CPU goes idle, Angular pre-fetches all lazy-loaded route bundles in the background. This combines fast initial page speed with instant subsequent transitions.*
* **Q: How does lazy loading differ between Standalone Components and NgModule-based features?**
  * *A: With NgModules, we lazy load using `loadChildren: () => import(...).then(m => m.FeatureModule)`. With Standalone Components, we lazy load individual components directly using `loadComponent: () => import(...).then(m => m.MyComponent)` or use `loadChildren` to load child route configuration lists directly without module wrappers.*
* **Q: What is the difference between `canActivate` and `canActivateChild` guards?**
  * *A: `canActivate` runs once on the target parent route. `canActivateChild` runs every time you navigate into or between nested child routes, which is useful for checking session states on sub-routes.*

---

## ⚡ 3. Performance Optimization Strategies

### 💡 Core Concept: Lightweight & Responsive Execution
* **Zoneless execution**: Eliminates change detection iterations triggered by timeouts, scroll events, or completed HTTP requests. View updates are explicitly triggered by Signal graph changes.
* **Service-Side Caching (`shareReplay`)**: In HTTP services, we cache static listings to prevent redundant backend round-trips.
  ```typescript
  // ProductHub Example: src/app/core/services/product.service.ts
  readonly #categories$ = this.#http.get<Category[]>(`${this.#base}/products/categories`)
    .pipe(
      retry(2),
      tap(cats => this.#store.categories.set(cats)),
      shareReplay(1) // Caches the single HTTP result stream
    );
  ```

* **Q: What does `shareReplay(1)` do under the hood?**
  * *A: It turns an observable stream into a hot multicast stream. The parameter `1` tells it to cache the last emitted value. When subsequent components subscribe, they immediately receive the cached value instead of re-triggering the HTTP query.*
* **Q: How does Zoneless change detection differ from standard ChangeDetectionStrategy.OnPush?**
  * *A: `OnPush` still relies on `zone.js` to trigger a global tick. If a timer fires, `zone.js` triggers change detection. In a Zoneless application, there is no Zone.js. Angular updates components only when a Signal changes or an asynchronous event is registered inside the scheduler.*
* **Q: What are the benefits of configuring `provideHttpClient(withFetch())`?**
  * *A: It configures Angular's HTTP client to use the modern browser standard `fetch` API instead of legacy `XMLHttpRequest` (XHR). This offers performance gains, supports response streaming, and is compatible with Server-Side Rendering (SSR).*
* **Q: What is the purpose of `coalescing` options in Zone change detection config?**
  * *A: Using `provideZoneChangeDetection({ eventCoalescing: true })` groups multiple rapid synchronous browser events (like moves or clicks) within a single microtask queue execution, preventing multiple change detection run cycles.*

---

## 🔄 4. Advanced Component Communication: Signal-Based APIs

### 💡 Core Concept: Modern Inputs/Outputs
In Angular 17.1+, decorator-based inputs and outputs are replaced by type-safe Signal-based functions:

| Traditional Decorator | Signal-based Function | Code Example |
|---|---|---|
| `@Input() value!: string;` | `value = input.required<string>();` | Read as a signal: `this.value()` |
| `@Output() change = new EventEmitter();` | `change = output<string>();` | Triggered as: `this.change.emit(val)` |
| `@Input() / @Output() combo` | `count = model(0);` | Two-way binding signal |

```typescript
// ProductHub Example: src/app/shared/components/pagination/pagination.component.ts
export class PaginationComponent {
  currentPage = input.required<number>();
  pageSize    = input.required<number>();
  total       = input.required<number>();
  pageChange  = output<number>();
  
  // Computeds calculate pages listing reactively
  totalPages = computed(() => Math.ceil(this.total() / this.pageSize()));
}
```

* **Q: Why are Signal Inputs better than traditional `@Input()`?**
  * *A: Signal inputs are read-only signals. They allow you to derive computed properties instantly (`computed(() => ...this.myInput())`) without needing `ngOnChanges` lifecycle hooks. They also provide strict compiler-enforced required bounds (`input.required()`).*
* **Q: What does the `model()` two-way signal binding do?**
  * *A: It defines a writable signal that supports both input reading and output emission. It enables two-way bindings via `[(myModel)]` notation out-of-the-box, replacing custom set/get emitters.*
* **Q: How do you react to signal changes synchronously vs. asynchronously?**
  * *A: Use `computed` for synchronous value transformations (pure side-effect-free mappings). Use `effect` for executing side-effects asynchronously (like writing to localstorage or logging).*

---

## 🧩 5. RxJS Operators Deep Dive

### 💡 Core Concept: Stream Handlers
In real-world applications, choosing the right flattening operator is critical to avoid race conditions.

```mermaid
graph TD
    A[RxJS Flattening Operators] --> B("switchMap (Search/Toggles)")
    A --> C("mergeMap (Parallel Requests)")
    A --> D("concatMap (Sequenced/Orders)")
    A --> E("exhaustMap (Double Click prevention)")
```

* **`switchMap`**: Cancels the current active inner observable if a new value is emitted on the outer source. (Perfect for global searches).
* **`mergeMap`**: Executes all inner observables in parallel. (Good for fetching multiple independent resource IDs).
* **`concatMap`**: Sequentially queues up inner observables. (Good for sequence-sensitive operations like saving item ordering).
* **`exhaustMap`**: Ignores new incoming emissions while the inner observable is still executing. (Perfect for preventing double-submissions on save buttons).

* **Q: Why use `catchError` inside a routing resolver?**
  * *A: If an error is thrown inside a resolver and not caught, the router cancels the navigation entirely. By using `catchError`, we can handle the failure, navigate the user to a safe fallback page (like `/products`), and return `EMPTY` to gracefully cancel the target navigation.*
* **Q: What is the difference between `tap` and `map` operators?**
  * *A: `tap` is for executing side-effects (e.g. triggering alerts, writing store updates) and returns the original data unchanged. `map` is a pure function that transforms the incoming data stream.*
* **Q: When would you choose `exhaustMap` over `switchMap`?**
  * *A: Use `exhaustMap` when you want to ignore new events while a request is actively processing (e.g., preventing double-clicks on submit buttons). Use `switchMap` when you want the newest event to cancel and override older requests (e.g., search queries).*

---

## 🔍 6. Modern View Queries (`viewChild`, `viewChildren`)

### 💡 Core Concept: Signal-Based Element Queries
In Angular 17.3+, traditional decorator-based queries (`@ViewChild`, `@ViewChildren`, `@ContentChild`) are replaced with Signal-based functions.

| Traditional Query | Signal-based Query | Value Resolution |
|---|---|---|
| `@ViewChild('canvas') canvas!: ElementRef;` | `canvas = viewChild<ElementRef>('canvas');` | Read as: `this.canvas()?.nativeElement` (Signal) |
| `@ViewChildren(MyCard) cards!: QueryList<MyCard>;` | `cards = viewChildren(MyCard);` | Read as: `this.cards()` (ReadOnly Signal array) |

```typescript
// ProductHub Example: src/app/features/analytics/analytics.component.ts
export class AnalyticsComponent {
  // Rather than QueryList, view queries return read-only Signals of arrays/elements
  // enabling reactive computations depending on child view elements.
}
```

* **Q: What is the main advantage of `viewChild` returns over `@ViewChild` decorators?**
  * *A: Decorator-based `@ViewChild` variables are only populated in the `ngAfterViewInit` lifecycle hook, which makes them difficult to use inside computed properties. Signal view queries return reactive Signals that update automatically as soon as the view is initialized. We can directly write computed properties or `effects` that react to child elements without manual lifecycle hook boilerplate.*
* **Q: Can we specify read options or static selections in `viewChild`?**
  * *A: Yes, pass options as the second argument: `viewChild('input', { read: ElementRef })` to retrieve raw DOM references instead of component instances.*
* **Q: Can we bind computed signals to element queries?**
  * *A: Yes. Because `viewChild` is a standard signal, you can write `hasInput = computed(() => !!this.myInputElement())` to evaluate query states reactively.*

---

## 🔄 7. Signal State Writes, Effects, & `untracked` Cycles

### 💡 Core Concept: Side Effect Rules
* **No Signal Writes by Default**: By default, updating a signal *inside* an `effect` function is disallowed in modern Angular. This prevents infinite recursive execution loop cycles. If you must write to a signal, do it via service methods or use `computed` variables to map values.
* **`untracked`**: Reads a signal value without adding it as a dependency to the current executing tracking context (like `computed` or `effect`).

```typescript
// ProductHub Example: src/app/core/store/app.store.ts
constructor() {
  // An effect that tracks `this.theme()` change and writes to DOM
  effect(() => {
    document.documentElement.setAttribute('data-theme', this.theme());
    // If we read another signal here, but don't want the effect to trigger
    // when that signal changes, we wrap it in untracked():
    const user = untracked(() => this.currentUser());
    console.log(`Theme updated for logged-in user:`, user?.username);
  });
}
```

* **Q: Why should you avoid updating signals inside an `effect()`?**
  * *A: If an effect reads Signal A and writes to Signal B, and another computed or effect reads Signal B and writes to Signal A, you create a circular dependency that crashes the application. Angular 17+ defaults `allowSignalWrites` to false to prevent this. Most operations should be done via `computed` or standard event handler calls instead of effects.*
* **Q: How does `untracked()` help avoid recursive effect triggers?**
  * *A: It reads a signal's value without subscribing to its updates. This is crucial when an effect needs to log or evaluate a secondary signal but should not run again when that secondary signal changes.*
* **Q: How do you configure a custom equality comparison for signals?**
  * *A: Writable signals and computed signals accept an options block with a custom equality function: `signal(value, { equal: (a, b) => a.id === b.id })`. This overrides standard reference equality check (`===`).*

---

## 🧪 8. Unit Testing & HTTP Mocking in Modern Angular

### 💡 Core Concept: TestBed & HttpTestingController
Testing Standalone components requires importing them directly into `TestBed.configureTestingModule` instead of declaring them. For services that execute HTTP calls, we use `HttpClientTestingModule` and mock responses via `HttpTestingController`.

```typescript
// ProductHub Example: src/app/core/services/product.service.spec.ts
describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should request products with GET method', () => {
    service.getById(5).subscribe();
    
    // Assert request was made to the right URL
    const req = httpMock.expectOne('https://dummyjson.com/products/5');
    expect(req.request.method).toBe('GET');
    
    // Flush mock database values
    req.flush({ id: 5, title: 'Sample Product' });
  });
});
```

### ❓ Sample Interview Q&A
* **Q: What is the purpose of `httpMock.verify()` in a unit test?**
  * *A: `verify()` checks that there are no outstanding or unexpected HTTP requests left unresolved at the end of the test. It ensures our code isn't triggering extra, undocumented HTTP queries during its execution cycle.*
* **Q: How do you trigger change detection and await async transitions in component tests?**
  * *A: Run `fixture.detectChanges()` to update the DOM. For asynchronous operations, use `await fixture.whenStable()` or wrap assertions in a `fakeAsync` block and call `tick()` to mock time passage.*
* **Q: How do you test functional guards that rely on dependency injection?**
  * *A: Execute the guard function within a `TestBed.runInInjectionContext(() => guard())` block. This sets up the DI environment so functions can use `inject()` successfully.*

---

## 🌐 9. Server-Side Rendering (SSR) & Non-Destructive Hydration

### 💡 Core Concept: Faster Initial Loads
Angular 17+ introduced advanced SSR featuring **Non-Destructive Hydration**. Instead of throwing away the server-rendered DOM and drawing it from scratch on the client (destructive rendering), Angular matches the client-side components to the existing DOM structure, attaching event listeners in place.

* **Hydration errors**: Occur when the server DOM and client DOM mismatch (e.g. referencing `window` or `document` variables during server rendering, which do not exist in Node.js, or showing different dynamic timestamps).
* **`isPlatformBrowser` / `isPlatformServer`**: Safe platform check APIs from `@angular/common` to avoid executing browser-only code on the server.

```typescript
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export class MyComponent {
  readonly #platformId = inject(PLATFORM_ID);

  ngOnInit() {
    if (isPlatformBrowser(this.#platformId)) {
      // Safe to access browser APIs
      const width = window.innerWidth;
    }
  }
}
```

### ❓ Sample Interview Q&A
* **Q: Explain the benefit of non-destructive hydration over traditional client rendering.**
  * *A: Traditional client rendering (CSR) renders a blank index.html page and waits for JavaScript to download, compile, and execute before drawing the layout. SSR generates HTML on the server and delivers it immediately. Non-destructive hydration reuses that HTML, eliminating visual flicker and optimizing the First Contentful Paint (FCP) and Cumulative Layout Shift (CLS) web metrics.*
* **Q: How do you resolve a "hydration node mismatch" error?**
  * *A: This occurs when server and client outputs differ. Common causes include conditional rendering depending on browser-only parameters (`window`, `localStorage`). To fix it, either run browser-only logic inside `ngAfterViewInit` / client platform blocks, or add the `ngSkipHydration` attribute to the mismatched HTML tag to tell Angular to skip that specific element during hydration.*

---

## 📦 10. Deferrable Views (`@defer` block)

### 💡 Core Concept: Declarative Lazy Loading
Angular 17 introduced `@defer`, a template feature allowing developers to declaratively lazy load dependencies (components, directives, pipes) directly from HTML.

```html
<!-- Renders placeholder first; loads ProductDetails component on scroll/viewport -->
@defer (on viewport) {
  <app-product-details [product]="product()"></app-product-details>
} @placeholder {
  <div class="skeleton-shimmer">Loading details placeholder...</div>
} @loading (minimum 500ms) {
  <app-spinner></app-spinner>
} @error {
  <p>Failed to load product details.</p>
}
```

### ⚙️ Trigger Types
* **`on idle`**: (Default) Defers load until browser runs idle.
* **`on viewport`**: Defers load until the placeholder enters the scroll viewport.
* **`on interaction(trigger)`**: Defers load until user clicks or types on the element.
* **`on hover`**: Defers load when user hovers over the element.
* **`on immediate`**: Fetches the module immediately after page load.
* **`on timer(duration)`**: Fetches after a specified timeout.

### ❓ Sample Interview Q&A
* **Q: What criteria must a component meet to be deferred using `@defer`?**
  * *A: The component must be **Standalone**. Non-standalone components cannot be deferred because they are bound inside an NgModule compilation block. The compiler packages deferred components into distinct bundle chunks.*
* **Q: What is the difference between `prefetch` and defer trigger properties?**
  * *A: Triggers control when the deferred view is **rendered** in the DOM (e.g. `@defer (on interaction)`). Prefetch parameters control when the bundle file is **downloaded** in the background (e.g. `@defer (on interaction; prefetch on idle)`), allowing modules to load early and render instantly.*

---

## 🧩 11. Content Projection & Custom Templates (`ngTemplateOutlet`)

### 💡 Core Concept: Dynamic Layout Layouts
* **`<ng-content>`**: Projects children static layouts from parent scopes into placeholders.
* **`NgTemplateOutlet`**: Dynamically embeds a custom template ref (`<ng-template>`) and binds context data parameters dynamically at runtime.

```html
<!-- Component definition -->
<div class="card">
  <div class="card-content">
    <ng-container *ngTemplateOutlet="customTemplate; context: { $implicit: data }"></ng-container>
  </div>
</div>
```

### ❓ Sample Interview Q&A
* **Q: What is the difference between Single-slot and Multi-slot content projection?**
  * *A: Single-slot content projection uses `<ng-content>` to project all child tags into one place. Multi-slot projection uses the `select` attribute (e.g., `<ng-content select="[header]">` or `<ng-content select=".footer">`) to match and project elements into targeted slots inside the layout shell.*
* **Q: How does `NgTemplateOutlet` differ from content projection?**
  * *A: Content projection is static: children elements are parsed within parent lifecycle scopes and cannot pass parameters easily. `NgTemplateOutlet` is dynamic: we can define an `<ng-template>` inside parent code, pass it to children, and instantiate it with custom local variables (context data) computed at runtime.*



