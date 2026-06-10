
// import { Routes } from '@angular/router';

// export const routes: Routes = [
//   { path: '', redirectTo: 'shop', pathMatch: 'full' },
//   { 
//     path: 'login', 
//     loadComponent: () => import('./features/login/login').then(m => m.LoginComponent) 
//   },
//   {
//     path: 'admin',
//     // lazy-load the administrative views under a unified route layer wrapper
//     children: [
//       { path: '', redirectTo: 'products', pathMatch: 'full' },
//       { 
//         path: 'products', 
//         loadComponent: () => import('./features/admin/products/products.component').then(m => m.ProductsComponent) 
//       },
//       { 
//         path: 'orders', 
//         loadComponent: () => import('./features/admin/orders/orders').then(m => m.OrdersComponent) 
//       }
//     ]
//   },
//   {
//     path: 'shop',
//     loadComponent: () => import('./features/shop/catalogue/catalogue').then(m => m.CatalogueComponent)
//   },
//   { path: '**', redirectTo: 'shop' }
// ];

import { Routes } from '@angular/router';
import { authGuard,adminGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  // FIXED: Default base path now redirects to login instantly whenever the project starts
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  
  { 
    path: 'login', 
    loadComponent: () => import('./features/login/login').then(m => m.LoginComponent) 
  },
  
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard], // ENFORCED: Rejects standard users or logged-out sessions via URL
    children: [
      { path: '', redirectTo: 'products', pathMatch: 'full' },
      { 
        path: 'products', 
        loadComponent: () => import('./features/admin/products/products.component').then(m => m.ProductsComponent) 
      },
      { 
        path: 'orders', 
        loadComponent: () => import('./features/admin/orders/orders').then(m => m.OrdersComponent) 
      }
    ]
  },
  
  {
    path: 'shop',
    canActivate: [authGuard], // ENFORCED: Blocks unauthenticated users, routing them instantly back to login
    loadComponent: () => import('./features/shop/catalogue/catalogue').then(m => m.CatalogueComponent)
  },
  
  // Catches all unknown url extensions and drops them safely back to login page
  { path: '**', redirectTo: 'login' }
];