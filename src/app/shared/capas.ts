import { Caso } from '../core/models';

/**
 * Imagem da capa de um caso. Se o caso tiver imagemCapa cadastrada, ela vence;
 * senao usamos as imagens da pasta public/img escolhidas pelo titulo.
 */
export function capaDoCaso(caso: Pick<Caso, 'titulo' | 'imagemCapa'>): string {
  if (caso.imagemCapa) {
    return caso.imagemCapa;
  }
  const titulo = caso.titulo.toLowerCase();
  if (titulo.includes('mansão') || titulo.includes('mansao')) return '/img/capa-mansao.jpg';
  if (titulo.includes('diamante')) return '/img/capa-diamante.jpg';
  if (titulo.includes('expresso') || titulo.includes('trem')) return '/img/capa-expresso.jpg';
  return '/img/capa-generica.jpg';
}
