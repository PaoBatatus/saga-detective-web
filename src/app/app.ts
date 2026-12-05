import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { Footer } from './shared/footer';
import { Navbar } from './shared/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);

  /** No painel administrativo usamos o menu lateral, sem barra do topo nem rodape. */
  readonly emAdmin = signal(false);

  constructor() {
    this.emAdmin.set(this.router.url.startsWith('/admin'));
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.emAdmin.set(e.urlAfterRedirects.startsWith('/admin')));
  }
}
