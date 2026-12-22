import { fileURLToPath } from 'node:url';
// Ícones: mais encorpado que o da loja feminina — mesmo par de contraste da tipografia.
import { icons as iMingcute } from '@iconify-json/mingcute';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
process.env.STOREFRONT_BASE_DIR = __dirname;

// eslint-disable-next-line import/first
import { genTailwindConfig } from '@cloudcommerce/storefront/config/storefront.tailwind.mjs';

/*
 * Tema da variante "Prumo" (moda masculina).
 *
 * As cores de marca (primary/secondary) NÃO vêm daqui: são lidas de
 * `content/settings.json` pelo próprio `genTailwindConfig`, para continuarem
 * editáveis pelo CMS. Aqui fica só o que o CMS não expõe.
 *
 * Verde-loden como primária e latão como secundária: paleta de vestuário
 * masculino de herança (militar/utilitário), que é o campo de referência do
 * nicho. Deliberadamente distante do azul-marinho, que já é o lugar-comum da
 * categoria — e do azul-aço da variante de clubes de tiro.
 *
 * Escala neutra levemente esverdeada, para não brigar com o loden.
 *
 * TODO: validar — este nicho ainda NÃO tem marca em
 * `www.e-com.plus/src/config/brands.ts` nem página de segmento. A paleta é
 * proposta, não veio de levantamento de temas campeões do nicho.
 */
const themeOptions = {
  generalIconSets: [iMingcute],
  /*
   * O pacote apelida `i-close` para `x-mark`, nome do heroicons. No conjunto
   * deste tema ele se chama `close-line`: sem o apelido o botão de fechar do menu,
   * da busca e do carrinho sai vazio, e o build só avisa no meio do log.
   */
  iconAliases: { close: 'close-line' },
  baseColor: {
    50: '#f8f8f6',
    100: '#eeefe9',
    200: '#dfe1d8',
    300: '#c4c8b9',
    400: '#a0a692',
    500: '#7d8470',
    600: '#646b58',
    700: '#515747',
    800: '#3f4437',
    900: '#262a20',
    950: '#161911',
  },
};

const tailwindConfig = genTailwindConfig(themeOptions);

// Canto quase reto: utilitário, sem suavizar.
tailwindConfig.theme.extend.borderRadius = {
  ...tailwindConfig.theme.extend.borderRadius,
  DEFAULT: '0.125rem',
};

export default {
  ...tailwindConfig,
  themeOptions,
};
