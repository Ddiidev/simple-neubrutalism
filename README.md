# Simple Neubrutalism CSS

<p align="center">
  <img src="docs/assets/logo.png" alt="Simple Neubrutalism" width="180">
</p>

Uma biblioteca de CSS com bordas marcadas, sombras sólidas e temas claro e escuro. Os componentes básicos usam HTML nativo e funcionam sem JavaScript.

**[Abrir o playground](https://ddiidev.github.io/simple-neubrutalism/playground/)** · [Documentação](https://ddiidev.github.io/simple-neubrutalism/) · [Demo Tomatempo](https://ddiidev.github.io/simple-neubrutalism/tomatempo/)

## Experimente no navegador

Escolha um exemplo, edite o HTML e ajuste a borda e o raio. **Copiar HTML** gera uma página com o link da folha de estilos e seus ajustes. **Restaurar** volta ao exemplo inicial. **Copiar link do exemplo** compartilha o exemplo original, sem enviar suas edições.

| Exemplo | O que experimentar |
| --- | --- |
| [Botões](https://ddiidev.github.io/simple-neubrutalism/playground/#buttons) | Largura automática, tamanho pequeno, ícone e largura total |
| [Formulário](https://ddiidev.github.io/simple-neubrutalism/playground/#form) | Campo e botão agrupados, caixa de seleção |
| [Controles](https://ddiidev.github.io/simple-neubrutalism/playground/#controls) | Volume, interruptor e barra de progresso |
| [Avisos](https://ddiidev.github.io/simple-neubrutalism/playground/#status) | Badges, tooltip por foco ou mouse e toast com Popover |
| [Cards e grid](https://ddiidev.github.io/simple-neubrutalism/playground/#layout) | Colunas responsivas, espaçamento e variantes de cartão |
| [Gráficos](https://ddiidev.github.io/simple-neubrutalism/playground/#charts) | Colunas, barras, área e rosca com `nb-chart` |
| [Modificadores](https://ddiidev.github.io/simple-neubrutalism/playground/#utilities) | Borda, raio e sombra combinados |
| [CSS isolado](https://ddiidev.github.io/simple-neubrutalism/playground/#scoped) | O mesmo botão dentro e fora de um contêiner `nbtl` |

O [Tomatempo](https://ddiidev.github.io/simple-neubrutalism/tomatempo/) combina os componentes em um temporizador com tarefas, sons e histórico. As três tarefas iniciais são exemplos. O navegador guarda as alterações localmente.

## Uso

Os links do GitHub Pages acompanham o código da documentação. Use esses links para testar os novos componentes e o modo isolado enquanto a versão publicada no npm ainda é a 1.0.3.

### Estilos globais

Inclua a folha no `head` para estilizar a página inteira.

```html
<link rel="stylesheet" href="https://ddiidev.github.io/simple-neubrutalism/neubrutalism.css">
```

```html
<button>Salvar</button>
<button size="small">Editar</button>
<button icon-only aria-label="Adicionar">+</button>
<button full-width>Continuar</button>
<div nbtl-border>Conteúdo com borda e sombra</div>
```

### Modificadores e grupos

Combine `border` (`none`, `dotted`, `dashed`), `radius` (`none`, `full`) e `shadow` (`none`, `sm`, `md`, `lg`). Omita o atributo para preservar o padrão do componente. Para medidas específicas, use as variáveis do tema.

```html
<button border="dashed" radius="full" shadow="sm">Adicionar</button>
<button border="none" shadow="none">Cancelar</button>

<div role="group" shadow="md" aria-label="Nome de usuário">
  <input type="text" aria-label="Nome" placeholder="Seu nome">
  <button>Salvar</button>
</div>
```

O grupo desenha uma única sombra externa. Aplique `shadow` ao contêiner. Os modificadores antigos continuam disponíveis, inclusive `.rounded-full`. O atributo legado `no-border` remove a borda e a sombra. Já `border="none"` preserva a sombra.

### Gráficos com `nb-chart`

O [playground](https://ddiidev.github.io/simple-neubrutalism/playground/#charts) usa uma única estrutura para colunas, barras, área e rosca. Troque apenas `chart` e os mesmos dados continuam disponíveis nos quatro formatos.

```html
<script defer src="https://ddiidev.github.io/simple-neubrutalism/tags/chart.js"></script>
<nb-chart chart="columns" aria-label="Sessões de foco por dia" max="10">
  <data value="4">Seg</data>
  <data value="7" color="#bca4ff">Ter</data>
  <data value="5">Qua</data>
  <data value="9" color="#76d9a6">Qui</data>
  <data value="6">Sex</data>
</nb-chart>
```

Escolha [colunas](https://ddiidev.github.io/simple-neubrutalism/playground/#charts) (`columns`), [barras](https://ddiidev.github.io/simple-neubrutalism/playground/#bars) (`bars`), [área](https://ddiidev.github.io/simple-neubrutalism/playground/#area) (`area`) ou [rosca](https://ddiidev.github.io/simple-neubrutalism/playground/#donut) (`donut`). Você também pode trocar o tipo com `grafico.setAttribute('chart', 'bars')`. Alterações posteriores nos elementos `data` atualizam a visualização.

Passe o mouse, pressione ou toque em um item para destacá-lo. Use Tab para percorrer os valores. Na rosca, a fatia e o item da legenda ganham destaque juntos.

Use `min` e `max` para ajustar a escala (padrão de 0 a 100) e `unit` para mostrar a unidade de medida. A área precisa de pelo menos dois pontos. Aplique `color` ao gráfico ou a um ponto específico. Os modificadores `shadow` e `radius` controlam a sombra e o arredondamento das barras, colunas e marcadores.

Na rosca, vários valores não negativos formam fatias proporcionais à soma, independentemente da escala. O centro mostra o total e, ao passar o mouse sobre uma fatia ou sua legenda, exibe o valor da fatia e sua porcentagem do total. Use Tab para ver os mesmos dados pelo teclado. Ao sair da fatia ou tirar o foco da legenda, o total volta. Com um único valor, a rosca mostra o progresso na escala definida. Este exemplo exibe 75%.

```html
<nb-chart chart="donut" max="20" color="#76d9a6">
  <data value="15">Meta semanal</data>
</nb-chart>
```

Para manter o destaque sem movimento, use `<nb-chart chart="area" animation="none">` ou desligue **Animações** no playground. A biblioteca também respeita `prefers-reduced-motion`.

### Gráficos só com CSS

As listas de barras e colunas e a rosca de progresso continuam funcionando sem JavaScript. Troque `bars` por `columns` para mudar a orientação. Mantenha o texto de `strong` sincronizado com `--value`.

```html
<ul chart="bars" style="--max: 10" aria-label="Sessões de foco por dia">
  <li style="--value: 4">Seg <strong>4</strong></li>
  <li style="--value: 7; --chart-color: #bca4ff">Ter <strong>7</strong></li>
</ul>

<div chart="donut" animation="none" style="--value: 75"><strong>75%</strong></div>
```

O atributo `animation="none"` funciona também nas estruturas legadas `ul[chart]` e `div[chart]`.

### Estilos isolados (scoped)

Use apenas `neubrutalism.scoped.css` e envolva o conteúdo com `nbtl`. O tema e as variáveis podem ser definidos em cada contêiner. A folha isolada preserva as margens da página e dispensa a importação de fontes externas.

```html
<link rel="stylesheet" href="https://ddiidev.github.io/simple-neubrutalism/neubrutalism.scoped.css">

<button>Botão do site</button>
<section nbtl class="dark-mode" style="--nb-radius: 12px">
  <button>Botão da biblioteca</button>
</section>
```

Para componentes interativos nesse modo, carregue apenas os módulos JavaScript necessários. O carregador padrão e o pacote `all` também inserem estilos globais.

```html
<script defer src="https://ddiidev.github.io/simple-neubrutalism/tags/datetime.js"></script>
<section nbtl>
  <nb-datetime name="appointment"></nb-datetime>
</section>
```

### Cores, tamanhos e foco

Defina as variáveis em `:root` no modo global ou em `[nbtl]` no modo isolado. Para ativar o tema escuro, adicione `dark-mode` ao elemento raiz ou ao contêiner.

```css
:root {
  --primary-color: #FFD93D;
  --on-primary-color: #171515;
  --secondary-color: #FFB200;
  --background-color: #FFF8E3;
  --font-color: #4C3D3D;
  --border-color: #4C3D3D;
  --link-color: #784000;
  --focus-color: #1D4ED8;
  --nb-border-width: 3px;
  --nb-radius: 5px;
  --nb-shadow-sm: 3px 3px 0 var(--border-color);
  --nb-shadow-md: 4px 4px 0 var(--border-color);
  --nb-shadow-lg: 6px 6px 0 var(--border-color);
  --nb-spacing-sm: 8px;
  --nb-spacing-md: 16px;
  --nb-spacing-lg: 24px;
}
```

Os valores antigos `--border-size-default`, `--default-rounded-square` e `--box-shadow-size-default` continuam definindo os padrões da borda, do raio e do deslocamento da sombra grande. As novas variáveis têm prioridade quando declaradas explicitamente.

## Versão publicada no npm

```bash
npm install @mangarosa/simple-neubrutalism
```

O pacote completo inclui o CSS e os módulos de modal, abas, seleção e data. Para usar os gráficos com `nb-chart`, utilize o CSS e o módulo `chart.js` do GitHub Pages. Esses exemplos são mais recentes que a versão 1.0.3 do npm.

```html
<script defer src="https://cdn.jsdelivr.net/npm/@mangarosa/simple-neubrutalism@latest/dist/neubrutalism.all.min.js"></script>
```

Para carregar por módulo, escolha os scripts usados pela página.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@mangarosa/simple-neubrutalism@latest/dist/neubrutalism.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/@mangarosa/simple-neubrutalism@latest/dist/tags/select.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/@mangarosa/simple-neubrutalism@latest/dist/tags/datetime.min.js"></script>
```

## Desenvolvimento

Com Node.js 20 e npm, execute `npm ci`, `npm test` e `npm run build:pages`. O último comando gera os arquivos em `dist/` e sincroniza as cópias usadas pelo site em `docs/`. Edite o CSS na raiz e em `tags/`.

- `dist/neubrutalism.css` e `dist/neubrutalism.scoped.css` têm versões minificadas. O build local expõe `./css`, `./css.min`, `./css/scoped` e `./css/scoped.min`.
- `dist/neubrutalism.js` carrega a folha global e os módulos. `dist/neubrutalism.all.js` reúne tudo em um único arquivo.
- `dist/tags/` contém os arquivos individuais e suas versões minificadas.

### Temas

![Modo claro](reademe_images/mode-light.png)
![Modo escuro](reademe_images/mode-dark.png)
