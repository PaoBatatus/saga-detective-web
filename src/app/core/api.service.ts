import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_URL } from './config';
import {
  Acusacao,
  Arma,
  Cadastro,
  Caso,
  DefinirSolucao,
  Depoimento,
  Interrogatorio,
  Motivacao,
  NovaPista,
  NovoCaso,
  NovoDepoimento,
  NovoSuspeito,
  Pagina,
  Perfil,
  Pista,
  RankingItem,
  Resultado,
  SessaoDetalhe,
  SessaoResumo,
  Solucao,
  Suspeito,
} from './models';

/** Todas as chamadas a API REST do Saga Detective. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  private get<T>(caminho: string, params?: Record<string, string | number>): Promise<T> {
    return firstValueFrom(this.http.get<T>(API_URL + caminho, { params }));
  }

  private post<T>(caminho: string, corpo: unknown): Promise<T> {
    return firstValueFrom(this.http.post<T>(API_URL + caminho, corpo));
  }

  private put<T>(caminho: string, corpo: unknown): Promise<T> {
    return firstValueFrom(this.http.put<T>(API_URL + caminho, corpo));
  }

  private async apagar(caminho: string): Promise<void> {
    await firstValueFrom(this.http.delete(API_URL + caminho));
  }

  // ---------------- usuarios e ranking ----------------

  cadastrar(dados: Cadastro): Promise<Perfil> {
    return this.post<Perfil>('/usuarios', dados);
  }

  ranking(): Promise<RankingItem[]> {
    return this.get<RankingItem[]>('/ranking');
  }

  // ---------------- casos ----------------

  async casos(dificuldade?: string): Promise<Caso[]> {
    const params: Record<string, string | number> = { size: 50 };
    if (dificuldade) {
      params['dificuldade'] = dificuldade;
    }
    const pagina = await this.get<Pagina<Caso>>('/casos', params);
    return pagina.content;
  }

  caso(id: number): Promise<Caso> {
    return this.get<Caso>(`/casos/${id}`);
  }

  criarCaso(caso: NovoCaso): Promise<Caso> {
    return this.post<Caso>('/casos', caso);
  }

  desativarCaso(id: number): Promise<void> {
    return this.apagar(`/casos/${id}`);
  }

  // ---------------- partida ----------------

  iniciar(casoId: number): Promise<SessaoDetalhe> {
    return this.post<SessaoDetalhe>('/sessoes', { casoId });
  }

  sessao(id: number): Promise<SessaoDetalhe> {
    return this.get<SessaoDetalhe>(`/sessoes/${id}`);
  }

  minhasSessoes(): Promise<SessaoResumo[]> {
    return this.get<SessaoResumo[]>('/sessoes/minhas');
  }

  interrogar(sessaoId: number, depoimentoId: number): Promise<Interrogatorio> {
    return this.post<Interrogatorio>(`/sessoes/${sessaoId}/interrogar`, { depoimentoId });
  }

  acusar(sessaoId: number, acusacao: Acusacao): Promise<Resultado> {
    return this.post<Resultado>(`/sessoes/${sessaoId}/acusar`, acusacao);
  }

  // ---------------- admin: suspeitos ----------------

  suspeitos(casoId: number): Promise<Suspeito[]> {
    return this.get<Suspeito[]>('/suspeitos', { casoId });
  }

  criarSuspeito(casoId: number, dados: NovoSuspeito): Promise<Suspeito> {
    return this.post<Suspeito>('/suspeitos', { ...dados, caso: { id: casoId } });
  }

  removerSuspeito(id: number): Promise<void> {
    return this.apagar(`/suspeitos/${id}`);
  }

  // ---------------- admin: depoimentos ----------------

  depoimentos(suspeitoId: number): Promise<Depoimento[]> {
    return this.get<Depoimento[]>(`/suspeitos/${suspeitoId}/depoimentos`);
  }

  criarDepoimento(suspeitoId: number, dados: NovoDepoimento): Promise<Depoimento> {
    return this.post<Depoimento>(`/suspeitos/${suspeitoId}/depoimentos`, dados);
  }

  removerDepoimento(id: number): Promise<void> {
    return this.apagar(`/depoimentos/${id}`);
  }

  // ---------------- admin: armas, motivacoes e pistas ----------------

  armas(casoId: number): Promise<Arma[]> {
    return this.get<Arma[]>(`/casos/${casoId}/armas`);
  }

  criarArma(casoId: number, nome: string): Promise<Arma> {
    return this.post<Arma>(`/casos/${casoId}/armas`, { nome });
  }

  removerArma(id: number): Promise<void> {
    return this.apagar(`/armas/${id}`);
  }

  motivacoes(casoId: number): Promise<Motivacao[]> {
    return this.get<Motivacao[]>(`/casos/${casoId}/motivacoes`);
  }

  criarMotivacao(casoId: number, descricao: string): Promise<Motivacao> {
    return this.post<Motivacao>(`/casos/${casoId}/motivacoes`, { descricao });
  }

  removerMotivacao(id: number): Promise<void> {
    return this.apagar(`/motivacoes/${id}`);
  }

  pistas(casoId: number): Promise<Pista[]> {
    return this.get<Pista[]>(`/casos/${casoId}/pistas`);
  }

  criarPista(casoId: number, dados: NovaPista): Promise<Pista> {
    return this.post<Pista>(`/casos/${casoId}/pistas`, dados);
  }

  removerPista(id: number): Promise<void> {
    return this.apagar(`/pistas/${id}`);
  }

  // ---------------- admin: solucao ----------------

  async solucao(casoId: number): Promise<Solucao | null> {
    try {
      return await this.get<Solucao>(`/casos/${casoId}/solucao`);
    } catch (erro) {
      if (erro instanceof HttpErrorResponse && erro.status === 404) {
        return null;
      }
      throw erro;
    }
  }

  definirSolucao(casoId: number, dados: DefinirSolucao): Promise<Solucao> {
    return this.put<Solucao>(`/casos/${casoId}/solucao`, dados);
  }
}
