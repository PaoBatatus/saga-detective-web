import { HttpErrorResponse } from '@angular/common/http';

/** Transforma um erro HTTP na mensagem que a API mandou (campo mensagemUsuario). */
export function mensagemDeErro(
  erro: unknown,
  padrao = 'Não foi possível concluir a operação.',
): string {
  if (erro instanceof HttpErrorResponse) {
    if (erro.status === 0) {
      return 'Servidor indisponível. Verifique se a API está rodando.';
    }
    if (erro.status === 403) {
      return 'Você não tem permissão para esta ação.';
    }
    const corpo: unknown = erro.error;
    if (Array.isArray(corpo) && corpo.length > 0) {
      const mensagens = corpo
        .map((item: { mensagemUsuario?: string }) => item?.mensagemUsuario ?? '')
        .filter((m) => m !== '');
      if (mensagens.length > 0) {
        return mensagens.join(' ');
      }
    }
  }
  return padrao;
}
