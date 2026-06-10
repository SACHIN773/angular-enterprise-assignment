import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderCartService,Order } from '../../../core/services/order-cart';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
 templateUrl: './orders.html',
  styleUrl: './orders.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersComponent {
  public orderService = inject(OrderCartService);
  public selectedOrder = signal<Order | null>(null);

  public openDetailPanel(order: Order): void {
    this.selectedOrder.set(order);
  }

  public closePanel(): void {
    this.selectedOrder.set(null);
  }

  public changeStatus(event: Event, orderId: string): void {
    const value = (event.target as HTMLSelectElement).value as 'Pending' | 'Confirmed' | 'Cancelled';
    this.orderService.updateOrderStatus(orderId, value);
    
    // Dynamically update the open panel reference
    const active = this.orderService.allOrders().find(o => o.id === orderId);
    if (active) this.selectedOrder.set(active);
  }
}