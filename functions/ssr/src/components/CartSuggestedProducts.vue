<!--
  Vitrine de sugestao dentro do carrinho.

  Dois itens, nao mais: a barra lateral e estreita e a vitrine nao pode
  competir com o botao de fechar pedido, que e o objetivo da tela.

  Os IDs vem de `~/state/cart-suggested-products`, que resolve grafo de
  recomendacao com queda para a categoria do item do carrinho. Ver o comentario
  daquele arquivo para o porque da queda.
-->
<template>
  <div class="px-4 pb-4 pt-2">
    <h3 class="mb-3 text-sm font-semibold uppercase tracking-wide text-base-600">
      Fecha o look
    </h3>
    <div class="flex gap-3 overflow-x-auto">
      <ProductCard
        v-for="product in products"
        :key="product._id"
        class="w-1/2 shrink-0"
        :product="product"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ResourceId } from '@cloudcommerce/types';
import { useProductShelf } from '@@sf/composables/use-product-shelf';
import ProductCard from '~/components/ProductCard.vue';

const props = defineProps<{
  orderedProductIds: ResourceId[];
}>();

const { products } = useProductShelf({
  orderedProductIds: props.orderedProductIds,
  limit: 2,
});
</script>
