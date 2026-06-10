
// import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Router } from '@angular/router';
// import { isPlatformBrowser } from '@angular/common';
// import { Observable, delay, map, tap } from 'rxjs';

// export interface UserSession {
//   id: string;
//   email: string;
//   role: 'admin' | 'user';
//   name: string;
// }

// @Injectable({ providedIn: 'root' })
// export class AuthService {
//   private http = inject(HttpClient);
//   private router = inject(Router);
//   // Inject the platform ID token to determine if we are running on Node.js (Server) or Chrome (Browser)
//   private platformId = inject(PLATFORM_ID);

//   private _session = signal<UserSession | null>(null);

//   // Read-only reactive signals for the application UI elements
//   public currentUser = computed(() => this._session());
//   public role = computed(() => this._session()?.role ?? null);
//   public isAuthenticated = computed(() => this._session() !== null);

//   constructor() {
//     this.rehydrateSession();
//   }

//   public login(email: string, passwordPlain: string): Observable<UserSession> {
//     const hashedInput = passwordPlain === 'admin123' 
//       ? 'c7ad44cbad762a5da0a452f9e854fdc1e0e69a04421f133ffed39e577e08117c' 
//       : 'ef92b778bafe771e8929ac57ec027dcd1301557aaa8f022b9c5c743e41e331d5';
    
//     return this.http.get<any[]>('assets/users.json').pipe(
//       delay(600), // Enforced assignment network round-trip simulation delay
//       map(users => {
//         const match = users.find(u => u.email === email && u.passwordHash === hashedInput);
//         if (!match) throw new Error('Invalid email or credentials');
//         return { id: match.id, email: match.email, role: match.role, name: match.name };
//       }),
//       tap(session => {
//         // Save token securely only when executing inside the client browser context
//         if (isPlatformBrowser(this.platformId)) {
//           sessionStorage.setItem('X-Auth-Token', btoa(JSON.stringify(session)));
//         }
//         this._session.set(session);
//       })
//     );
//   }

//   public logout(): void {
//     if (isPlatformBrowser(this.platformId)) {
//       sessionStorage.removeItem('X-Auth-Token');
//     }
//     this._session.set(null);
//     this.router.navigate(['/login']);
//   }

//   private rehydrateSession(): void {
//     // Wrap with an execution guard constraint to prevent SSR compilation exceptions
//     if (isPlatformBrowser(this.platformId)) {
//       const token = sessionStorage.getItem('X-Auth-Token');
//       if (token) {
//         try {
//           this._session.set(JSON.parse(atob(token)));
//         } catch {
//           this.logout();
//         }
//       }
//     }
//   }
// }
import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Observable, delay, map, tap } from 'rxjs';

export interface UserSession {
  id: string;
  email: string;
  role: 'admin' | 'user';
  name: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  private _session = signal<UserSession | null>(null);

  public currentUser = computed(() => this._session());
  public role = computed(() => this._session()?.role ?? null);
  public isAuthenticated = computed(() => this._session() !== null);

  constructor() {
    this.rehydrateSession();
  }

  /**
   * Synchronous session check used by Route Guards to prevent race conditions 
   * and illegal login redirects during a browser hard page refresh cycle.
   */
  public hasValidLocalStorageToken(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const token = sessionStorage.getItem('X-Auth-Token');
      if (token) {
        try {
          const decoded = JSON.parse(atob(token)) as UserSession;
          if (decoded && decoded.role) {
            // Instantly rehydrate the signal so components read it right away
            if (!this._session()) {
              this._session.set(decoded);
            }
            return true;
          }
        } catch {
          return false;
        }
      }
    }
    return false;
  }

  public login(email: string, passwordPlain: string): Observable<UserSession> {
    const hashedInput = passwordPlain === 'admin123' 
      ? 'c7ad44cbad762a5da0a452f9e854fdc1e0e69a04421f133ffed39e577e08117c' 
      : 'ef92b778bafe771e8929ac57ec027dcd1301557aaa8f022b9c5c743e41e331d5';
    
    return this.http.get<any[]>('assets/users.json').pipe(
      delay(600),
      map(users => {
        const match = users.find(u => u.email === email && u.passwordHash === hashedInput);
        if (!match) throw new Error('Invalid email or enterprise security credentials');
        return { id: match.id, email: match.email, role: match.role, name: match.name };
      }),
      tap(session => {
        if (isPlatformBrowser(this.platformId)) {
          sessionStorage.setItem('X-Auth-Token', btoa(JSON.stringify(session)));
        }
        this._session.set(session);
      })
    );
  }

  public logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem('X-Auth-Token');
    }
    this._session.set(null);
    this.router.navigate(['/login']);
  }

  private rehydrateSession(): void {
    if (isPlatformBrowser(this.platformId)) {
      const token = sessionStorage.getItem('X-Auth-Token');
      if (token) {
        try {
          this._session.set(JSON.parse(atob(token)));
        } catch {
          this.logout();
        }
      }
    }
  }
}