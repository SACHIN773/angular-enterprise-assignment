import { Component, signal,inject } from '@angular/core';
import { RouterOutlet ,RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('angular-enterprise-assignment');
  public authService = inject(AuthService);
}
