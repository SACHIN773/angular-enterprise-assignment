import { Injectable, signal, computed } from '@angular/core';

export interface OrderItem {
  productId: number;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  date: string;
}

@Injectable({ providedIn: 'root' })
export class OrderCartService {
  // Shared Admin and User State Engine
  private _orders = signal<Order[]>([
    {
      id: "ORD-101",
      customerName: "Jane Customer",
      items: [{ productId: 1, title: "Essence Mascara Lash Princess", price: 9.99, quantity: 2 }],
      total: 19.98,
      status: "Pending",
      date: "2026-06-08"
    },
    {
      id: "ORD-102",
      customerName: "John Customer",
      items: [{ productId: 2, title: "Eyeshadow Palette with Mirror", price: 19.99, quantity: 1 }],
      total: 19.99,
      status: "Confirmed",
      date: "2026-06-09"
    }
  ]);

  public allOrders = computed(() => this._orders());

  // Analytics Metrics Computed Aggregations
  public totalRevenue = computed(() => this._orders().reduce((acc, o) => o.status !== 'Cancelled' ? acc + o.total : acc, 0));
  public totalOrdersCount = computed(() => this._orders().length);
  public pendingCount = computed(() => this._orders().filter(o => o.status === 'Pending').length);

  public updateOrderStatus(orderId: string, newStatus: 'Pending' | 'Confirmed' | 'Cancelled'): void {
    this._orders.update(orders => orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  }

  public appendSubmittedOrder(order: Order): void {
    this._orders.update(orders => [order, ...orders]);
  }
}