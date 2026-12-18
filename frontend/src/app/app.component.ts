import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  available: boolean;
}

interface FoodOrder {
  id?: number;
  customerName: string;
  itemName: string;
  quantity: number;
  totalPrice: number;
  status?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <header class="header">
        <h1>Online Food Ordering System</h1>
        <p>Browse our freshly prepared menu and place a demo order.</p>
      </header>

      <div *ngIf="errorMessage" class="alert alert-error">{{ errorMessage }}</div>
      <div *ngIf="successMessage" class="alert alert-success">{{ successMessage }}</div>

      <div class="grid">
        <section class="card">
          <h2>Menu</h2>
          <div *ngIf="loadingMenu" class="muted">Loading menu...</div>
          <div *ngFor="let item of menuItems" class="menu-item"
               [class.selected]="selectedItem?.id === item.id"
               (click)="selectItem(item)">
            <div>
              <span class="badge">{{ item.category }}</span>
              <h3>{{ item.name }}</h3>
              <p class="muted">{{ item.description }}</p>
            </div>
            <div class="price">\${{ item.price.toFixed(2) }}</div>
          </div>
        </section>

        <section class="card">
          <h2>Place Demo Order</h2>
          <form (ngSubmit)="submitOrder()" class="form">
            <label>
              Selected Item
              <input type="text" [value]="selectedItem ? selectedItem.name : 'Select a menu item'" readonly />
            </label>

            <label>
              Customer Name
              <input type="text" [(ngModel)]="customerName" name="customerName" placeholder="e.g. Alex Johnson" required />
            </label>

            <label>
              Quantity
              <input type="number" [(ngModel)]="quantity" name="quantity" min="1" max="20" required />
            </label>

            <div class="total" *ngIf="selectedItem">
              Total: <strong>\${{ (selectedItem.price * quantity).toFixed(2) }}</strong>
            </div>

            <button type="submit" [disabled]="!selectedItem || !customerName.trim() || submitting">
              {{ submitting ? 'Submitting...' : 'Place Order' }}
            </button>
          </form>

          <h3 class="orders-title">Recent Orders</h3>
          <div *ngIf="orders.length === 0" class="muted">No orders placed yet.</div>
          <div *ngFor="let order of orders" class="order-row">
            <span><strong>{{ order.customerName }}</strong> — {{ order.quantity }}x {{ order.itemName }}</span>
            <span>\${{ order.totalPrice.toFixed(2) }} ({{ order.status }})</span>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .container { max-width: 1080px; margin: 0 auto; padding: 2rem 1rem; }
    .header { margin-bottom: 1.5rem; }
    .header h1 { font-size: 1.875rem; color: #0f172a; }
    .header p { color: #64748b; }
    .grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.5rem; }
    @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; }
    .card h2 { margin-bottom: 1rem; font-size: 1.25rem; }
    .menu-item { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.85rem; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 0.75rem; cursor: pointer; transition: border-color 0.15s, background-color 0.15s; }
    .menu-item:hover { border-color: #3b82f6; background: #f8fafc; }
    .menu-item.selected { border-color: #2563eb; background: #eff6ff; }
    .badge { display: inline-block; font-size: 0.75rem; background: #e0f2fe; color: #0369a1; padding: 0.15rem 0.5rem; border-radius: 999px; margin-bottom: 0.25rem; }
    .price { font-weight: 700; font-size: 1.1rem; color: #0f172a; white-space: nowrap; }
    .muted { color: #64748b; font-size: 0.9rem; }
    .form { display: flex; flex-direction: column; gap: 0.9rem; }
    .form label { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.9rem; font-weight: 500; }
    .form input { padding: 0.55rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.95rem; }
    .total { font-size: 1.05rem; color: #0f172a; }
    button { background: #2563eb; color: #fff; border: none; padding: 0.7rem 1rem; border-radius: 6px; font-weight: 600; cursor: pointer; }
    button:disabled { background: #94a3b8; cursor: not-allowed; }
    .alert { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; }
    .alert-success { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .alert-error { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
    .orders-title { margin-top: 1.5rem; margin-bottom: 0.6rem; font-size: 1rem; }
    .order-row { display: flex; justify-content: space-between; font-size: 0.875rem; padding: 0.45rem 0; border-bottom: 1px solid #f1f5f9; }
  `]
})
export class AppComponent implements OnInit {
  menuItems: MenuItem[] = [];
  orders: FoodOrder[] = [];
  selectedItem: MenuItem | null = null;
  customerName = '';
  quantity = 1;
  loadingMenu = true;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadMenu();
    this.loadOrders();
  }

  loadMenu(): void {
    this.loadingMenu = true;
    this.http.get<MenuItem[]>('/api/menu').subscribe({
      next: (items) => {
        this.menuItems = items;
        if (items.length > 0 && !this.selectedItem) {
          this.selectedItem = items[0];
        }
        this.loadingMenu = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load menu from backend API.';
        this.loadingMenu = false;
      }
    });
  }

  loadOrders(): void {
    this.http.get<FoodOrder[]>('/api/orders').subscribe({
      next: (orders) => (this.orders = orders),
      error: () => {}
    });
  }

  selectItem(item: MenuItem): void {
    this.selectedItem = item;
    this.successMessage = '';
    this.errorMessage = '';
  }

  submitOrder(): void {
    if (!this.selectedItem || !this.customerName.trim()) {
      return;
    }
    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const payload: FoodOrder = {
      customerName: this.customerName.trim(),
      itemName: this.selectedItem.name,
      quantity: this.quantity,
      totalPrice: Number((this.selectedItem.price * this.quantity).toFixed(2))
    };

    this.http.post<FoodOrder>('/api/orders', payload).subscribe({
      next: (created) => {
        this.successMessage = `Order #${created.id} placed for ${created.quantity}x ${created.itemName}!`;
        this.customerName = '';
        this.quantity = 1;
        this.submitting = false;
        this.loadOrders();
      },
      error: () => {
        this.errorMessage = 'Failed to submit order. Please check backend connectivity.';
        this.submitting = false;
      }
    });
  }
}
