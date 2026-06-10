import { Component, OnInit, ChangeDetectionStrategy, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product,ProductService } from '../../../core/services/product';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [CommonModule],
 templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
  /* 
    JUSTIFICATION FOR OnPush:
    The catalogue grid updates its state strictly through deliberate async streaming actions 
    (HTTP responses and simulated WebSocket events). OnPush optimizes performance by omitting 
    unnecessary digest rendering cycles when other unrelated layout elements shift.
  */
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CatalogueComponent implements OnInit {
  private productService = inject(ProductService);
  private destroyRef = inject(DestroyRef);

  public products = this.productService.activeProducts; // Binds directly to the service's global signal
  public isLoading = signal<boolean>(true);
  public errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.fetchCatalogData();

    // Listen to the shared live stock stream to handle visual updates reactively
    this.productService.getStockStream()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (update) => {
          if (update) {
            console.log(`[STREAM] Product ${update.id} stock fluctuated by ${update.delta}`);
          }
        }
      });
  }

  public fetchCatalogData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    // Fetching the first 12 products from the dummyjson architecture
    this.productService.getProducts(12, 0)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.isLoading.set(false),
        error: (err) => {
          this.errorMessage.set('Failed to synchronize inventory payload.');
          this.isLoading.set(false);
        }
      });
  }
}