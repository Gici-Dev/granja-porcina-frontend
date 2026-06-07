import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-recuperar-password',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './recuperar-password.html',
  styleUrl: './recuperar-password.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecuperarPassword {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly saving = signal<boolean>(false);
  readonly enviado = signal<boolean>(false);
  readonly serverError = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    this.auth.solicitarRecuperacion(v.correo).subscribe({
      next: () => {
        this.saving.set(false);
        this.enviado.set(true);
      },
      error: (err) => {
        this.saving.set(false);
        const detail = err?.error?.detail ?? err?.error?.correo;
        this.serverError.set(detail ?? 'No se pudo enviar la solicitud. Revisá el correo.');
      },
    });
  }
}
