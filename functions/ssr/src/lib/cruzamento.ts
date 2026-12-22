/*
 * Cruza duas especificações do catálogo e diz quais combinações existem.
 *
 * O atalho por dois filtros só ajuda se nenhum clique cair em lista vazia. Em
 * vez de listar as combinações à mão, a seção pergunta ao cadastro: o par que
 * não tem produto aparece apagado e sem link.
 */
import api from '@cloudcommerce/api';
import { anexarSpecs, listaSpec, valorSpec } from '~/lib/specs';

export const cruzar = async (categorias: string[], linha: string, coluna: string) => {
  const pares = new Set<string>();
  const filtro = categorias.map((nome) => `&categories.name=${encodeURIComponent(nome)}`).join('');
  try {
    const { data } = await api.get(`search/v1?limit=100${filtro}` as 'search/v1');
    const produtos = data.result as any[];
    await anexarSpecs(produtos);
    produtos.forEach(({ specifications }) => {
      listaSpec(specifications, linha).forEach((a) => {
        listaSpec(specifications, coluna).forEach((b) => pares.add(`${valorSpec(a)}|${valorSpec(b)}`));
      });
    });
  } catch (err) {
    console.error('cruzamento:', err);
  }
  return {
    isVazio: !pares.size,
    existe: (a: string, b: string) => pares.has(`${valorSpec(a)}|${valorSpec(b)}`),
  };
};
