import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { API_URL, CLIENT_ID, CLIENT_SECRET } from './config';
import { Perfil, TokenResponse } from './models';

/**
 * Login OAuth2 (password) e renovacao pelo refresh token.
 * - O access token fica so em memoria (signal): nao vai para localStorage.
 * - O refresh token fica num cookie HttpOnly que o navegador envia sozinho
 *   (por isso withCredentials nas chamadas de /oauth/token e /tokens/revoke).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly accessToken = signal<string | null>(null);
  readonly usuario = signal<Perfil | null>(null);
  readonly logado = computed(() => this.usuario() !== null);
  readonly admin = computed(
    () => this.usuario()?.permissoes.includes('ROLE_CADASTRAR_CASO') ?? false,
  );

  private renovando: Promise<boolean> | null = null;

  token(): string | null {
    return this.accessToken();
  }

  private cabecalhoCliente(): HttpHeaders {
    return new HttpHeaders({ Authorization: 'Basic ' + btoa(`${CLIENT_ID}:${CLIENT_SECRET}`) });
  }

  async login(email: string, senha: string): Promise<void> {
    const corpo = new HttpParams()
      .set('username', email)
      .set('password', senha)
      .set('grant_type', 'password');

    const resposta = await firstValueFrom(
      this.http.post<TokenResponse>(`${API_URL}/oauth/token`, corpo, {
        headers: this.cabecalhoCliente(),
        withCredentials: true,
      }),
    );
    this.accessToken.set(resposta.access_token);
    await this.carregarPerfil();
  }

  async carregarPerfil(): Promise<void> {
    const perfil = await firstValueFrom(this.http.get<Perfil>(`${API_URL}/usuarios/me`));
    this.usuario.set(perfil);
  }

  /** Tenta trocar o refresh token (cookie) por um novo access token. Chamadas simultaneas dividem a mesma tentativa. */
  renovar(): Promise<boolean> {
    if (!this.renovando) {
      this.renovando = this.executarRenovacao().finally(() => {
        this.renovando = null;
      });
    }
    return this.renovando;
  }

  private async executarRenovacao(): Promise<boolean> {
    try {
      const corpo = new HttpParams().set('grant_type', 'refresh_token');
      const resposta = await firstValueFrom(
        this.http.post<TokenResponse>(`${API_URL}/oauth/token`, corpo, {
          headers: this.cabecalhoCliente(),
          withCredentials: true,
        }),
      );
      this.accessToken.set(resposta.access_token);
      return true;
    } catch {
      return false;
    }
  }

  /** Chamado ao abrir o app: se ainda existe cookie de refresh valido, restaura a sessao sem pedir senha. */
  async restaurarSessao(): Promise<void> {
    if (await this.renovar()) {
      try {
        await this.carregarPerfil();
      } catch {
        this.limpar();
      }
    }
  }

  limpar(): void {
    this.accessToken.set(null);
    this.usuario.set(null);
  }

  async sair(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.delete(`${API_URL}/tokens/revoke`, { withCredentials: true }),
      );
    } catch {
      // mesmo que a API falhe, o usuario sai da tela
    }
    this.limpar();
    await this.router.navigateByUrl('/login');
  }
}
