# Plano de Correção Fiel — Antica Idle

Substituição completa dos elementos visuais e de jogabilidade gerados por IA pelo conteúdo autêntico enviado pelo criador: mapa de Thais renderizado diretamente a partir das PNGs enviadas, exclusão total de itens, magias e monstros inventados, sistema completo de outfits em 3 camadas (`Padrão`, `Addon 1`, `Addon 2`) com postura montada corrigida e carregamento confiável de sprites dos JSONs via proxy local e fallback limpo.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Todas as decisões críticas abaixo foram confirmadas diretamente na etapa de alinhamento e orientarão a execução sem conteúdo extra inventado.

- **Mapa de Thais fiel às PNGs**: Renderizar o cenário visual diretamente a partir das imagens PNG originais enviadas, mantendo pisos, paredes, escadas, praças, templo e decorações idênticos às capturas, com grade invisível de colisão e escadas alinhada.
- **Remoção total de conteúdo da IA**: Apagar todos os itens, magias e monstros fictícios (incluindo o Boneco de Treino e criaturas/equipamentos que não existem nos JSONs ou na pasta de monstros), mantendo apenas os 19 conjuntos JSON e os 23 monstros reais.
- **Magias e Hotkeys clássicas**: Substituir habilidades inventadas exclusivamente por magias clássicas de Tibia por vocação combinadas com runas e poções reais dos JSONs.
- **Sprites do TibiaWiki nos JSONs**: Normalizar todas as URLs, servir os sprites via rota de proxy local com cache e usar fallback limpo caso algum asset externo falhe, sem exibir ícones quebrados.

---

## 1. Overview & Core Concept

- **What It Does**: Transforma a experiência do jogo para refletir exclusivamente os assets reais fornecidos (mapa de Thais das PNGs, 1.732 itens dos 19 conjuntos JSON, 23 monstros animados, 28 conjuntos de outfits com addons e montarias reais), eliminando gráficos procedurais e conteúdo fictício.
- **Target Audience / Persona**: Criador e jogadores de RPG idle inspirado em Tibia 15.10 que buscam fidelidade visual pixel art clássica e consistência estrita com a base de dados do projeto.
- **Key Value**: Elimina quebras visuais (ícones quebrados no Market/Mochila, personagem em pé fora da montaria, addons desenhados por formas geométricas) e entrega autenticidade imediata na cidade, combate e customização.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Exploração da Cidade (Thais)**: Ao entrar no jogo, o jogador visualiza diretamente a arquitetura, ruas de paralelepípedo, templo com cruz rúnica, depot, fonte e píer extraídos das PNGs enviadas. Paredes, água, balcões e mobiliário bloqueiam passagem; itens decorativos no chão das imagens permanecem apenas visuais e inapropriáveis; escadas e teleports funcionam normalmente.
  2. **Combate, Caças, Bestiário e Magias**: Todas as áreas de caça, tarefas e entradas do bestiário passam a usar exclusivamente os 23 monstros reais enviados (incluindo Dragon e Dragon Lord com sprites reais em vez de desenho vetorial). A barra F1–F12 utiliza apenas magias clássicas do Tibia por vocação, além de poções e runas reais dos JSONs.
  3. **Customização do Personagem (`Customise Character`)**: O jogador escolhe o outfit base (`Padrão`), marca ou desmarca `Addon 1` e `Addon 2` de forma independente (combinando 0, 1, 2 ou ambos os addons reais com máscara de cores aplicada) e alterna a montaria tanto na prévia quanto no mapa sem desalinhamento.
  4. **Inventário, Loja e Market**: Todos os 1.732 itens das 19 pastas JSON exibem suas sprites reais carregadas com normalização e cache via proxy local. Em caso de indisponibilidade pontual na origem, um indicador visual limpo substitui o ícone quebrado do navegador.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: RPG clássico Tibia pixel art 2D fiel ao cliente tradicional e às capturas enviadas, sem vetores ou gradientes artificiais no cenário nem nos personagens.
  - *Color Palette & Mood*: Interface clássica em cinza concreto biselado (`#36363c`, `#484850`, `#232328`) com destaques em ouro (`#e8cf7d`) e barras de vida/mana tradicionais, preservando o visual original do repositório.
  - *Typography & Hierarchy*: Tipografia legível de painel RPG (`Plus Jakarta Sans`, `JetBrains Mono` para contadores/preços e `Cinzel` para títulos).
  - *Component Styling & Layout*: Painéis acoplados e janelas modais no padrão clássico de Tibia, com visualização em pixel art (`image-rendering: pixelated`).

- **Interactive Feedback & Motion**:
  - Rotação nas 4 direções (`up`, `right`, `down`, `left`) com prévia montada e desmontada em tempo real no Customizer.
  - Mensagens claras em português no chat local ao tentar equipar itens de outra vocação ou nível insuficiente, ao lançar magias clássicas ou consumir runas/poções reais.
  - Transição instantânea de fallback limpo em imagens caso alguma URL remota falhe.

---

## 3. Key Product Decisions & Trade-Offs

