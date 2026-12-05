import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { mensagemDeErro } from '../core/erros';
import { Caso, RankingItem } from '../core/models';
import { Icone } from '../shared/icone';

@Component({
  selector: 'app-admin-painel',
  imports: [RouterLink, Icone],
  template: `
    <h1>Painel do administrador</h1>
    <p class="subtitulo">Números da plataforma e atalhos para o conteúdo dos casos.</p>

    @if (erro()) {
      <div class="alert alert-erro">{{ erro() }}</div>
    }

    <h2 style="margin-top: 1.6rem">Atalhos</h2>
    <div class="stats">
      <a class="fila" routerLink="/admin/casos">
        <span class="icone-quad"><app-icone nome="pasta" /></span>
        <span class="texto">Gerenciar casos<small>Criar casos e montar suspeitos, pistas e solução</small></span>
        <app-icone nome="seta-dir" />
      </a>
      <a class="fila" routerLink="/ranking">
        <span class="icone-quad"><app-icone nome="trofeu" /></span>
        <span class="texto">Ranking dos detetives<small>Ver quem lidera a pontuação</small></span>
        <app-icone nome="seta-dir" />
      </a>
    </div>

    <h2>Resumo</h2>
    <div class="stats">
      <div class="stat-card">
        <div class="linha">Casos ativos <span class="icone-quad"><app-icone nome="pasta" [tamanho]="16" /></span></div>
        <strong>{{ casos().length }}</strong><small>Visíveis para os jogadores</small>
      </div>
      <div class="stat-card">
        <div class="linha">Detetives no ranking <span class="icone-quad"><app-icone nome="usuarios" [tamanho]="16" /></span></div>
        <strong>{{ ranking().length }}</strong><small>Top 10 da plataforma</small>
      </div>
      <div class="stat-card">
        <div class="linha">Maior pontuação <span class="icone-quad"><app-icone nome="trofeu" [tamanho]="16" /></span></div>
        <strong>{{ maxPontos() }}</strong><small>{{ lider() }}</small>
      </div>
    </div>

    <div class="painel-2col">
      <section class="card">
        <h2>Casos por dificuldade</h2>
        @for (d of porDificuldade(); track d.nome) {
          <div class="barra-linha">
            <span>{{ d.nome }}</span>
            <div class="trilho"><i [class]="d.cor" [style.width.%]="d.pct"></i></div>
            <b>{{ d.total }}</b>
          </div>
        }
      </section>
      <section class="card">
        <h2>Top detetives</h2>
        @for (r of top5(); track r.posicao) {
          <div class="barra-linha">
            <span>{{ r.nome }}</span>
            <div class="trilho"><i [style.width.%]="maxPontos() ? (r.pontuacao / maxPontos()) * 100 : 0"></i></div>
            <b>{{ r.pontuacao }}</b>
          </div>
        }
        @if (ranking().length === 0) {
          <p class="muted">Ainda não há pontuações.</p>
        }
      </section>
    </div>
  `,
})
export class AdminPainelPage implements OnInit {
  private readonly api = inject(ApiService);

  readonly casos = signal<Caso[]>([]);
  readonly ranking = signal<RankingItem[]>([]);
  readonly erro = signal('');

  readonly maxPontos = computed(() => Math.max(0, ...this.ranking().map((r) => r.pontuacao)));
  readonly lider = computed(() => this.ranking()[0]?.nome ?? 'Sem pontuações ainda');
  readonly top5 = computed(() => this.ranking().slice(0, 5));
  readonly porDificuldade = computed(() => {
    const total = this.casos().length || 1;
    return [
      { nome: 'Fácil', chave: 'FACIL', cor: 'g' },
      { nome: 'Médio', chave: 'MEDIO', cor: 'v' },
      { nome: 'Difícil', chave: 'DIFICIL', cor: 'r' },
    ].map((d) => {
      const qtd = this.casos().filter((c) => c.dificuldade === d.chave).length;
      return { nome: d.nome, cor: d.cor, total: qtd, pct: (qtd / total) * 100 };
    });
  });

  async ngOnInit(): Promise<void> {
    try {
      const [casos, ranking] = await Promise.all([this.api.casos(), this.api.ranking()]);
      this.casos.set(casos);
      this.ranking.set(ranking);
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar o painel.'));
    }
  }
}
