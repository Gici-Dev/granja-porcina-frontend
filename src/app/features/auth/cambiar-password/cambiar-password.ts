import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth.service';

function passwordsCoinciden(control: AbstractControl): ValidationErrors | null {
  const nueva = control.get('password_nueva')?.value;
  const confirmar = control.get('password_confirmar')?.value;
  return nueva === confirmar ? null : { noCoinciden: true };
}

@Component({
  selector: 'app-cambiar-password',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './cambiar-password.html',
  styleUrl: './cambiar-password.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CambiarPassword {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly verActual = signal<boolean>(false);
  readonly verNueva = signal<boolean>(false);
  readonly verConfirmar = signal<boolean>(false);

  readonly form = this.fb.nonNullable.group({
    password_actual: ['', [Validators.required]],
    password_nueva: ['', [Validators.required, Validators.minLength(8)]],
    password_confirmar: ['', [Validators.required]],
  }, { validators: passwordsCoinciden });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    this.auth.cambiarPassword(v.password_actual, v.password_nueva).subscribe({
      next: () => {
        this.saving.set(false);
        this.snack.open('Contraseña actualizada correctamente', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/perfil']);
      },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else {
          this.serverError.set('No se pudo cambiar la contraseña');
        }
      },
    });
  }
}
