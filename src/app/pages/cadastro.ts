import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { mensagemDeErro } from '../core/erros';
import { Icone } from '../shared/icone';

@Component({
  selector: 'app-cadastro',
  imports: [FormsModule, RouterLink, Icone],
  template: `
    <div class="auth-page">
      <aside class="auth-lado">
        <a class="brand" routerLink="/">
          <span class="brand-logo"><app-icone nome="busca" [tamanho]="18" /></span>
          <span>Saga <b>Detective</b></span>
        </a>
        <div>
          <h2>Vire um detetive em menos de um minuto.</h2>
          <p class="muted">Crie sua conta de jogador e abra o primeiro caso agora mesmo.</p>
        </div>
        <div class="numeros">
          <div><strong>3</strong><span>níveis</span></div>
          <div><strong>100+</strong><span>pontos por caso</span></div>
          <div><strong>3x</strong><span>bônus máximo</span></div>
        </div>
      </aside>

      <div class="auth-form">
        <div>
          <a routerLink="/" class="muted"><app-icone nome="seta-esq" [tamanho]="14" /> Voltar ao site</a>
          <h1 style="margin-top: 1.4rem">Criar conta</h1>
          <p class="subtitulo">Cadastre-se como jogador e comece a investigar.</p>

          <div class="card">
            <form (ngSubmit)="cadastrar()">
              <div class="field">
                <label for="nome">Nome</label>
                <div class="campo-icone">
                  <app-icone nome="usuario" />
                  <input id="nome" name="nome" [(ngModel)]="nome" required minlength="2" placeholder="Seu nome" />
                </div>
              </div>
              <div class="field">
                <label for="email">E-mail</label>
                <div class="campo-icone">
                  <app-icone nome="email" />
                  <input id="email" name="email" type="email" [(ngModel)]="email" required placeholder="voce@email.com" />
                </div>
              </div>
              <div class="field">
                <label for="senha">Senha (mínimo 6 caracteres)</label>
                <div class="campo-icone">
                  <app-icone nome="cadeado" />
                  <input id="senha" name="senha" type="password" [(ngModel)]="senha" required minlength="6" placeholder="Crie uma senha" />
                </div>
              </div>

              @if (erro()) {
                <div class="alert alert-erro">{{ erro() }}</div>
              }

              <button class="btn btn-primary btn-block" type="submit"
                      [disabled]="carregando() || !nome || !email || senha.length < 6">
                {{ carregando() ? 'Cadastrando...' : 'Cadastrar' }}
              </button>
            </form>
          </div>

          <p class="muted center" style="margin-top: 1.2rem">Já tem conta? <a routerLink="/login">Entrar</a></p>
        </div>
      </div>
    </div>
  `,
})
export class CadastroPage {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  nome = '';
  email = '';
  senha = '';
  readonly erro = signal('');
  readonly carregando = signal(false);

  async cadastrar(): Promise<void> {
    this.erro.set('');
    this.carregando.set(true);
    try {
      await this.api.cadastrar({ nome: this.nome.trim(), email: this.email.trim(), senha: this.senha });
      // Ja entra direto depois de cadastrar
      await this.auth.login(this.email.trim(), this.senha);
      await this.router.navigateByUrl('/casos');
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.carregando.set(false);
    }
  }
}
