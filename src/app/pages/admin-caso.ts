import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { mensagemDeErro } from '../core/erros';
import {
  Arma,
  Caso,
  Depoimento,
  Motivacao,
  NovaPista,
  NovoDepoimento,
  NovoSuspeito,
  Pista,
  Solucao,
  Suspeito,
} from '../core/models';

interface DepoimentosDoSuspeito {
  suspeito: Suspeito;
  itens: Depoimento[];
}

@Component({
  selector: 'app-admin-caso',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/admin/casos" class="muted">← Voltar aos casos</a>

      @if (caso(); as c) {
        <h1>{{ c.titulo }}</h1>
        <p class="muted">{{ c.dificuldade }} · {{ c.limiteHoras }}h</p>
      }

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      <!-- SUSPEITOS -->
      <section class="card">
        <h2>Suspeitos</h2>
        <ul class="lista-simples">
          @for (s of suspeitos(); track s.id) {
            <li class="item-linha">
              <span><strong>{{ s.nome }}</strong> — {{ s.ocupacao }}</span>
              <button class="btn btn-perigo btn-pequeno" (click)="removerSuspeito(s)" [disabled]="ocupado()">Remover</button>
            </li>
          }
        </ul>
        <form (ngSubmit)="addSuspeito()">
          <div class="grid tres">
            <div class="field"><label for="s-nome">Nome</label>
              <input id="s-nome" name="s-nome" [(ngModel)]="novoSuspeito.nome" required /></div>
            <div class="field"><label for="s-ocup">Ocupação</label>
              <input id="s-ocup" name="s-ocup" [(ngModel)]="novoSuspeito.ocupacao" /></div>
            <div class="field"><label for="s-rel">Relação com a vítima</label>
              <input id="s-rel" name="s-rel" [(ngModel)]="novoSuspeito.relacaoVitima" /></div>
          </div>
          <div class="field"><label for="s-bio">Biografia</label>
            <textarea id="s-bio" name="s-bio" rows="2" [(ngModel)]="novoSuspeito.biografia"></textarea></div>
          <button class="btn btn-primary" type="submit" [disabled]="ocupado() || !novoSuspeito.nome">Adicionar suspeito</button>
        </form>
      </section>

      <!-- ARMAS E MOTIVACOES -->
      <div class="grid">
        <section class="card">
          <h2>Armas</h2>
          <ul class="lista-simples">
            @for (a of armas(); track a.id) {
              <li class="item-linha"><span>{{ a.nome }}</span>
                <button class="btn btn-perigo btn-pequeno" (click)="removerArma(a)" [disabled]="ocupado()">Remover</button></li>
            }
          </ul>
          <form (ngSubmit)="addArma()" class="linha-form">
            <input name="arma" placeholder="Nova arma" [(ngModel)]="novaArma" />
            <button class="btn btn-primary" type="submit" [disabled]="ocupado() || !novaArma">Adicionar</button>
          </form>
        </section>

        <section class="card">
          <h2>Motivações</h2>
          <ul class="lista-simples">
            @for (m of motivacoes(); track m.id) {
              <li class="item-linha"><span>{{ m.descricao }}</span>
                <button class="btn btn-perigo btn-pequeno" (click)="removerMotivacao(m)" [disabled]="ocupado()">Remover</button></li>
            }
          </ul>
          <form (ngSubmit)="addMotivacao()" class="linha-form">
            <input name="mot" placeholder="Nova motivação" [(ngModel)]="novaMotivacao" />
            <button class="btn btn-primary" type="submit" [disabled]="ocupado() || !novaMotivacao">Adicionar</button>
          </form>
        </section>
      </div>

      <!-- PISTAS -->
      <section class="card">
        <h2>Pistas</h2>
        <ul class="lista-simples">
          @for (p of pistas(); track p.id) {
            <li class="item-linha">
              <span><strong>{{ p.nome }}</strong> (nível {{ p.nivelRevelacao }}) — {{ p.descricao }}</span>
              <button class="btn btn-perigo btn-pequeno" (click)="removerPista(p)" [disabled]="ocupado()">Remover</button>
            </li>
          }
        </ul>
        <form (ngSubmit)="addPista()">
          <div class="grid tres">
            <div class="field"><label for="p-nome">Nome</label>
              <input id="p-nome" name="p-nome" [(ngModel)]="novaPista.nome" required /></div>
            <div class="field"><label for="p-niv">Nível de revelação</label>
              <input id="p-niv" name="p-niv" type="number" min="1" [(ngModel)]="novaPista.nivelRevelacao" /></div>
            <div class="field"><label for="p-custo">Custo em horas</label>
              <input id="p-custo" name="p-custo" type="number" min="0" [(ngModel)]="novaPista.custoHoras" /></div>
          </div>
          <div class="field"><label for="p-desc">Descrição</label>
            <textarea id="p-desc" name="p-desc" rows="2" [(ngModel)]="novaPista.descricao"></textarea></div>
          <button class="btn btn-primary" type="submit" [disabled]="ocupado() || !novaPista.nome || !novaPista.descricao">Adicionar pista</button>
        </form>
      </section>

      <!-- DEPOIMENTOS -->
      <section class="card">
        <h2>Depoimentos</h2>
        @for (grupo of depoimentos(); track grupo.suspeito.id) {
          <h4>{{ grupo.suspeito.nome }}</h4>
          <ul class="lista-simples">
            @for (d of grupo.itens; track d.id) {
              <li class="item-linha">
                <span><strong>{{ d.topico }}</strong> ({{ d.custoHoras }}h) — {{ d.textoResposta }}
                  @if (d.pistaDesbloqueada) { <em> → libera "{{ d.pistaDesbloqueada.nome }}"</em> }</span>
                <button class="btn btn-perigo btn-pequeno" (click)="removerDepoimento(d)" [disabled]="ocupado()">Remover</button>
              </li>
            }
          </ul>
        }
        <form (ngSubmit)="addDepoimento()">
          <div class="grid tres">
            <div class="field"><label for="d-sus">Suspeito</label>
              <select id="d-sus" name="d-sus" [(ngModel)]="depSuspeitoId">
                <option [ngValue]="null">Selecione...</option>
                @for (s of suspeitos(); track s.id) { <option [ngValue]="s.id">{{ s.nome }}</option> }
              </select></div>
            <div class="field"><label for="d-top">Tópico</label>
              <input id="d-top" name="d-top" [(ngModel)]="novoDepoimento.topico" required /></div>
            <div class="field"><label for="d-custo">Custo em horas</label>
              <input id="d-custo" name="d-custo" type="number" min="0" [(ngModel)]="novoDepoimento.custoHoras" /></div>
          </div>
          <div class="field"><label for="d-txt">Texto da resposta</label>
            <textarea id="d-txt" name="d-txt" rows="2" [(ngModel)]="novoDepoimento.textoResposta"></textarea></div>
          <div class="field"><label for="d-pista">Pista que este depoimento libera (opcional)</label>
            <select id="d-pista" name="d-pista" [(ngModel)]="novoDepoimento.pistaDesbloqueadaId">
              <option [ngValue]="null">Nenhuma</option>
              @for (p of pistas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
            </select></div>
          <button class="btn btn-primary" type="submit"
                  [disabled]="ocupado() || depSuspeitoId === null || !novoDepoimento.topico || !novoDepoimento.textoResposta">
            Adicionar depoimento
          </button>
        </form>
      </section>

      <!-- SOLUCAO -->
      <section class="card">
        <h2>Solução do caso</h2>
        @if (solucao(); as sol) {
          <p class="alert alert-ok">Atual: <strong>{{ sol.suspeito }}</strong> com <strong>{{ sol.arma }}</strong>, por <strong>{{ sol.motivacao }}</strong>.</p>
        } @else {
          <p class="alert alert-erro">Este caso ainda não tem solução. Sem ela, ninguém consegue acusar.</p>
        }
        <div class="grid tres">
          <div class="field"><label for="so-s">Culpado</label>
            <select id="so-s" name="so-s" [(ngModel)]="solSuspeitoId">
              <option [ngValue]="null">Selecione...</option>
              @for (s of suspeitos(); track s.id) { <option [ngValue]="s.id">{{ s.nome }}</option> }
            </select></div>
          <div class="field"><label for="so-a">Arma</label>
            <select id="so-a" name="so-a" [(ngModel)]="solArmaId">
              <option [ngValue]="null">Selecione...</option>
              @for (a of armas(); track a.id) { <option [ngValue]="a.id">{{ a.nome }}</option> }
            </select></div>
          <div class="field"><label for="so-m">Motivação</label>
            <select id="so-m" name="so-m" [(ngModel)]="solMotivacaoId">
              <option [ngValue]="null">Selecione...</option>
              @for (m of motivacoes(); track m.id) { <option [ngValue]="m.id">{{ m.descricao }}</option> }
            </select></div>
        </div>
        <button class="btn btn-primary" (click)="salvarSolucao()"
                [disabled]="ocupado() || solSuspeitoId === null || solArmaId === null || solMotivacaoId === null">
          Salvar solução
        </button>
      </section>
    </div>
  `,
})
export class AdminCasoPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly rota = inject(ActivatedRoute);

  readonly caso = signal<Caso | null>(null);
  readonly suspeitos = signal<Suspeito[]>([]);
  readonly armas = signal<Arma[]>([]);
  readonly motivacoes = signal<Motivacao[]>([]);
  readonly pistas = signal<Pista[]>([]);
  readonly depoimentos = signal<DepoimentosDoSuspeito[]>([]);
  readonly solucao = signal<Solucao | null>(null);
  readonly erro = signal('');
  readonly ocupado = signal(false);

  novoSuspeito: NovoSuspeito = { nome: '', ocupacao: '', biografia: '', relacaoVitima: '' };
  novaArma = '';
  novaMotivacao = '';
  novaPista: NovaPista = { nome: '', descricao: '', nivelRevelacao: 1, custoHoras: 1 };
  depSuspeitoId: number | null = null;
  novoDepoimento: NovoDepoimento = { topico: '', textoResposta: '', pistaDesbloqueadaId: null, custoHoras: 1 };
  solSuspeitoId: number | null = null;
  solArmaId: number | null = null;
  solMotivacaoId: number | null = null;

  private casoId = 0;

  ngOnInit(): void {
    this.casoId = Number(this.rota.snapshot.paramMap.get('id'));
    void this.recarregar();
  }

  private async recarregar(): Promise<void> {
    try {
      const [caso, suspeitos, armas, motivacoes, pistas, solucao] = await Promise.all([
        this.api.caso(this.casoId),
        this.api.suspeitos(this.casoId),
        this.api.armas(this.casoId),
        this.api.motivacoes(this.casoId),
        this.api.pistas(this.casoId),
        this.api.solucao(this.casoId),
      ]);
      const depoimentos = await Promise.all(
        suspeitos.map(async (s) => ({ suspeito: s, itens: await this.api.depoimentos(s.id) })),
      );

      this.caso.set(caso);
      this.suspeitos.set(suspeitos);
      this.armas.set(armas);
      this.motivacoes.set(motivacoes);
      this.pistas.set(pistas);
      this.depoimentos.set(depoimentos);
      this.solucao.set(solucao);
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar o caso.'));
    }
  }

  /** Executa uma acao, mostra o erro da API se houver e recarrega a tela. */
  private async executar(acao: () => Promise<unknown>, aposSucesso?: () => void): Promise<void> {
    this.erro.set('');
    this.ocupado.set(true);
    try {
      await acao();
      aposSucesso?.();
      await this.recarregar();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }

  addSuspeito(): Promise<void> {
    return this.executar(
      () => this.api.criarSuspeito(this.casoId, this.novoSuspeito),
      () => (this.novoSuspeito = { nome: '', ocupacao: '', biografia: '', relacaoVitima: '' }),
    );
  }

  removerSuspeito(s: Suspeito): Promise<void> {
    return this.executar(() => this.api.removerSuspeito(s.id));
  }

  addArma(): Promise<void> {
    return this.executar(
      () => this.api.criarArma(this.casoId, this.novaArma),
      () => (this.novaArma = ''),
    );
  }

  removerArma(a: Arma): Promise<void> {
    return this.executar(() => this.api.removerArma(a.id));
  }

  addMotivacao(): Promise<void> {
    return this.executar(
      () => this.api.criarMotivacao(this.casoId, this.novaMotivacao),
      () => (this.novaMotivacao = ''),
    );
  }

  removerMotivacao(m: Motivacao): Promise<void> {
    return this.executar(() => this.api.removerMotivacao(m.id));
  }

  addPista(): Promise<void> {
    return this.executar(
      () => this.api.criarPista(this.casoId, this.novaPista),
      () => (this.novaPista = { nome: '', descricao: '', nivelRevelacao: 1, custoHoras: 1 }),
    );
  }

  removerPista(p: Pista): Promise<void> {
    return this.executar(() => this.api.removerPista(p.id));
  }

  addDepoimento(): Promise<void> {
    const suspeitoId = this.depSuspeitoId;
    if (suspeitoId === null) {
      return Promise.resolve();
    }
    return this.executar(
      () => this.api.criarDepoimento(suspeitoId, this.novoDepoimento),
      () =>
        (this.novoDepoimento = {
          topico: '',
          textoResposta: '',
          pistaDesbloqueadaId: null,
          custoHoras: 1,
        }),
    );
  }

  removerDepoimento(d: Depoimento): Promise<void> {
    return this.executar(() => this.api.removerDepoimento(d.id));
  }

  salvarSolucao(): Promise<void> {
    const { solSuspeitoId, solArmaId, solMotivacaoId } = this;
    if (solSuspeitoId === null || solArmaId === null || solMotivacaoId === null) {
      return Promise.resolve();
    }
    return this.executar(() =>
      this.api.definirSolucao(this.casoId, {
        suspeitoId: solSuspeitoId,
        armaId: solArmaId,
        motivacaoId: solMotivacaoId,
      }),
    );
  }
}
