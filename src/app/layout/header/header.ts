import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LucideAngularModule, Menu, X } from 'lucide-angular';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, MatMenuModule, MatButtonModule, MatIconModule, LucideAngularModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  @Input() sidebarOpen = true;
  @Output() toggle = new EventEmitter<void>();

  readonly menuIcon = Menu;
  readonly closeIcon = X;
  readonly usuario = this.auth.usuario;

  iniciales(): string {
    const u = this.usuario();
    if (!u) return '?';
    return `${u.nombre.charAt(0)}${u.apellidos.charAt(0)}`.toUpperCase();
  }

  onToggle(): void {
    this.toggle.emit();
  }

  onLogout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
