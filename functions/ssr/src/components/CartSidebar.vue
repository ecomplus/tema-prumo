<!--
  Carrinho — variante Prumo (moda masculina).

  Mesma familia do Alinhavo (moda, pouco ruido), mas com o contraste do tema:
  cabecalho escuro, caixa alta, botao retangular cheio. A diferenca funcional
  e a nota de tamanho — troca por numeracao e a duvida que trava a compra
  neste nicho, e ela aparece antes de fechar o pedido.

  A nota e estatica: nao ha politica de troca cadastrada nesta demo.
-->
<template>
  <aside class="flex h-screen flex-col bg-white">
    <header class="flex items-center justify-between bg-base-900 px-6 py-5">
      <span class="font-brand text-sm font-bold uppercase tracking-[0.16em]
        text-white">
        {{ $t.i19myShoppingCart }}
      </span>
      <span class="text-xs font-bold text-secondary">{{ totalItems }}</span>
    </header>
    <article class="grow overflow-y-auto">
      <div v-if="freeShippingFromValue"
        class="px-4 py-3 text-center text-xs uppercase tracking-[0.12em]
        text-base-600">
        <template v-if="freeShippingFromValue > shoppingCart.subtotal">
          {{ $t.i19add$1ToEarn.replace('$1',
            $money(freeShippingFromValue - shoppingCart.subtotal)) }}
          <strong class="lowercase">{{ $t.i19freeShipping }}</strong>
        </template>
        <template v-else>
          {{ $t.i19freeShippingFrom }} {{ $money(freeShippingFromValue) }}
        </template>
      </div>
      <ul class="flex flex-col-reverse px-5 pb-2">
        <li
          v-for="(item, i) in shoppingCart.items"
          :key="item._id || i"
          class="border-b border-base-100 last:border-b-0"
        >
          <CartItem :item="item" class="py-4" />
        </li>
      </ul>
      <CartSuggestedProducts
        v-if="suggestedProductIds.length"
        :ordered-product-ids="suggestedProductIds"
      />
    </article>
    <footer class="border-t border-base-200 px-6 pb-4 pt-5">
      <div class="flex items-baseline justify-between">
        <span class="text-[0.6875rem] font-semibold uppercase
          tracking-[0.16em] text-base-500">
          {{ $t.i19subtotal }}
        </span>
        <Prices :price="shoppingCart.subtotal" class="text-xl font-bold" />
      </div>
      <p class="mt-2 text-xs text-base-500">
        Trocou de numeração? A primeira troca é gratuita.
      </p>
      <CheckoutLink
        to="checkout"
        class="mt-4 block w-full bg-base-900 py-4 text-center text-xs font-bold
        uppercase tracking-[0.16em] text-white no-underline transition
        hover:bg-primary"
      >
        {{ $t.i19checkout }}
      </CheckoutLink>
      <a
        href="#"
        @click.prevent="emit('close')"
        class="mt-3 block text-center text-[0.6875rem] uppercase
        tracking-[0.14em] text-base-500 ui-link"
      >
        {{ $t.i19continueShopping }}
      </a>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { freeShippingFromValue } from '@@sf/state/modules-info';
import { shoppingCart, totalItems } from '@@sf/state/shopping-cart';
import CheckoutLink from '@@sf/components/CheckoutLink.vue';
import Prices from '~/components/Prices.vue';
import CartItem from '~/components/CartItem.vue';
import CartSuggestedProducts from '~/components/CartSuggestedProducts.vue';
import { suggestedProductIds } from '~/state/cart-suggested-products';

const emit = defineEmits(['close']);
</script>
