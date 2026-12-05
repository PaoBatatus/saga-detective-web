import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { mensagemDeErro } from '../core/erros';
import { SessaoResumo } from '../core/models';

@Component({
  selector: 'app-historico',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="container">
      <h1>Meu histórico</h1>

      @if (erro()) {
        <div class="alert alert-erro">{{ erro() }}</div>
      }

      @if (sessoes().length === 0 && !erro()) {
        <p class="muted">Você ainda não iniciou nenhuma investigação.</p>
      } @else {
        <table class="tabela">
          <thead>
            <tr><th>Caso</th><th>Status</th><th>Horas restantes</th><th>Pontos</th><th>Início</th><th></th></tr>
          </thead>
          <tbody>
            @for (s of sessoes(); track s.id) {
              <tr>
                <td>{{ s.casoTitulo }}</td>
                <td><span class="badge" [class]="'badge st-' + s.status">{{ rotulo(s.status) }}</span></td>
                <td>{{ s.horasRestantes }}h</td>
                <td>{{ s.pontuacao ?? '-' }}</td>
                <td>{{ s.dataInicio | date: 'dd/MM/yyyy HH:mm' }}</td>
                <td><a [routerLink]="['/sessao', s.id]">Abrir</a></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class HistoricoPage implements OnInit {
  private readonly api = inject(ApiService);

  readonly sessoes = signal<SessaoResumo[]>([]);
  readonly erro = signal('');

  async ngOnInit(): Promise<void> {
    try {
      this.sessoes.set(await this.api.minhasSessoes());
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'Não foi possível carregar o histórico.'));
    }
  }

  rotulo(status: string): string {
    switch (status) {
      case 'EM_ANDAMENTO':
        return 'Em andamento';
      case 'SOLUCIONADO':
        return 'Solucionado';
      case 'FALHOU':
        return 'Falhou';
      default:
        return status;
    }
  }
}
