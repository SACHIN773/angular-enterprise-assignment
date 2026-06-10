

import { Component, OnInit, ChangeDetectionStrategy, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product,ProductService } from '../../../core/services/product';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products.html', 
  styleUrl: './products.scss',    
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private destroyRef = inject(DestroyRef);

  public products = this.productService.activeProducts;
  public searchControl = new FormControl('');
  public isLoading = signal<boolean>(false);
  
  // Modal tracking variables
  public isModalOpen = signal<boolean>(false);
  public isEditMode = signal<boolean>(false);
  public currentEditingProductId = signal<number | null>(null);

  // Core Product Action Reactive Form Group Setup
  public productForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    category: new FormControl('', [Validators.required]),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    stock: new FormControl<number | null>(null, [Validators.required, Validators.min(0)])
  });

  // Pagination and Sort State
  public limit = 10;
  public skip = 0;
  public currentSortBy = 'title';
  public currentOrder = 'asc';

  ngOnInit(): void {
    this.loadAdminInventory();

    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(query => {
        this.isLoading.set(true);
        return this.productService.getProducts(this.limit, this.skip, query || '', '', this.currentSortBy, this.currentOrder);
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false)
    });
  }

  public loadAdminInventory(): void {
    this.isLoading.set(true);
    this.productService.getProducts(this.limit, this.skip, this.searchControl.value || '', '', this.currentSortBy, this.currentOrder)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.isLoading.set(false));
  }

  // Opens the modal wrapper for creating a clean new product record entry
  public openAddModal(): void {
    this.isEditMode.set(false);
    this.currentEditingProductId.set(null);
    this.productForm.reset();
    this.isModalOpen.set(true);
  }

  // Opens the form pre-populated with active column parameters for edit corrections
  public openEditModal(product: Product): void {
    this.isEditMode.set(true);
    this.currentEditingProductId.set(product.id);
    this.productForm.setValue({
      title: product.title,
      category: product.category,
      price: product.price,
      stock: product.stock
    });
    this.isModalOpen.set(true);
  }

  public closeModal(): void {
    this.isModalOpen.set(false);
    this.productForm.reset();
  }

  // Submits the payload to the respective simulated network endpoint context pipeline
  public handleFormSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const formValues = this.productForm.value;
    const cleanPayload: Partial<Product> = {
      title: formValues.title ?? '',
      category: formValues.category ?? '',
      price: formValues.price ?? 0,
      stock: formValues.stock ?? 0
    };

    this.isLoading.set(true);

    if (this.isEditMode()) {
      const id = this.currentEditingProductId()!;
      this.productService.updateProduct(id, cleanPayload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.closeModal();
          },
          error: () => this.isLoading.set(false)
        });
    } else {
      this.productService.addProduct(cleanPayload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.closeModal();
          },
          error: () => this.isLoading.set(false)
        });
    }
  }

  public toggleSort(field: string): void {
    this.currentOrder = (this.currentSortBy === field && this.currentOrder === 'asc') ? 'desc' : 'asc';
    this.currentSortBy = field;
    this.loadAdminInventory();
  }

  public handleOptimisticDelete(id: number): void {
    if (confirm('Are you sure you want to perform an optimistic removal of this product row?')) {
      this.productService.deleteProductOptimistic(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          error: () => alert('Network transaction faulted. Rolling back state context matrix values.')
        });
    }
  }
}