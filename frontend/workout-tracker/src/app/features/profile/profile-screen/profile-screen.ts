import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/auth/auth.service';

@Component({
  imports: [],
  selector: 'profile-screen',
  styleUrl: './profile-screen.scss',
  templateUrl: './profile-screen.html',
})
export class ProfileScreen {
  private readonly authService = inject(AuthService);
  private router = inject(Router);

  protected readonly currentUser = this.authService.currentUser;

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login'])
      },
      error: (e) => {
        console.log("Error", e)
      }
    });
  }
}
