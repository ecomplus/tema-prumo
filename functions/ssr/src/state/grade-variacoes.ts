/*
 * Busca em lote das variações dos produtos da vitrine.
 *
 * O `search/v1` devolve `has_variations` mas não as variações. Para mostrar a
 * grade no card seria uma requisição por produto — 12 ou mais por tela, para
 * uma prateleira que cabe numa consulta só.
 *
 * Aqui os cards enfileiram o id e um debounce curto dispara UMA requisição com
 * todos. Cada card recebe a sua parte por promessa. É o mesmo padrão que o
 * `use-product-card` do pacote usa para revalidar estoque — inclusive o
 * intervalo, curto o bastante para não atrasar a primeira pintura e longo o
 * bastante para a prateleira inteira entrar no mesmo lote.
 */
import api from '@cloudcommerce/api';
import { useDebounceFn } from '@vueuse/core';

type Variacao = {
  _id: string;
  name?: string;
  quantity?: number;
  specifications?: Record<string, Array<{ text?: string; value?: string }>>;
};

const fila = new Set<string>();
const aguardando = new Map<string, Array<(v: Variacao[]) => void>>();

const despachar = useDebounceFn(async () => {
  const ids = [...fila];
  if (!ids.length) return;
  fila.clear();
  let porId = new Map<string, Variacao[]>();
  try {
    const { data } = await api.get(
      `products?_id=${ids.join(',')}&fields=_id,variations&limit=${ids.length}` as any,
    );
    porId = new Map(
      ((data as any).result || []).map((p: any) => [p._id, p.variations || []]),
    );
  } catch (err) {
    console.error('grade-variacoes:', err);
  }
  /* Resolve todo mundo, inclusive quem não veio: promessa pendente trava o card. */
  ids.forEach((id) => {
    const cbs = aguardando.get(id) || [];
    aguardando.delete(id);
    cbs.forEach((cb) => cb(porId.get(id) || []));
  });
}, 60);

export const pedirGrade = (id: string): Promise<Variacao[]> => {
  return new Promise((resolve) => {
    const cbs = aguardando.get(id) || [];
    cbs.push(resolve);
    aguardando.set(id, cbs);
    fila.add(id);
    despachar();
  });
};
