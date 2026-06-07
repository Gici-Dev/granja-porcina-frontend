import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, AlertCircle } from 'lucide-angular';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly alertIcon = AlertCircle;
  readonly error = signal<string>('');
  readonly loading = signal<boolean>(false);

  readonly form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly cuentaAdminDemo = {
    correo: 'admin@hermanosaraya.cr',
    password: 'admin12345',
  };

  onSubmit(): void {
    if (this.form.invalid || this.loading()) return;
    const { correo, password } = this.form.getRawValue();
    this.intentarLogin(correo, password);
  }

  loginComoAdmin(): void {
    this.form.patchValue(this.cuentaAdminDemo);
    this.intentarLogin(this.cuentaAdminDemo.correo, this.cuentaAdminDemo.password);
  }

  private intentarLogin(correo: string, password: string): void {
    this.error.set('');
    this.loading.set(true);

    this.auth.login({ correo, password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.detail ?? 'Error al iniciar sesión');
      },
    });
  }
}
