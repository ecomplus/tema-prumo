<!--
  Vitrine de sugestão dentro do carrinho.

  NÃO reaproveita o ProductCard, e por medida: o card de prateleira tem imagem
  quadrada grande, selo, preço parcelado e linha de compra própria. Dois deles
  empilhados empurram o botão de fechar pedido para fora da tela, que é o
  oposto do que a barra lateral existe para fazer.

  Aqui a linha é horizontal e mostra só o que decide um add-on: foto pequena,
  nome, preço final e comprar. Sem parcelamento, sem cashback, sem selo.

  Produto com variação não entra no carrinho em um clique — falta escolher a
  grade. Nesse caso o botão vira link para a ficha.

  Os IDs vêm de `~/state/cart-suggested-products`, que resolve grafo de
  recomendação com queda para a categoria do item do carrinho.
-->
<template>
  <div v-if="products.length" class="border-t border-base-200 p-4">
    <h3 class="mb-3 text-xs font-semibold uppercase tracking-wide
      text-base-500">
      Fecha o look
    </h3>
    <ul class="grid gap-3">
      <li
        v-for="product in products"
        :key="product._id"
        class="flex items-center gap-3"
      >
        <ALink :href="`/${product.slug}`" class="shrink-0">
          <AImg
            v-if="picture(product)"
            :picture="picture(product)"
            :alt="name(product)"
            class="size-14 overflow-hidden rounded object-cover"
          />
          <span v-else class="block size-14 rounded bg-base-100"></span>
        </ALink>

        <div class="min-w-0 flex-auto">
          <ALink
            :href="`/${product.slug}`"
            class="line-clamp-2 text-sm leading-snug text-base-700
            hover:underline"
          >{{ name(product) }}</ALink>
          <Prices
            :product="product"
            :has-cashback="false"
            :has-price-options="false"
            class="mt-0.5 text-xs"
          />
        </div>

        <button
          v-if="!hasVariations(product)"
          class=":uno: shrink-0 ui-btn-sm ui-btn-primary"
          @click="buy(product)"
        >
          {{ $t.i19buy }}
        </button>
        <ALink
          v-else
          :href="`/${product.slug}`"
          class=":uno: shrink-0 ui-btn-sm ui-btn-primary"
        >
          {{ $t.i19buy }}
        </ALink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { ResourceId, SearchItem } from '@cloudcommerce/types';
import { name as getName, img as getImg } from '@ecomplus/utils';
import { addProductToCart } from '@@sf/state/shopping-cart';
import { useProductShelf } from '@@sf/composables/use-product-shelf';
import Prices from '~/components/Prices.vue';

const props = defineProps<{
  orderedProductIds: ResourceId[];
}>();

const { products } = useProductShelf({
  orderedProductIds: props.orderedProductIds,
  limit: 2,
});

const name = (product: SearchItem) => getName(product);
const picture = (product: SearchItem) => {
  const pic = product.pictures?.[0];
  return pic ? getImg(pic) : null;
};
const hasVariations = (product: SearchItem) => {
  return Boolean(product.has_variations || product.variations?.length);
};
const buy = (product: SearchItem) => {
  addProductToCart(product);
};
</script>
