<!--
  Ficha de moda masculina: tecido, caimento, se precisa de ferro, e a MEDIDA.

  Em camisaria o cliente sabe o colarinho; por isso a pergunta é uma só. Em
  alfaiataria a numeração já é a brasileira e a tabela completa fica no guia.
-->
<template>
  <div class="border-y-2 border-base-900 py-4">
    <dl class="divide-y divide-base-200 text-sm">
      <div
        v-for="{ rotulo, texto } in linhas"
        :key="rotulo"
        class="flex justify-between gap-4 py-2"
      >
        <dt class="text-base-600">{{ rotulo }}</dt>
        <dd class="text-right font-semibold text-base-900">{{ texto }}</dd>
      </div>
    </dl>
    <div v-if="isCamisa" class="mt-4 bg-base-100 p-4">
      <label class="block text-sm font-bold text-base-900" for="colarinho">
        Quanto mede o seu colarinho?
      </label>
      <div class="mt-2 flex items-center gap-3">
        <input
          id="colarinho"
          v-model.number="colarinho"
          type="number"
          inputmode="decimal"
          step="0.5"
          min="33"
          max="50"
          placeholder="cm"
          class="w-24 rounded border-base-400 bg-white text-base text-base-900"
        />
        <p class="text-sm text-base-700" role="status">{{ resposta }}</p>
      </div>
    </div>
    <a
      href="/p/medidas"
      class="mt-3 inline-block text-xs font-bold uppercase tracking-wide
      text-base-900 underline decoration-secondary decoration-2
      underline-offset-4"
    >
      Tabela de medidas em centímetros
    </a>
  </div>
</template>

<script setup lang="ts">
import type { Products } from '@cloudcommerce/api/types';
import { textoSpec } from '~/lib/specs';
import { grade } from '~/lib/medidas';

export type Props = { product: Products }
const props = defineProps<Props>();
const specs = computed(() => props.product.specifications);
const linhas = computed(() => [
  { rotulo: 'Tecido', texto: textoSpec(specs.value, 'tecido') },
  { rotulo: 'Caimento', texto: textoSpec(specs.value, 'caimento') },
  { rotulo: 'Passadoria', texto: textoSpec(specs.value, 'passadoria') },
].filter(({ texto }) => texto));
const isCamisa = computed(() => {
  return /^1 \(/.test(props.product.specifications?.tamanho?.[0]?.text || '');
});
const colarinho = ref<number | ''>('');
const resposta = computed(() => {
  if (!colarinho.value || colarinho.value < 33) return 'Meça na base do pescoço, com um dedo de folga.';
  const linha = grade.find((item) => item.colarinho >= Number(colarinho.value));
  return linha
    ? `Peça o ${linha.tam}. Veste colarinho até ${linha.colarinho} cm.`
    : 'Passa da nossa grade. Fale com a gente antes de comprar.';
});
</script>
