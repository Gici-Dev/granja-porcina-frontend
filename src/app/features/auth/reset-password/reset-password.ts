import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../../core/services/auth.service';

function passwordsCoinciden(control: AbstractControl): ValidationErrors | null {
  const nueva = control.get('password_nueva')?.value;
  const confirmar = control.get('password_confirmar')?.value;
  return nueva === confirmar ? null : { noCoinciden: true };
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPassword {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly saving = signal<boolean>(false);
  readonly done = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly token = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    password_nueva: ['', [Validators.required, Validators.minLength(8)]],
    password_confirmar: ['', [Validators.required]],
  }, { validators: passwordsCoinciden });

  constructor() {
    this.token.set(this.route.snapshot.queryParamMap.get('token') ?? '');
  }

  guardar(): void {
    if (this.form.invalid || this.saving() || !this.token()) return;
    this.saving.set(true);
    this.serverError.set('');

    this.auth.confirmarReset(this.token(), this.form.controls.password_nueva.value).subscribe({
      next: () => {
        this.saving.set(false);
        this.done.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      },
      error: (err) => {
        this.saving.set(false);
        const detail = err?.error?.detail ?? err?.error?.token;
        this.serverError.set(detail ?? 'Token inválido o expirado.');
      },
    });
  }
}
