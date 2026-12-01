import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { navigationItems } from './navigation-items';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-navigation',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app-navigation.html',
  styleUrl: './app-navigation.scss',
})
export class AppNavigation {
  protected readonly items = navigationItems;
  private readonly authService = inject(AuthService);

  protected readonly currentUser = this.authService.currentUser;
}