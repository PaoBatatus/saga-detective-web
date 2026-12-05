import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ApiService } from '../core/api.service';
import { mensagemDeErro } from '../core/erros';
import { Caso } from '../core/models';
import { capaDoCaso } from '../shared/capas';
import { Icone } from '../shared/icone';

const ORDEM_DIFICULDADE: Record<string, number> = { FACIL: 1, MEDIO: 2, DIFICIL: 3 };

@Component({
  selector: 'app-casos',
  imports: [FormsModule, Icone],
  template: `
    <div class="container">
      <div class="eyebrow">Casos</div>
      <h1>Escolha sua próxima investigação</h1>
      <p class="subtitulo">Compare casos, tempo disponível e dificuldade.</p>

      <div class="busca-barra">
        <app-icone nome="busca" />
        <input name="busca" placeholder="Buscar por título ou descrição do crime" [ngModel]="busca()"
               (ngModelChange)="busca.set($event)" />
      </div>

      <div class="pilulas">
        @for (p of pilulas; track p.valor) {
          <button class="pilula" type="button" [class.ativa]="dificuldade() === p.valor"
                  (click)="dificuldade.set(p.valor)">{{ p.nome }}</button>
        }
      </div>

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      <div class="layout-lista">
        <aside class="card filtros">
          <h3>Filtros</h3>
          <div class="field">
            <label for="tempo">Tempo disponível</label>
            <select id="tempo" name="tempo" [ngModel]="tempoMax()" (ngModelChange)="tempoMax.set(+$event)">
              <option [ngValue]="0">Qualquer</option>
              <option [ngValue]="8">Até 8h</option>
              <option [ngValue]="10">Até 10h</option>
              <option [ngValue]="12">Até 12h</option>
            </select>
          </div>
          <label class="check">
            <input type="checkbox" name="andamento" [ngModel]="soAndamento()" (ngModelChange)="soAndamento.set($event)" />
            Só em andamento
          </label>
        </aside>

        <section>
          <div class="lista-topo">
            <span class="muted">
              @if (carregando()) { Carregando casos... } @else { Encontramos {{ visiveis().length }} {{ visiveis().length === 1 ? 'caso' : 'casos' }} }
            </span>
            <div class="field">
              <label for="ordem">Ordenar por</label>
              <select id="ordem" name="ordem" [ngModel]="ordem()" (ngModelChange)="ordem.set($event)">
                <option value="relevancia">Relevância</option>
                <option value="menor">Menor tempo</option>
                <option value="maior">Maior tempo</option>
                <option value="dificuldade">Dificuldade</option>
              </select>
            </div>
          </div>

          @if (!carregando() && visiveis().length === 0) {
            <p class="muted">Nenhum caso encontrado com esses filtros.</p>
          }

          <div class="grade-casos">
            @for (c of visiveis(); track c.id) {
              <article class="caso-card">
                <div class="capa">
                  <div class="capa-img" [style.background-image]="'url(' + capaDoCaso(c) + ')'"></div>
                  <span class="badge selo" [class]="'badge selo dif-' + c.dificuldade">{{ rotulo(c.dificuldade) }}</span>
                  @if (emAndamento()[c.id]) {
                    <span class="selo-extra">Em andamento</span>
                  }
                </div>
                <div class="corpo">
                  <h2>{{ c.titulo }}</h2>
                  <p class="resumo">{{ c.descricaoCrime }}</p>
                  <div class="rodape">
                    <span class="tempo"><app-icone nome="relogio" [tamanho]="15" /> {{ c.limiteHoras }}h</span>
                    <button class="btn btn-primary btn-pequeno" (click)="investigar(c)" [disabled]="ocupado()">
                      {{ emAndamento()[c.id] ? 'Continuar' : 'Investigar' }}
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>
        </section>
      </div>
    </div>
  `,
})
export class CasosPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly pilulas = [
    { valor: '', nome: 'Todos' },
    { valor: 'FACIL', nome: 'Fácil' },
    { valor: 'MEDIO', nome: 'Médio' },
    { valor: 'DIFICIL', nome: 'Difícil' },
  ];

  readonly capaDoCaso = capaDoCaso;
  readonly casos = signal<Caso[]>([]);
  // casoId -> id da sessao em andamento
  readonly emAndamento = signal<Record<number, number>>({});
  readonly carregando = signal(true);
  readonly ocupado = signal(false);
  readonly erro = signal('');

  readonly busca = signal('');
  readonly dificuldade = signal('');
  readonly tempoMax = signal(0);
  readonly soAndamento = signal(false);
  readonly ordem = signal('relevancia');

  readonly visiveis = computed(() => {
    const texto = this.busca().trim().toLowerCase();
    let lista = this.casos().filter((c) => {
      if (this.dificuldade() && c.dificuldade !== this.dificuldade()) return false;
      if (this.tempoMax() > 0 && c.limiteHoras > this.tempoMax()) return false;
      if (this.soAndamento() && !this.emAndamento()[c.id]) return false;
      if (texto && !(c.titulo + ' ' + c.descricaoCrime).toLowerCase().includes(texto)) return false;
      return true;
    });

    switch (this.ordem()) {
      case 'menor':
        lista = [...lista].sort((a, b) => a.limiteHoras - b.limiteHoras);
        break;
      case 'maior':
        lista = [...lista].sort((a, b) => b.limiteHoras - a.limiteHoras);
        break;
      case 'dificuldade':
        lista = [...lista].sort(
          (a, b) => (ORDEM_DIFICULDADE[a.dificuldade] ?? 9) - (ORDEM_DIFICULDADE[b.dificuldade] ?? 9),
        );
        break;
    }
    return lista;
  });

  ngOnInit(): void {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.erro.set('');
    this.carregando.set(true);
    try {
      const [casos, sessoes] = await Promise.all([this.api.casos(), this.api.minhasSessoes()]);
      this.casos.set(casos);

      const mapa: Record<number, number> = {};
      for (const s of sessoes) {
        if (s.status === 'EM_ANDAMENTO') {
          mapa[s.casoId] = s.id;
        }
      }
      this.emAndamento.set(mapa);
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar os casos.'));
    } finally {
      this.carregando.set(false);
    }
  }

  async investigar(caso: Caso): Promise<void> {
    this.erro.set('');
    const existente = this.emAndamento()[caso.id];
    if (existente) {
      await this.router.navigate(['/sessao', existente]);
      return;
    }

    this.ocupado.set(true);
    try {
      const sessao = await this.api.iniciar(caso.id);
      await this.router.navigate(['/sessao', sessao.id]);
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }

  rotulo(dificuldade: string): string {
    return { FACIL: 'Fácil', MEDIO: 'Médio', DIFICIL: 'Difícil' }[dificuldade] ?? dificuldade;
  }
}
