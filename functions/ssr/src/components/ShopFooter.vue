<!--
  Rodapé — variante Prumo (moda masculina). Referência: Reserva.

  Loden escuro com colunas separadas por régua superior e títulos em caixa
  alta pesada. É o par do rodapé da loja feminina (Alinhavo): mesma família de
  bloco escuro, mas lá a tipografia é minúscula e espaçada, aqui é densa e
  bold — a mesma decisão que separa os dois cards de produto.
-->
<template>
  <footer class="mt-auto w-screen bg-base-900 pt-12 text-base-300">
    <div class="ui-section">
      <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div class="[&_img]:max-w-[160px] [&_img]:brightness-0 [&_img]:invert">
            <slot name="logo" />
          </div>
          <p v-if="$settings.description" class="mt-3 text-xs leading-relaxed">
            {{ $settings.description }}
          </p>
          <div class="mt-3 flex gap-2 text-base-400">
            <span v-for="(href, network) in socialNetworks" :key="network">
              <SocialNetworkLink :network="network" class="p-1 hover:text-secondary">
                <template v-if="network === 'whatsapp'" #append>
                  <span class="ml-1 text-xs">{{ $settings.whatsapp }}</span>
                </template>
              </SocialNetworkLink>
            </span>
          </div>
        </div>

        <div v-if="categories?.length" class="border-t-2 border-secondary pt-3">
          <h4 class="mb-3 font-brand text-sm font-extrabold uppercase
            tracking-wide text-white">
            {{ categoriesColTitle || $t.i19categories }}
          </h4>
          <ul class="space-y-2 text-xs">
            <li v-for="({ name, slug }, i) in categories" :key="`c-${i}`">
              <a :href="`/${slug}`" class="hover:text-white">{{ name }}</a>
            </li>
            <li><a href="/s/" class="text-white hover:underline">{{ $t.i19allProducts }}</a></li>
          </ul>
        </div>

        <div v-if="pageLinks?.length" class="border-t-2 border-secondary pt-3">
          <h4 class="mb-3 font-brand text-sm font-extrabold uppercase
            tracking-wide text-white">
            {{ pagesColTitle || $t.i19institutional }}
          </h4>
          <ul class="space-y-2 text-xs">
            <li v-for="({ title, href }, i) in pageLinks" :key="`p-${i}`">
              <ALink :href="href" class="hover:text-white">{{ title }}</ALink>
            </li>
          </ul>
        </div>

        <div class="border-t-2 border-secondary pt-3">
          <h4 class="mb-3 font-brand text-sm font-extrabold uppercase
            tracking-wide text-white">
            Medidas
          </h4>
          <p class="text-xs leading-relaxed">
            Colarinho, ombro e manga em centímetros na página de cada peça.
            Meça uma que já serve e compare.
          </p>
          <a
            href="/p/medidas"
            class="mt-2 inline-block text-xs font-bold uppercase text-secondary
            hover:underline"
          >Guia de medidas</a>
          <div v-if="$settings.phone" class="mt-3 text-xs">
            <ALink
              :href="`tel:${$settings.phone.replace(/\D/g, '')}`"
              class="hover:text-white"
            >{{ $settings.phone }}</ALink>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-10 border-t border-base-800">
      <FooterStamps :stamps="stamps" />
    </div>
  </footer>
</template>

<script setup lang="ts">
import type { Categories } from '@cloudcommerce/api/types';
import type { LayoutContent } from '@@sf/content';
import { socialNetworks } from '@@sf/sf-lib';
import SocialNetworkLink from '@@sf/components/SocialNetworkLink.vue';
import FooterStamps from '~/components/FooterStamps.vue';

export type Props = {
  stamps?: LayoutContent['footer']['stamps'];
  categories?: Array<Partial<Categories> & { name: string; slug: string }>;
  categoriesColTitle?: string;
  pageLinks?: Array<{ title: string; href: string }>;
  pagesColTitle?: string;
}
defineProps<Props>();
</script>
