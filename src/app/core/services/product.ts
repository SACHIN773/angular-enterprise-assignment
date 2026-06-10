import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, interval, map, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com/products';

  private liveStockUpdate$ = new Subject<{ id: number; delta: number }>();
  private _productsSignal = signal<Product[]>([]);

  public activeProducts = computed(() => this._productsSignal());

  constructor() {
    this.initializeWebSocketSimulation();
  }

  public getProducts(limit = 10, skip = 0, search = '', category = '', sortBy = '', order = ''): Observable<any> {
    let url = this.baseUrl;
    let params = new HttpParams().set('limit', limit.toString()).set('skip', skip.toString());

    if (search) {
      url = `${this.baseUrl}/search`;
      params = params.set('q', search);
    } else if (category) {
      url = `${this.baseUrl}/category/${category}`;
    }

    if (sortBy) {
      params = params.set('sortBy', sortBy).set('order', order);
    }

    return this.http.get<any>(url, { params }).pipe(
      tap(res => this._productsSignal.set(res.products))
    );
  }

  public getStockStream(): Observable<{ id: number; delta: number }> {
    return this.liveStockUpdate$.asObservable();
  }

  public addProduct(payload: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/add`, payload).pipe(
      tap(newProduct => {
        // Append the new product to our reactive signal list context instantly
        this._productsSignal.update(currentList => [newProduct, ...currentList]);
      })
    );
  }

  public updateProduct(id: number, payload: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, payload).pipe(
      tap(updatedProduct => {
        // Update the item matching the ID inside our signal store reactively
        this._productsSignal.update(currentList => 
          currentList.map(p => p.id === id ? { ...p, ...updatedProduct } : p)
        );
      })
    );
  }

  public deleteProductOptimistic(id: number): Observable<any> {
    const dynamicRollbackCache = this._productsSignal();
    // Perform instant UI item removal to satisfy Task 2's Optimistic UI criteria
    this._productsSignal.set(dynamicRollbackCache.filter(p => p.id !== id));

    return this.http.delete(`${this.baseUrl}/${id}`).pipe(
      tap({
        error: () => {
          // If the network request fails, instantly roll back the state cache
          this._productsSignal.set(dynamicRollbackCache);
        }
      })
    );
  }
  
  private initializeWebSocketSimulation(): void {
    interval(4000).pipe(
      takeUntilDestroyed(),
      map(() => {
        const activeList = this._productsSignal();
        if (activeList.length === 0) return null;
        const randomProduct = activeList[Math.floor(Math.random() * activeList.length)];
        const fluctuation = Math.random() > 0.5 ? 1 : -1;
        return { id: randomProduct.id, delta: fluctuation };
      })
    ).subscribe(update => {
      if (update) {
        this._productsSignal.update(products => products.map(p => {
          if (p.id === update.id) {
            const adjustedStock = Math.max(0, p.stock + update.delta);
            return { ...p, stock: adjustedStock };
          }
          return p;
        }));
        this.liveStockUpdate$.next(update);
      }
    });
  }
}