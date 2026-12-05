import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { Icone } from './icone';
import { iniciais } from './iniciais';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, Icone],
  template: `
    <header class="site-header">
      <div class="site-header-in">
        <a class="brand" routerLink="/">
          <span class="brand-logo"><app-icone nome="busca" [tamanho]="18" /></span>
          <span>Saga <b>Detective</b></span>
        </a>

        <nav class="nav-links">
          <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Início</a>
          @if (auth.logado()) {
            <a routerLink="/casos" routerLinkActive="ativo">Casos</a>
            <a routerLink="/historico" routerLinkActive="ativo">Histórico</a>
            <a routerLink="/ranking" routerLinkActive="ativo">Ranking</a>
            @if (auth.admin()) {
              <a routerLink="/admin" routerLinkActive="ativo">Admin</a>
            }
          }
        </nav>

        <div class="nav-dir">
          @if (auth.usuario(); as u) {
            <span class="avatar">{{ iniciais(u.nome) }}</span>
            <div class="user-info">
              <strong>{{ u.nome }}</strong>
              <small>{{ u.pontuacaoGeral }} pts</small>
            </div>
            <button class="btn btn-pill btn-escuro" (click)="auth.sair()">
              <app-icone nome="sair" [tamanho]="16" /> Sair
            </button>
          } @else {
            <a class="btn btn-pill btn-primary" routerLink="/login">Entrar</a>
          }
        </div>
      </div>
    </header>
  `,
})
export class Navbar {
  readonly auth = inject(AuthService);
  readonly iniciais = iniciais;
}
