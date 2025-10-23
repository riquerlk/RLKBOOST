# Projeto Site de Coaching Valorant - Front-End Completo

Este é um projeto front-end completo para um site de serviços de coaching de Valorant. Ele foi construído utilizando apenas tecnologias web padrão (HTML, CSS, JavaScript) e não requer um backend para funcionar, pois simula todas as interações (pedidos, avaliações, etc.) usando o `localStorage` do navegador.

## Como Executar

Nenhuma instalação ou servidor é necessário. Basta seguir estes passos:

1.  Faça o download dos arquivos `index.html`, `styles.css`, e `script.js` para uma mesma pasta no seu computador.
2.  Abra o arquivo `index.html` com um duplo clique. Ele será aberto no seu navegador padrão.

Toda a funcionalidade, incluindo o salvamento de orçamentos e pedidos, funcionará localmente no seu navegador.

## Resumo do Algoritmo de Precificação

O núcleo do site é um simulador de preços dinâmico. O preço final é calculado com base em uma série de fatores para refletir a complexidade e a urgência do serviço.

A fórmula geral é:

```
preçoFinal = (subtotal * rankMultiplier * volumeDiscount * priorityMultiplier) + addonsTotal
```

### Componentes do Cálculo:

1.  **Preço Base (`BasePrice`)**: Cada serviço tem um valor inicial fixo.
    -   Sessão Individual (1h): R$ 80
    -   VOD Review (1h): R$ 120
    -   Pack de 5 Partidas: R$ 200
    -   Mentoria Semanal: R$ 350

2.  **Multiplicador de Rank (`rankMultiplier`)**: Ajusta o preço com base na diferença entre o rank atual e o objetivo.
    -   `+15%` ao subtotal para cada "patamar" de rank a ser subido (ex: de Ouro para Platina).
    -   `-5%` de desconto se o objetivo for igual ou inferior ao rank atual.

3.  **Desconto por Volume (`volumeDiscount`)**: Incentiva a compra de múltiplas sessões.
    -   `-5%` de desconto para 3 ou mais unidades.
    -   `-10%` de desconto para 6 ou mais unidades.

4.  **Multiplicador de Prioridade (`priorityMultiplier`)**: Uma taxa extra para atendimento rápido.
    -   `+25%` ao total se a prioridade "Rápida" for selecionada.

5.  **Adicionais (`addonsTotal`)**: Valores fixos somados ao final do cálculo.
    -   Voz com Coach: +R$ 30
    -   Relatório Tático: +R$ 40
    -   Replay Detalhado: +R$ 50

O cálculo é realizado em tempo real, e um resumo detalhado é exibido no modal de checkout para total transparência.