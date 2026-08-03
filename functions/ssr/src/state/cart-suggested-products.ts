/*
 * IDs de produto sugeridos a partir do que já está no carrinho.
 *
 * A abordagem é a mesma da Tia Sônia (commit 2046aa3): observa o primeiro item
 * do carrinho e consulta o grafo de recomendação em `apx-graphs`, com
 * `recommended` primeiro e `related` como segunda tentativa.
 *
 * A DIFERENÇA está no terceiro passo. O grafo é construído a partir do
 * histórico de pedidos, e a loja de demonstração (1011) não tem histórico:
 * `recommended` e `related` devolvem `data: []` para todo produto. Copiar o
 * comportamento da Tia Sônia ao pé da letra deixaria a vitrine invisível em
 * todos os dez temas — que é justamente o que a demo precisa mostrar.
 *
 * Por isso existe o passo 3: cair na categoria do próprio item do carrinho.
 * Numa loja com histórico ele quase nunca é usado; numa loja nova, é o que
 * evita a vitrine vazia no primeiro mês de operação — o problema clássico de
 * partida a frio de qualquer sistema de recomendação.
 *
 * NÃO usar "mais vendidos" como fallback: o catálogo desta demo é
 * compartilhado entre os dez nichos, e o topo de vendas devolve notebook para
 * a loja de ração. Categoria é o que mantém a sugestão dentro do nicho.
 */
import type { ResourceId } from '@cloudcommerce/types';
import { ref, watch } from 'vue';
import api from '@cloudcommerce/api';
import { shoppingCart } from '@@sf/state/shopping-cart';

export const suggestedProductIds = ref<ResourceId[]>([]);

const fetchGraph = async (
  productId: ResourceId,
  matchType: 'recommended' | 'related',
) => {
  try {
    const res = await fetch(
      `https://apx-graphs.e-com.plus/api/v1/products/${productId}/${matchType}.json`,
      { headers: { 'X-Store-ID': `${window.ECOM_STORE_ID}` } },
    );
    if (!res.ok) return [];
    const { results } = await res.json();
    const rows: Array<{ row: ResourceId[] }> = results?.[0]?.data || [];
    return rows.map(({ row }) => row[0]).filter(Boolean);
  } catch (err) {
    console.error(err);
    return [];
  }
};

const fetchSameCategory = async (productId: ResourceId) => {
  try {
    const { data } = await api.get(`products/${productId}`);
    const categoryName = (data as any).categories?.[0]?.name;
    if (!categoryName) return [];
    const search = await api.get(
      'search/v1?limit=12&sort=-sales'
        + `&categories.name=${encodeURIComponent(categoryName)}`,
    );
    return search.data.result.map(({ _id }) => _id as ResourceId);
  } catch (err) {
    console.error(err);
    return [];
  }
};

let lastProductId: ResourceId | undefined;
watch(
  () => shoppingCart.items[0]?.product_id as ResourceId | undefined,
  async (productId) => {
    if (!productId) {
      suggestedProductIds.value = [];
      lastProductId = undefined;
      return;
    }
    if (productId === lastProductId) return;
    lastProductId = productId;
    let ids = await fetchGraph(productId, 'recommended');
    if (!ids.length) {
      ids = await fetchGraph(productId, 'related');
    }
    if (!ids.length) {
      ids = await fetchSameCategory(productId);
    }
    /* O carrinho pode ter mudado durante os `await`. */
    if (productId !== lastProductId) return;
    const cartProductIds = new Set(shoppingCart.items.map((item) => {
      return item.product_id;
    }));
    suggestedProductIds.value = ids.filter((id) => !cartProductIds.has(id));
  },
  { immediate: true },
);
