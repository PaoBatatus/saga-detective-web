import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Caso } from '../core/models';
import { capaDoCaso } from '../shared/capas';
import { Icone } from '../shared/icone';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, Icone],
  template: `
    <div class="hero-wrap">
    <section class="hero">
      <div>
        <div class="eyebrow">Plataforma interativa de investigação</div>
        <h1>Resolva o crime antes que o <em>tempo acabe</em>.</h1>
        <p class="lead">
          Interrogue suspeitos, reúna pistas e acuse o culpado, a arma e a motivação.
          Cada pergunta custa horas, e quanto mais tempo sobrar, mais pontos você ganha.
        </p>
        <div class="acoes">
          @if (auth.logado()) {
            <a class="btn btn-primary btn-grande" routerLink="/casos">Escolher um caso <app-icone nome="seta-dir" /></a>
            <a class="btn btn-escuro btn-grande" routerLink="/ranking">Ver o ranking</a>
          } @else {
            <a class="btn btn-primary btn-grande" routerLink="/cadastro">Criar conta grátis <app-icone nome="seta-dir" /></a>
            <a class="btn btn-escuro btn-grande" routerLink="/login">Já tenho conta</a>
          }
        </div>
        <div class="numeros">
          @if (auth.logado()) {
            <div><strong>{{ casos().length }}</strong><span>casos disponíveis</span></div>
            <div><strong>{{ auth.usuario()?.pontuacaoGeral }}</strong><span>seus pontos</span></div>
            <div><strong>3x</strong><span>bônus no modo difícil</span></div>
          } @else {
            <div><strong>3</strong><span>níveis de dificuldade</span></div>
            <div><strong>100</strong><span>pontos por caso resolvido</span></div>
            <div><strong>3x</strong><span>bônus no modo difícil</span></div>
          }
        </div>
      </div>

      <div class="dossie">
        <div class="topo"><span>Arquivo aberto</span><span>Caso #001</span></div>
        <div class="foto"></div>
        <h3>O Crime na Mansão Whitmore</h3>
        <p class="muted">A porta estava trancada por dentro e uma taça de vinho jazia quebrada no chão.</p>
        <div class="relogio-mini">
          <strong>10h</strong><span class="muted">para resolver</span>
        </div>
        <div class="barra"><div class="barra-cheia" style="width: 72%"></div></div>
        <div class="suspeitos-mini">
          <span class="avatar avatar-lg">MW</span>
          <span class="avatar avatar-lg">JH</span>
          <span class="avatar avatar-lg">VC</span>
        </div>
        <div class="flutuante b">
          <span class="icone-bola"><app-icone nome="pista" /></span>
          <div>Nova pista<small>Receituário rasgado</small></div>
        </div>
        <div class="flutuante a">
          <span class="icone-bola"><app-icone nome="relogio" /></span>
          <div>−2h<small>Interrogatório concluído</small></div>
        </div>
      </div>
    </section>
    </div>

    <section class="secao">
      <div class="eyebrow">Como funciona</div>
      <h2>Quatro passos entre você e a verdade.</h2>
      <div class="passos">
        <div class="passo">
          <div class="icone-bola"><app-icone nome="pasta" [tamanho]="22" /></div>
          <h3>Escolha um caso</h3>
          <p>Cada caso tem sua dificuldade, seu relógio e seus suspeitos.</p>
        </div>
        <div class="passo">
          <div class="icone-bola"><app-icone nome="mensagem" [tamanho]="22" /></div>
          <h3>Interrogue</h3>
          <p>Cada pergunta gasta horas. Escolha bem quem ouvir e sobre o quê.</p>
        </div>
        <div class="passo">
          <div class="icone-bola"><app-icone nome="pista" [tamanho]="22" /></div>
          <h3>Reúna pistas</h3>
          <p>Alguns depoimentos revelam pistas que apontam para o culpado.</p>
        </div>
        <div class="passo">
          <div class="icone-bola"><app-icone nome="alvo" [tamanho]="22" /></div>
          <h3>Acuse</h3>
          <p>Aponte culpado, arma e motivação. Você só tem uma chance.</p>
        </div>
      </div>
    </section>

    @if (casos().length > 0) {
      <section class="secao">
        <div class="titulo-pagina">
          <div>
            <div class="eyebrow">Casos em destaque</div>
            <h2>Comece por aqui.</h2>
          </div>
          <a routerLink="/casos">Ver todos <app-icone nome="seta-dir" [tamanho]="14" /></a>
        </div>
        <div class="grade-casos">
          @for (c of casos().slice(0, 3); track c.id) {
            <a class="caso-card" routerLink="/casos" style="color: inherit; text-decoration: none">
              <div class="capa">
                <div class="capa-img" [style.background-image]="'url(' + capaDoCaso(c) + ')'"></div>
                <span class="badge selo" [class]="'badge selo dif-' + c.dificuldade">{{ rotulo(c.dificuldade) }}</span>
              </div>
              <div class="corpo">
                <h2>{{ c.titulo }}</h2>
                <p class="resumo">{{ c.descricaoCrime }}</p>
              </div>
            </a>
          }
        </div>
      </section>
    }

    <section class="secao">
      <div class="faixa-cta">
        <div>
          <h2>Pronto para assumir o caso?</h2>
          <p class="muted" style="margin: 0">
            Resolver tudo vale 100 pontos, mais 5 por hora que sobrar, multiplicados pela dificuldade.
          </p>
        </div>
        @if (auth.logado()) {
          <a class="btn btn-primary btn-grande" routerLink="/casos">Investigar agora</a>
        } @else {
          <a class="btn btn-primary btn-grande" routerLink="/login">Entrar e investigar</a>
        }
      </div>
    </section>
  `,
})
export class InicioPage implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly capaDoCaso = capaDoCaso;
  readonly casos = signal<Caso[]>([]);

  async ngOnInit(): Promise<void> {
    if (!this.auth.logado()) {
      return;
    }
    try {
      this.casos.set(await this.api.casos());
    } catch {
      // a pagina inicial funciona mesmo sem a lista de casos
    }
  }

  rotulo(dificuldade: string): string {
    return { FACIL: 'Fácil', MEDIO: 'Médio', DIFICIL: 'Difícil' }[dificuldade] ?? dificuldade;
  }
}
