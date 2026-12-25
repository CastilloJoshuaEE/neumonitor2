//frontend/src/app/core/services/theme.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private isDarkModeSubject = new BehaviorSubject<boolean>(false);
  isDarkMode$ = this.isDarkModeSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.loadInitialTheme();
  }
private loadInitialTheme(): void {
  if (isPlatformBrowser(this.platformId)) {
    const savedTheme = localStorage.getItem('tema_oscuro');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    const shouldUseDark = savedTheme !== null
      ? savedTheme === 'true'
      : prefersDark;

    document.body.classList.remove('dark-theme', 'light-theme');
    document.body.classList.add(shouldUseDark ? 'dark-theme' : 'light-theme');

    this.isDarkModeSubject.next(shouldUseDark);
  }
}

  get currentTheme(): boolean {
    return this.isDarkModeSubject.value;
  }

  toggleTheme(): void {
    this.setDarkMode(!this.currentTheme);
  }

  setDarkMode(isDark: boolean): void {
    this.isDarkModeSubject.next(isDark);
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('tema_oscuro', String(isDark));
      
      if (isDark) {
        document.body.classList.add('dark-theme');
        document.body.classList.remove('light-theme');
      } else {
        document.body.classList.add('light-theme');
        document.body.classList.remove('dark-theme');
      }
    }
  }
}