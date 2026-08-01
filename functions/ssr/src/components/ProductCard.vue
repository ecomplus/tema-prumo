<!--
  Card de produto — variante Prumo (moda masculina). Referência: Reserva.

  Deliberadamente o oposto do card da loja feminina: mesma proporção 3:4, mas
  com régua superior marcando o bloco de texto, nome em CAIXA ALTA pesada e
  botão de comprar visível no hover. O comprador masculino repõe item conhecido
  — o atalho de compra faz sentido aqui e não faz na descoberta feminina.
-->
<template>
  <article
    ref="card"
    :data-sku="product.sku"
    class="group relative mx-auto h-full max-w-[350px] py-2"
  >
    <ALink :href="link" class="flex h-full flex-col">
      <div class="relative overflow-hidden bg-base-200">
        <span v-if="images?.length" class="text-xs text-opacity-70">
          <AImg
            :picture="images[0]"
            :alt="title"
            class="block aspect-[3/4] w-full object-cover"
          />
          <AImg
            v-if="!isMobile && images[1] && wasHoveredOnce"
            :picture="images[1]"
            :alt="title"
            class="absolute left-0 top-0 z-10 block aspect-[3/4] w-full
            object-cover text-transparent opacity-0 transition-opacity
            group-hover:opacity-100 motion-safe:duration-300"
          />
        </span>
        <div v-else class="aspect-[3/4] w-full bg-base-200" />
        <span
          v-if="discountPercentage"
          class=":uno: absolute right-2 top-2 z-20 rounded-sm bg-secondary
          px-2 py-0.5 text-xs font-bold uppercase text-white"
        >
          -{{ discountPercentage }}%
        </span>
      </div>

      <div class="mt-3 flex grow flex-col justify-between border-t-2
        border-base-900 pt-3">
        <component
          :is="headingTag"
          class="line-clamp-2 font-brand text-sm font-extrabold uppercase
          leading-tight tracking-wide no-underline"
          :class="isActive ? 'text-base-900' : 'text-base-500'"
        >
          {{ title }}
        </component>
        <div class="pt-2">
          <div v-if="isActive" class="[&_*]:font-semibold">
            <Prices :product="product" />
          </div>
          <span v-else class="bg-warning-100 text-warning-700 ui-badge">
            {{ !isInStock ? $t.i19outOfStock : $t.i19inactive }}
          </span>
        </div>
        <div v-if="isFailedToCart" class="pt-1 text-sm text-warning-800">
          {{ $t.i19someItemIsUnavailable }}
        </div>
        <button
          v-if="isActive && !hasVariations && !isFailedToCart"
          class=":uno: mt-3 hidden w-full opacity-0 transition
          ui-btn-sm ui-btn-primary group-hover:opacity-100 md:block"
          @click.stop.prevent="loadToCart(1)"
        >
          {{ $t.i19addToCart }}
        </button>
      </div>
    </ALink>
  </article>
</template>

<script setup lang="ts">
import { useElementHover } from '@vueuse/core';
import {
  type Props as UseProductCardProps,
  useProductCard,
} from '@@sf/composables/use-product-card';
import { isMobile } from '@@sf/sf-lib';
import Prices from '~/components/Prices.vue';

export type Props = UseProductCardProps & {
  headingTag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}
const props = withDefaults(defineProps<Props>(), {
  headingTag: 'h3',
});
const {
  product,
  title,
  link,
  images,
  isInStock,
  isActive,
  discountPercentage,
  hasVariations,
  loadToCart,
  isFailedToCart,
} = useProductCard(props as UseProductCardProps);
const card = ref<HTMLElement | null>(null);
const isHovered = useElementHover(card);
const wasHoveredOnce = ref(false);
const unwatch = watch(isHovered, () => {
  wasHoveredOnce.value = true;
  unwatch();
});
</script>
