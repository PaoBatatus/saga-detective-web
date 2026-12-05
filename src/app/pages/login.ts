import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { mensagemDeErro } from '../core/erros';
import { Icone } from '../shared/icone';

// Contas de demonstracao criadas pelas migracoes do Flyway (so para este projeto).
const DEMO = {
  jogador: { email: 'jogador@saga.test', senha: 'senha123' },
  admin: { email: 'admin@saga.test', senha: 'SagaAdmin123' },
};

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, Icone],
  template: `
    <div class="auth-page">
      <aside class="auth-lado">
        <a class="brand" routerLink="/">
          <span class="brand-logo"><app-icone nome="busca" [tamanho]="18" /></span>
          <span>Saga <b>Detective</b></span>
        </a>
        <div>
          <h2>Cada pista conta. Cada hora também.</h2>
          <p class="muted">Entre para continuar suas investigações e subir no ranking dos detetives.</p>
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
          <h1 style="margin-top: 1.4rem">Bem-vindo de volta</h1>
          <p class="subtitulo">Entre para acompanhar suas investigações.</p>

          <div class="card">
            <form (ngSubmit)="entrar()">
              <div class="field">
                <label for="email">E-mail</label>
                <div class="campo-icone">
                  <app-icone nome="email" />
                  <input id="email" name="email" type="email" [(ngModel)]="email" required
                         placeholder="voce@email.com" autocomplete="username" />
                </div>
              </div>
              <div class="field">
                <label for="senha">Senha</label>
                <div class="campo-icone">
                  <app-icone nome="cadeado" />
                  <input id="senha" name="senha" [type]="mostrar() ? 'text' : 'password'" [(ngModel)]="senha" required
                         placeholder="Sua senha" autocomplete="current-password" />
                  <button class="olho" type="button" (click)="mostrar.set(!mostrar())" aria-label="Mostrar ou ocultar a senha">
                    <app-icone [nome]="mostrar() ? 'olho-off' : 'olho'" />
                  </button>
                </div>
              </div>

              @if (erro()) {
                <div class="alert alert-erro">{{ erro() }}</div>
              }

              <button class="btn btn-primary btn-block" type="submit" [disabled]="carregando() || !email || !senha">
                {{ carregando() ? 'Entrando...' : 'Entrar' }}
              </button>
            </form>

            <div class="divisor">ou use uma conta demo</div>
            <div class="demo-botoes">
              <button class="btn btn-escuro" type="button" (click)="demo('jogador')" [disabled]="carregando()">Usar conta demo: Jogador</button>
              <button class="btn btn-escuro" type="button" (click)="demo('admin')" [disabled]="carregando()">Usar conta demo: Administrador</button>
            </div>
          </div>

          <p class="muted center" style="margin-top: 1.2rem">Ainda não tem conta? <a routerLink="/cadastro">Cadastre-se</a></p>
        </div>
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  email = '';
  senha = '';
  readonly mostrar = signal(false);
  readonly erro = signal('');
  readonly carregando = signal(false);

  demo(tipo: 'jogador' | 'admin'): void {
    this.email = DEMO[tipo].email;
    this.senha = DEMO[tipo].senha;
    void this.entrar();
  }

  async entrar(): Promise<void> {
    this.erro.set('');
    this.carregando.set(true);
    try {
      await this.auth.login(this.email.trim(), this.senha);
      const retorno = this.rota.snapshot.queryParamMap.get('r');
      await this.router.navigateByUrl(retorno || '/casos');
    } catch (e) {
      this.erro.set(mensagemDeErro(e, 'E-mail ou senha inválidos.'));
    } finally {
      this.carregando.set(false);
    }
  }
}
