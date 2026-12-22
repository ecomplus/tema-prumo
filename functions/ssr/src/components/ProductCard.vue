<!--
  Card de produto — variante Prumo (moda masculina). Referência: Reserva.

  Deliberadamente o oposto do card da loja feminina: mesma proporção 3:4, mas
  com régua superior marcando o bloco de texto, nome em CAIXA ALTA pesada e
  botão de comprar visível no hover. O comprador masculino repõe item conhecido
  — o atalho de compra faz sentido aqui e não faz na descoberta feminina.

  GRADE NA VITRINE. É a diferença deste card para os outros nove: quem recompra
  camisa básica já sabe o número do colarinho e não vai abrir a ficha para
  escolher. Os tamanhos aparecem aqui e o produto entra no carrinho com a
  variação certa.

  A busca NÃO devolve as variações — `search/v1` traz só `has_variations`. A
  primeira versão carregava a grade no hover, e isso furava o próprio objetivo:
  no celular não existe hover, e o atalho virava um toque a mais.

  Agora a grade aparece de saída, e o custo é resolvido juntando os pedidos: os
  cards enfileiram os ids num buffer de módulo e um `useDebounceFn` dispara UMA
  requisição para a prateleira inteira. É o mesmo padrão que o
  `use-product-card` do pacote usa para revalidar estoque.
-->
<template>
  <!--
    `flex flex-col` no article e `grow` no link, e não `h-full` nos dois.

    Com `h-full` no link ele ocupava a altura inteira do card e a linha de
    compra ficava PARA FORA do article — que por sua vez vive num carrossel com
    `overflow-y: hidden`. A grade renderizava e era recortada: existia no DOM,
    31px abaixo do fim da lista, e não aparecia na tela.
  -->
  <article
    ref="card"
    :data-sku="product.sku"
    class="group relative mx-auto flex h-full max-w-[350px] flex-col py-2"
    @mouseenter="carregarGrade"
    @focusin="carregarGrade"
  >
    <ALink :href="link" class="flex grow flex-col">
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

      <div class="mt-3 flex grow flex-col border-t-2 border-base-900
        pt-3 [&>:last-child]:mt-auto">
        <component
          :is="headingTag"
          class="line-clamp-2 pr-2 font-brand text-sm font-extrabold uppercase
          leading-tight tracking-wide no-underline"
          :class="isActive ? 'text-base-900' : 'text-base-500'"
        >
          {{ title }}
        </component>
        <p v-if="ficha" class="mt-1 text-xs text-base-600">{{ ficha }}</p>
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
      </div>
    </ALink>

    <!--
      Fora do ALink: botão dentro de <a> é conteúdo interativo aninhado, e o
      clique na grade navegaria em vez de selecionar.
    -->
    <div v-if="isActive && !isFailedToCart" class="mt-3">
      <template v-if="hasVariations">
        <button
          v-if="!grade.length"
          class=":uno: w-full border border-base-300 py-1.5 text-xs
          font-semibold uppercase tracking-wide text-base-700 transition
          hover:border-base-900 hover:text-base-900"
          :disabled="carregandoGrade"
          @click.stop.prevent="carregarGrade"
        >
          {{ carregandoGrade ? '…' : 'Escolher tamanho' }}
        </button>

        <template v-else>
          <ul class="flex flex-wrap gap-1">
            <li v-for="v in grade" :key="v._id">
              <button
                class=":uno: min-w-9 border px-2 py-1 text-xs font-semibold
                transition"
                :class="v._id === escolhida
                  ? 'border-base-900 bg-base-900 text-white'
                  : 'border-base-300 text-base-700 hover:border-base-900'"
                :disabled="!v.quantity"
                :aria-pressed="v._id === escolhida"
                @click.stop.prevent="escolhida = v._id"
              >{{ v.rotulo }}</button>
            </li>
          </ul>
          <button
            class=":uno: mt-2 w-full ui-btn-sm ui-btn-primary
            disabled:opacity-50"
            :disabled="!escolhida"
            @click.stop.prevent="comprar"
          >
            {{ escolhida ? $t.i19addToCart : 'Escolha o tamanho' }}
          </button>
        </template>
      </template>

      <button
        v-else
        class=":uno: hidden w-full opacity-0 transition ui-btn-sm
        ui-btn-primary group-hover:opacity-100 md:block"
        @click.stop.prevent="loadToCart(1)"
      >
        {{ $t.i19addToCart }}
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { useElementHover } from '@vueuse/core';
import {
  type Props as UseProductCardProps,
  useProductCard,
} from '@@sf/composables/use-product-card';
import { isMobile } from '@@sf/sf-lib';
import { pedirGrade } from '~/state/grade-variacoes';
import { textoSpec, useSpecs } from '~/lib/specs';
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

const specs = useSpecs(product);
const ficha = computed(() => {
  const caimento = textoSpec(specs.value, 'caimento').toLowerCase();
  return [
    textoSpec(specs.value, 'tecido'),
    caimento && `caimento ${caimento}`,
  ].filter(Boolean).join(' · ');
});

const isHovered = useElementHover(card);
const wasHoveredOnce = ref(false);
const unwatch = watch(isHovered, () => {
  wasHoveredOnce.value = true;
  unwatch();
});

type Opcao = { _id: string; rotulo: string; quantity: number };
const grade = ref<Opcao[]>([]);
const escolhida = ref<string | null>(null);
const carregandoGrade = ref(false);

/*
 * O rótulo sai de `specifications.size` da variação. O nome completo não serve:
 * vem como "Camisa Slim Fit Branca / 2 (38)" e não cabe num chip.
 */
const rotuloDe = (v: any): string => {
  const spec = v.specifications?.size?.[0];
  if (spec?.text) return spec.text;
  const nome: string = v.name || '';
  return nome.includes('/') ? nome.split('/').pop()!.trim() : nome;
};

const carregarGrade = async () => {
  if (!hasVariations.value || grade.value.length) return;
  carregandoGrade.value = true;
  try {
    grade.value = (await pedirGrade(product._id as string)).map((v: any) => ({
      _id: v._id,
      rotulo: rotuloDe(v),
      quantity: v.quantity ?? 0,
    }));
  } catch (err) {
    console.error(err);
  }
  carregandoGrade.value = false;
};

onMounted(carregarGrade);

const comprar = () => {
  if (!escolhida.value) return;
  loadToCart(1, { variationId: escolhida.value });
};
</script>
