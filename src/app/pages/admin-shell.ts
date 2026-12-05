import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { Icone } from '../shared/icone';
import { iniciais } from '../shared/iniciais';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icone],
  template: `
    <div class="admin">
      <aside class="admin-lado">
        <a class="brand" routerLink="/admin">
          <span class="brand-logo"><app-icone nome="busca" [tamanho]="18" /></span>
          <span>Saga <b>Detective</b></span>
        </a>
        <a routerLink="/admin" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">
          <app-icone nome="painel" /> Painel
        </a>
        <a routerLink="/admin/casos" routerLinkActive="ativo"><app-icone nome="pasta" /> Casos</a>
        <a routerLink="/ranking"><app-icone nome="trofeu" /> Ranking</a>
        <a routerLink="/casos"><app-icone nome="alvo" /> Ir para o jogo</a>
        <div class="fundo">
          <button class="link" type="button" (click)="auth.sair()"><app-icone nome="sair" /> Sair</button>
        </div>
      </aside>

      <div>
        <header class="admin-topo">
          <span>Painel do administrador</span>
          <div class="quem">
            <div class="user-info">
              <strong>{{ auth.usuario()?.nome }}</strong>
              <small>{{ auth.usuario()?.email }}</small>
            </div>
            <span class="avatar">{{ iniciais(auth.usuario()?.nome) }}</span>
          </div>
        </header>
        <div class="admin-conteudo">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AdminShell {
  readonly auth = inject(AuthService);
  readonly iniciais = iniciais;
}