- **Renderização Direta da PNG de Thais vs. Recriação Tile a Tile**:
  - *Chosen Approach*: Projetar diretamente a captura panorâmica enviada de Thais (reforçada com recortes das capturas aproximadas para detalhes e paredes oclusivas) alinhada perfeitamente à grade lógica do mapa, mantendo matriz exata de bloqueio, escadas, NPCs e zonas clicáveis.
  - *Why*: Garante fidelidade visual absoluta às imagens enviadas sem aspecto genérico ou redesenho pela IA.
  - *Alternatives Considered*: Recriar sprites individuais em canvas procedural foi descartado por divergir da aparência original das PNGs.

- **Expurgo Estrito de Conteúdo Não-JSON e Não-Pasta de Monstros**:
  - *Chosen Approach*: Remover todos os monstros fictícios (Carrapato, Escorpião, Mantis, Aranha Viúva fictícia, Esqueleto fictício e Boneco de Treino), todos os itens inventados (pedras de forja fictícias, troféus inventados, armas/livros/munições/mochilhas fictícias) e magias inventadas. A mochila de 20 slots passa a ser sempre acessível por padrão sem exigir um item fictício no slot de mochila, enquanto moedas e aprimoramentos utilizam itens reais da pasta de valiosos/imbuements (`Gold Coin`, `Platinum Coin`, `Crystal Coin`, `Gold Token`).
  - *Why*: Atende rigorosamente à regra de manter 100% apenas itens dos JSONs, monstros da pasta enviada e magias clássicas do Tibia.
  - *Alternatives Considered*: Manter um item sintético de mochila ou moedas exclusivas fora dos JSONs violaria o requisito de zero conteúdo de IA.

- **Decodificação Completa das 3 Camadas e Postura Montada nos Outfits**:
  - *Chosen Approach*: Ler os blocos reais de `432` arquivos por outfit separando o deslocamento de `Base (Padrão)`, `Addon 1` e `Addon 2` (cada um com imagem base + máscara de tintura) e selecionar o segundo bloco (`+216`) quando o jogador está montado, aplicando composição centrada e `offsetX`/`offsetY` específico por direção acima da camada da montaria.
  - *Why*: Corrige o bug do personagem em pé ou flutuando fora da montaria e elimina os addons desenhados por triângulos/retângulos de código.
  - *Alternatives Considered*: Manter overlays vetoriais sobre o sprite base quebra a estética de pixel art e impede combinações reais de Addon 1 + Addon 2.

- **Proxy Local com Cache para Sprites do TibiaWiki**:
  - *Chosen Approach*: Servir um endpoint `/api/sprite-proxy` no servidor Node/Express (com cache em memória e cabeçalhos adequados) junto à normalização automática de URLs no cliente e tratamento `onError` para troca limpa sem ícone quebrado.
  - *Why*: Contorna bloqueios de referrer/hotlink em previews incorporados e centraliza a detecção de URLs que eventualmente retornem erro para relatório final exato.
  - *Alternatives Considered*: Carregamento direto sem proxy falha frequentemente em ambientes com proteção Cloudflare/referrer restrito.

---

## 4. Technical Architecture & Data Strategy

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Cliente React + Canvas 2D                         │
├───────────────────────────────┬───────────────────────────────────────────┤
│   Camada Visual do Cenário    │      Renderizador de Entidades 2D         │
│ • PNG real de Thais alinhada  │ • Montaria (camada inferior)              │
│ • Grade de colisão/escadas    │ • Outfit Montado/Em Pé:                   │
│ • Zonas de caça (23 mobs)     │   Base + Mask -> Addon 1 -> Addon 2       │
├───────────────────────────────┼───────────────────────────────────────────┤
│    Catálogo Estrito (JSON)    │       UI Clássica (Market/Mochila/HUD)    │
│ • Apenas 19 pastas JSON       │ • Customizer com 3 partes independentes   │
│ • Magias Tibia + Runas JSON   │ • Ícones normalizados + fallback limpo    │
└───────────────┬───────────────┴───────────────────────┬───────────────────┘
                │                                       │ GET /api/sprite-proxy
                ▼                                       ▼
┌───────────────────────────────┐       ┌───────────────────────────────────┐
│  Persistência Local / Estado  │       │      Servidor Express + Vite      │
│ • Migração automática de      │       │ • Proxy de sprites TibiaWiki      │
│   saves antigos (remove IDs   │       │   com cache em memória            │
│   obsoletos de IA)            │       │ • Middleware Vite em dev (3000)   │
└───────────────────────────────┘       └───────────────────────────────────┘
```

- **Data Model & State**:
  - *Catálogo de Itens*: Construído exclusivamente a partir dos 19 diretórios JSON (1.732 definições reais), sem tabela paralela de itens inventados. Valores monetários, loot dos monstros, ofertas iniciais do Market e kits iniciais por vocação referenciam apenas IDs reais existentes nos JSONs.
  - *Migração Segura de Save*: Ao carregar personagens salvos anteriormente com IDs removidos (itens, monstros de caça/task, outfits ou montarias antigas), o estado é higienizado automaticamente para o equivalente válido mais próximo.
  - *Outfits & Montarias*: Registro único alinhado às pastas reais de outfits e montarias presentes no projeto, suportando seleção independente de `Padrão` (sempre ativo no outfit escolhido), `Addon 1` e `Addon 2`, além de postura específica montada em todas as 4 direções.
  - *Servidor & Proxy*: Servidor Express unificado montando o Vite em desenvolvimento na porta 3000 e expondo `/api/sprite-proxy` com validação estrita de URL e cache para evitar bloqueios externos e relatar falhas reais após verificação.
