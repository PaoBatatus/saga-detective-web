import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { mensagemDeErro } from '../core/erros';
import { DepoimentoInfo, Interrogatorio, Resultado, SessaoDetalhe } from '../core/models';
import { iniciais } from '../shared/iniciais';

@Component({
  selector: 'app-mesa',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/casos" class="muted">← Voltar aos casos</a>

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      @if (sessao(); as s) {
        <header class="mesa-topo">
          <div>
            <h1>{{ s.casoTitulo }}</h1>
            <span class="badge" [class]="'badge dif-' + s.dificuldade">{{ s.dificuldade }}</span>
          </div>
          <div class="relogio">
            <strong>{{ s.horasRestantes }}h</strong>
            <span class="muted">restantes de {{ s.limiteHoras }}h</span>
            <div class="barra"><div class="barra-cheia" [style.width.%]="(s.horasRestantes / s.limiteHoras) * 100"></div></div>
          </div>
        </header>

        @if (s.status !== 'EM_ANDAMENTO') {
          <div class="alert" [class]="s.status === 'SOLUCIONADO' ? 'alert alert-ok' : 'alert alert-erro'">
            Investigação encerrada: <strong>{{ s.status === 'SOLUCIONADO' ? 'caso solucionado' : 'caso não solucionado' }}</strong>
            @if (s.pontuacao !== null) { — {{ s.pontuacao }} pontos }
          </div>
        }

        @if (resultado(); as r) {
          <section class="card resultado" [class.ganhou]="r.status === 'SOLUCIONADO'">
            <h2>{{ r.status === 'SOLUCIONADO' ? 'Caso resolvido!' : 'Acusação incorreta' }}</h2>
            <p class="pontos">+{{ r.pontuacao }} pontos</p>
            <ul class="lista-simples">
              <li>Culpado: <strong>{{ r.culpado }}</strong> {{ r.acertouSuspeito ? '✔' : '✘' }}</li>
              <li>Arma: <strong>{{ r.arma }}</strong> {{ r.acertouArma ? '✔' : '✘' }}</li>
              <li>Motivação: <strong>{{ r.motivacao }}</strong> {{ r.acertouMotivacao ? '✔' : '✘' }}</li>
            </ul>
            <a routerLink="/casos" class="btn btn-primary">Escolher outro caso</a>
          </section>
        }

        <section class="card">
          <h2>O crime</h2>
          <p>{{ s.descricaoCrime }}</p>
        </section>

        @if (ultimo(); as u) {
          <section class="card destaque">
            <h3>Último interrogatório — {{ u.suspeito }}</h3>
            <p class="muted">Sobre: {{ u.topico }}</p>
            <blockquote>{{ u.texto }}</blockquote>
            @if (u.pistaDescoberta) {
              <p class="alert alert-ok">Nova pista: <strong>{{ u.pistaDescoberta.nome }}</strong></p>
            }
          </section>
        }

        <h2>Suspeitos</h2>
        <div class="grid">
          @for (sus of s.suspeitos; track sus.id; let i = $index) {
            <article class="card suspeito">
              <div class="sus-foto" [style.background-position]="posFoto(i)"></div>
              <div class="sus-topo">
                <span class="avatar avatar-lg">{{ iniciais(sus.nome) }}</span>
                <div>
                  <h3>{{ sus.nome }}</h3>
                  <p class="muted">{{ sus.ocupacao }}@if (sus.relacaoVitima) { · {{ sus.relacaoVitima }} }</p>
                </div>
              </div>
              <p>{{ sus.biografia }}</p>

              <h4>Interrogatório</h4>
              @for (d of sus.depoimentos; track d.id) {
                @if (d.desbloqueado) {
                  <blockquote><strong>{{ d.topico }}</strong><br />{{ d.texto }}</blockquote>
                } @else {
                  <button class="btn btn-secundario btn-block" (click)="interrogar(d)"
                          [disabled]="!podeInterrogar(s, d)">
                    Perguntar sobre "{{ d.topico }}" (−{{ d.custoHoras }}h)
                  </button>
                }
              }
            </article>
          }
        </div>

        <section class="card">
          <h2>Pistas descobertas</h2>
          @if (s.pistas.length === 0) {
            <p class="muted">Nenhuma pista ainda. Interrogue os suspeitos para encontrá-las.</p>
          }
          <ul class="lista-simples">
            @for (p of s.pistas; track p.id) {
              <li><strong>{{ p.nome }}</strong> — {{ p.descricao }}</li>
            }
          </ul>
        </section>

        @if (s.status === 'EM_ANDAMENTO') {
          <section class="card acusacao">
            <h2>Fazer a acusação</h2>
            <p class="muted">Escolha o culpado, a arma e a motivação. Só dá para acusar uma vez.</p>
            <div class="grid tres">
              <div class="field">
                <label for="ac-s">Culpado</label>
                <select id="ac-s" name="ac-s" [(ngModel)]="suspeitoId">
                  <option [ngValue]="null">Selecione...</option>
                  @for (x of s.suspeitos; track x.id) { <option [ngValue]="x.id">{{ x.nome }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="ac-a">Arma</label>
                <select id="ac-a" name="ac-a" [(ngModel)]="armaId">
                  <option [ngValue]="null">Selecione...</option>
                  @for (x of s.armas; track x.id) { <option [ngValue]="x.id">{{ x.nome }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="ac-m">Motivação</label>
                <select id="ac-m" name="ac-m" [(ngModel)]="motivacaoId">
                  <option [ngValue]="null">Selecione...</option>
                  @for (x of s.motivacoes; track x.id) { <option [ngValue]="x.id">{{ x.nome }}</option> }
                </select>
              </div>
            </div>
            <button class="btn btn-perigo" (click)="acusar()"
                    [disabled]="ocupado() || suspeitoId === null || armaId === null || motivacaoId === null">
              Acusar
            </button>
          </section>
        }
      } @else if (!erro()) {
        <p class="muted">Carregando investigação...</p>
      }
    </div>
  `,
})
export class MesaPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly rota = inject(ActivatedRoute);

  readonly sessao = signal<SessaoDetalhe | null>(null);
  readonly ultimo = signal<Interrogatorio | null>(null);
  readonly resultado = signal<Resultado | null>(null);
  readonly erro = signal('');
  readonly ocupado = signal(false);
  readonly iniciais = iniciais;

  /** Cada suspeito mostra um pedaco diferente da imagem para as faixas nao ficarem iguais. */
  posFoto(i: number): string {
    const posicoes = ['15% 25%', '50% 40%', '85% 30%', '30% 75%', '70% 70%'];
    return posicoes[i % posicoes.length];
  }

  suspeitoId: number | null = null;
  armaId: number | null = null;
  motivacaoId: number | null = null;

  private id = 0;

  ngOnInit(): void {
    this.id = Number(this.rota.snapshot.paramMap.get('id'));
    void this.carregar();
  }

  private async carregar(): Promise<void> {
    try {
      this.sessao.set(await this.api.sessao(this.id));
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Investigação não encontrada.'));
    }
  }

  podeInterrogar(s: SessaoDetalhe, d: DepoimentoInfo): boolean {
    return !this.ocupado() && s.status === 'EM_ANDAMENTO' && s.horasRestantes >= d.custoHoras;
  }

  async interrogar(d: DepoimentoInfo): Promise<void> {
    this.erro.set('');
    this.ocupado.set(true);
    try {
      this.ultimo.set(await this.api.interrogar(this.id, d.id));
      await this.carregar();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }

  async acusar(): Promise<void> {
    if (this.suspeitoId === null || this.armaId === null || this.motivacaoId === null) {
      return;
    }
    this.erro.set('');
    this.ocupado.set(true);
    try {
      const r = await this.api.acusar(this.id, {
        suspeitoId: this.suspeitoId,
        armaId: this.armaId,
        motivacaoId: this.motivacaoId,
      });
      this.resultado.set(r);
      this.ultimo.set(null);
      await this.carregar();
      await this.auth.carregarPerfil(); // atualiza a pontuacao no topo
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
