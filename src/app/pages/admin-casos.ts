import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { mensagemDeErro } from '../core/erros';
import { Caso, NovoCaso } from '../core/models';

@Component({
  selector: 'app-admin-casos',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <h1>Casos</h1>
      <p class="muted">Crie casos e monte o conteúdo de cada um: suspeitos, armas, motivações, pistas, depoimentos e a solução.</p>

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      <section class="card">
        <h2>Novo caso</h2>
        <form (ngSubmit)="criar()">
          <div class="grid tres">
            <div class="field">
              <label for="c-titulo">Título</label>
              <input id="c-titulo" name="titulo" [(ngModel)]="novo.titulo" required minlength="3" />
            </div>
            <div class="field">
              <label for="c-dif">Dificuldade</label>
              <select id="c-dif" name="dif" [(ngModel)]="novo.dificuldade">
                <option value="FACIL">Fácil</option>
                <option value="MEDIO">Médio</option>
                <option value="DIFICIL">Difícil</option>
              </select>
            </div>
            <div class="field">
              <label for="c-horas">Limite de horas</label>
              <input id="c-horas" name="horas" type="number" min="1" [(ngModel)]="novo.limiteHoras" required />
            </div>
          </div>
          <div class="field">
            <label for="c-desc">Descrição do crime</label>
            <textarea id="c-desc" name="desc" rows="3" [(ngModel)]="novo.descricaoCrime" required></textarea>
          </div>
          <button class="btn btn-primary" type="submit" [disabled]="ocupado()">Criar caso</button>
        </form>
      </section>

      <h2>Casos ativos</h2>
      <table class="tabela">
        <thead><tr><th>#</th><th>Título</th><th>Dificuldade</th><th>Horas</th><th></th></tr></thead>
        <tbody>
          @for (c of casos(); track c.id) {
            <tr>
              <td>{{ c.id }}</td>
              <td>{{ c.titulo }}</td>
              <td>{{ c.dificuldade }}</td>
              <td>{{ c.limiteHoras }}h</td>
              <td class="acoes">
                <a class="btn btn-secundario" [routerLink]="['/admin/casos', c.id]">Gerenciar</a>
                <button class="btn btn-perigo" (click)="desativar(c)" [disabled]="ocupado()">Desativar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminCasosPage implements OnInit {
  private readonly api = inject(ApiService);

  readonly casos = signal<Caso[]>([]);
  readonly erro = signal('');
  readonly ocupado = signal(false);

  novo: NovoCaso = { titulo: '', descricaoCrime: '', dificuldade: 'FACIL', limiteHoras: 8 };

  ngOnInit(): void {
    void this.carregar();
  }

  private async carregar(): Promise<void> {
    try {
      this.casos.set(await this.api.casos());
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar os casos.'));
    }
  }

  async criar(): Promise<void> {
    this.erro.set('');
    this.ocupado.set(true);
    try {
      await this.api.criarCaso(this.novo);
      this.novo = { titulo: '', descricaoCrime: '', dificuldade: 'FACIL', limiteHoras: 8 };
      await this.carregar();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }

  async desativar(caso: Caso): Promise<void> {
    this.erro.set('');
    this.ocupado.set(true);
    try {
      await this.api.desativarCaso(caso.id);
      await this.carregar();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
