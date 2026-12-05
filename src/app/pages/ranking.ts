import { Component, OnInit, inject, signal } from '@angular/core';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { mensagemDeErro } from '../core/erros';
import { RankingItem } from '../core/models';

@Component({
  selector: 'app-ranking',
  template: `
    <div class="container">
      <h1>Ranking dos detetives</h1>

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      <table class="tabela">
        <thead><tr><th>#</th><th>Detetive</th><th>Pontos</th></tr></thead>
        <tbody>
          @for (r of itens(); track r.posicao) {
            <tr [class.eu]="r.nome === auth.usuario()?.nome">
              <td>{{ r.posicao }}</td>
              <td>{{ r.nome }}</td>
              <td>{{ r.pontuacao }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class RankingPage implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly itens = signal<RankingItem[]>([]);
  readonly erro = signal('');

  async ngOnInit(): Promise<void> {
    try {
      this.itens.set(await this.api.ranking());
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar o ranking.'));
    }
  }
}
