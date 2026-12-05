export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface Perfil {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  pontuacaoGeral: number;
  permissoes: string[];
}

export interface Cadastro {
  nome: string;
  email: string;
  senha: string;
}

export interface Caso {
  id: number;
  titulo: string;
  descricaoCrime: string;
  dificuldade: string;
  limiteHoras: number;
  imagemCapa: string | null;
  ativo: boolean;
}

export interface NovoCaso {
  titulo: string;
  descricaoCrime: string;
  dificuldade: string;
  limiteHoras: number;
}

export interface Pagina<T> {
  content: T[];
}

// ---------------- partida ----------------

export interface SessaoResumo {
  id: number;
  casoId: number;
  casoTitulo: string;
  status: string;
  horasRestantes: number;
  pontuacao: number | null;
  dataInicio: string;
  dataFim: string | null;
}

export interface PistaInfo {
  id: number;
  nome: string;
  descricao: string;
}

export interface DepoimentoInfo {
  id: number;
  topico: string;
  custoHoras: number;
  desbloqueado: boolean;
  texto: string | null;
}

export interface SuspeitoInfo {
  id: number;
  nome: string;
  ocupacao: string | null;
  biografia: string | null;
  relacaoVitima: string | null;
  imagemUrl: string | null;
  depoimentos: DepoimentoInfo[];
}

export interface Opcao {
  id: number;
  nome: string;
}

export interface SessaoDetalhe {
  id: number;
  casoId: number;
  casoTitulo: string;
  descricaoCrime: string;
  dificuldade: string;
  limiteHoras: number;
  status: string;
  horasRestantes: number;
  pontuacao: number | null;
  suspeitos: SuspeitoInfo[];
  armas: Opcao[];
  motivacoes: Opcao[];
  pistas: PistaInfo[];
}

export interface Interrogatorio {
  depoimentoId: number;
  suspeito: string;
  topico: string;
  texto: string;
  pistaDescoberta: PistaInfo | null;
  horasRestantes: number;
}

export interface Acusacao {
  suspeitoId: number;
  armaId: number;
  motivacaoId: number;
}

export interface Resultado {
  status: string;
  pontuacao: number;
  acertouSuspeito: boolean;
  acertouArma: boolean;
  acertouMotivacao: boolean;
  culpado: string;
  arma: string;
  motivacao: string;
}

export interface RankingItem {
  posicao: number;
  nome: string;
  pontuacao: number;
}

// ---------------- admin ----------------

export interface Suspeito {
  id: number;
  nome: string;
  ocupacao: string | null;
  biografia: string | null;
  relacaoVitima: string | null;
}

export interface NovoSuspeito {
  nome: string;
  ocupacao: string;
  biografia: string;
  relacaoVitima: string;
}

export interface Arma {
  id: number;
  nome: string;
}

export interface Motivacao {
  id: number;
  descricao: string;
}

export interface Pista {
  id: number;
  nome: string;
  descricao: string;
  nivelRevelacao: number;
  custoHoras: number;
}

export interface NovaPista {
  nome: string;
  descricao: string;
  nivelRevelacao: number;
  custoHoras: number;
}

export interface Depoimento {
  id: number;
  topico: string;
  textoResposta: string;
  custoHoras: number;
  pistaDesbloqueada: Pista | null;
}

export interface NovoDepoimento {
  topico: string;
  textoResposta: string;
  pistaDesbloqueadaId: number | null;
  custoHoras: number;
}

export interface Solucao {
  casoId: number;
  suspeitoId: number;
  suspeito: string;
  armaId: number;
  arma: string;
  motivacaoId: number;
  motivacao: string;
}

export interface DefinirSolucao {
  suspeitoId: number;
  armaId: number;
  motivacaoId: number;
}
