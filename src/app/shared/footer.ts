import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Icone } from './icone';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Icone],
  template: `
    <footer class="rodape-site">
      <div class="rodape-in">
        <div>
          <a class="brand" routerLink="/">
            <span class="brand-logo"><app-icone nome="busca" [tamanho]="18" /></span>
            <span>Saga <b>Detective</b></span>
          </a>
          <p>Plataforma interativa de investigação de crimes: interrogue suspeitos, reúna pistas e acuse o culpado antes que as horas acabem.</p>
        </div>
        <div>
          <h4>Jogo</h4>
          <a routerLink="/">Início</a>
          <a routerLink="/casos">Casos</a>
          <a routerLink="/ranking">Ranking</a>
        </div>
        <div>
          <h4>Conta</h4>
          <a routerLink="/login">Entrar</a>
          <a routerLink="/cadastro">Criar conta</a>
          <a routerLink="/historico">Meu histórico</a>
        </div>
        <div>
          <h4>Projeto</h4>
          <a>TDS · UTFPR Santa Helena</a>
          <a>Equipe Pedro Luca</a>
        </div>
      </div>
      <div class="rodape-base">Projeto acadêmico — Spring Boot + Angular + MySQL.</div>
    </footer>
  `,
})
export class Footer {}
