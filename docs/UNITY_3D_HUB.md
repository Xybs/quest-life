# QuestLife 3D Hub — Plano de Arquitetura (Unity)

> Documento de planejamento. Nenhum código Unity foi criado ainda — este arquivo é o
> ponto de partida para o desenvolvimento local no Unity Editor (com Claude Code no
> VSCode), já que o ambiente remoto usado para escrever este plano não tem o Unity
> Editor instalado e não pode compilar/testar um projeto Unity.

## 1. Objetivo

Evoluir o QuestLife de um dashboard 2D (React) para um **Hub 3D navegável**: o
avatar do jogador anda por um pequeno mundo com "zonas" que representam os
sistemas existentes do jogo — Base (QG), Tarefas, Metas, Hábitos, Recompensas —
em vez de trocar de página. O backend (Supabase: Postgres + Auth + RPCs)
continua sendo a fonte única de verdade; o Unity é só um novo client.

Decisão já tomada com o usuário:
- **Engine:** Unity (build WebGL), desenvolvido localmente no Unity Editor.
- **Escopo inicial:** Hub 3D completo (não só Base ou só Avatar).

## 2. Onde o projeto Unity vive

Sugestão: manter tudo no mesmo repositório `quest-life`, em uma pasta irmã do
código React, para manter versionamento único:

```
quest-life/
├── src/                 # app React atual (continua existindo)
├── supabase/             # migrations/RPCs (fonte de verdade do backend)
├── unity/
│   └── QuestLife3D/       # projeto Unity (Assets/, ProjectSettings/, Packages/)
│       ├── Assets/
│       │   ├── Scripts/
│       │   │   ├── Data/        # modelos C# espelhando src/types/database.ts
│       │   │   ├── Api/         # cliente REST Supabase (auth + PostgREST + RPC)
│       │   │   ├── Hub/         # navegação do avatar, zonas, câmera
│       │   │   └── UI/          # HUD, painéis de tarefas/hábitos/etc.
│       │   ├── Scenes/
│       │   │   └── Hub.unity
│       │   └── Art/             # modelos, texturas, prefabs
│       └── ProjectSettings/
└── docs/UNITY_3D_HUB.md  # este arquivo
```

Adicionar um `.gitignore` para Unity (`Library/`, `Temp/`, `obj/`, `Logs/`,
`*.csproj`, `*.sln`, `Build/`) para não versionar artefatos gerados — o Unity
Editor cria isso automaticamente na primeira abertura do projeto.

## 3. Autenticação — não duplicar o login

O app React já resolve login/signup via Supabase Auth
(`src/contexts/AuthContext.tsx`). Recomendação: **o React continua sendo a
"casca" de autenticação**, e o Hub 3D é montado *depois* do login, dentro de
uma rota nova (ex: `/hub`) que embute o build WebGL do Unity num `<iframe>` ou
`unity-canvas`.

Fluxo proposto:
1. Usuário loga normalmente na tela `Auth.tsx` (React).
2. Ao entrar em `/hub`, o React carrega o Unity WebGL loader e, quando o
   `unityInstance` estiver pronto, injeta as credenciais via
   `unityInstance.SendMessage('ApiBridge', 'SetSession', JSON.stringify({
     access_token, refresh_token, apiKey: SUPABASE_PUBLISHABLE_KEY, url: SUPABASE_URL
   }))` — os tokens já existem na `session` do `supabase-js` (`supabase.auth.getSession()`).
3. Do lado do Unity, todas as chamadas HTTP (via `UnityWebRequest`) usam:
   - Header `apikey: <anon key>`
   - Header `Authorization: Bearer <access_token>`
4. Quando o `access_token` expirar, o Unity chama de volta o React (via
   `.jslib` + `postMessage`) pedindo um refresh, ou o React reenvia um novo
   token proativamente (ex: a cada `onAuthStateChange`).

Isso evita reimplementar signup/reset de senha/bloqueio de usuário em C# e
mantém uma única fonte de verdade para sessão.

**Alternativa mais simples para prototipar rápido** (sem bridge JS): tela de
login própria dentro do Unity, chamando diretamente
`POST {SUPABASE_URL}/auth/v1/token?grant_type=password` com
`{ email, password }` e guardando `access_token`/`refresh_token` localmente.
Funciona igual em Editor e em WebGL, mas duplica lógica de auth. Boa opção só
para os primeiros testes antes de implementar a ponte com o React.

## 4. Camada de API (Supabase REST) em C#

Sem SDK oficial de Supabase para Unity/C# — usar `UnityWebRequest` direto
contra o PostgREST e o GoTrue, replicando o que `supabase-js` já faz:

- Base REST: `{SUPABASE_URL}/rest/v1/<tabela>` (GET/POST/PATCH com querystring
  estilo PostgREST: `?user_id=eq.<uuid>&select=*`)
- RPCs: `POST {SUPABASE_URL}/rest/v1/rpc/<função>` com body JSON dos
  parâmetros.
- Headers obrigatórios em toda chamada: `apikey`, `Authorization: Bearer`,
  `Content-Type: application/json`, e para mutações `Prefer: return=representation`.

RPCs que o Hub precisa consumir (assinaturas atuais, ver
`supabase/migrations/`):

| RPC | Parâmetros | Retorno relevante |
|---|---|---|
| `initialize_player_rpg` | `p_user_id uuid` | void — cria `base`, `base_structures` (fogueira nível 1) e `attributes` (todos = 1) |
| `complete_task` | `task_id uuid` | `{ success, xp_gained, shards_gained, new_level, leveled_up, new_xp, new_shards, campfire_bonus_applied, base_shard_bonus_applied }` |
| `increment_habit` | `p_habit_id uuid` | `{ success, completed, current_count, target_count, xp_gained?, shards_gained?, new_xp?, new_level?, new_shards?, leveled_up? }` |

Essas RPCs já fazem toda a lógica de jogo (XP, level up, streak/campfire
bonus, progressão de atributos e de estruturas da base) — o Unity **não deve
recalcular nada disso**, só chamar a RPC e refletir o resultado no HUD/mundo.

## 5. Modelos de dados (TS → C#)

Espelhar `src/types/database.ts` e `src/hooks/useBase.ts` /
`src/hooks/useAvatarFF.ts`. Pontos de atenção para o C#:

- Os enums do QuestLife são **strings em português** (`'Fácil' | 'Média' |
  'Difícil'`, `'Pendente' | 'Concluída'`, etc.) — não mapeiam bem para `enum`
  nativo do C# (que não aceita acentos/espaços como identificador). Usar
  classes de constantes (`public static class TaskDifficulty { public const
  string Facil = "Fácil"; ... }`) ou um enum com `[JsonProperty]` custom por
  valor, dependendo da lib de JSON escolhida (`Newtonsoft.Json` recomendado
  sobre `JsonUtility`, que não lida bem com campos nulos/opcionais).
- Classes a criar: `Profile`, `Goal`, `Task`, `Habit`, `HabitLog`, `Reward`,
  `RewardClaim`, `XpHistory`, `Base`, `BaseStructure`, `Attributes`,
  `AvatarData` — campos idênticos aos das interfaces TS correspondentes.
- Constantes de jogo a portar: `XP_BY_DIFFICULTY`, `SHARDS_BY_DIFFICULTY`,
  `getXpForNextLevel(level) = level * 100` (só para exibir barras de
  progresso client-side; o valor oficial sempre vem do retorno da RPC).

## 6. Layout do Hub e as 5 zonas

Cena única `Hub.unity` com:
- Avatar do jogador (character controller simples: WASD / touch joystick,
  câmera terceira pessoa).
- 5 pontos de interesse fixos no mapa, cada um abrindo um painel de UI ao ser
  ativado (colisão/trigger ou botão de interação):

| Zona | Dados que carrega | Fonte |
|---|---|---|
| **Base (QG)** | `base`, `base_structures` (fogueira), `attributes` | tabelas `base`, `base_structures`, `attributes` |
| **Tarefas** | lista de `tasks` do usuário, ação "completar" | tabela `tasks` + RPC `complete_task` |
| **Metas** | lista de `goals` (Ativa/Concluída) | tabela `goals` |
| **Hábitos** | `habits` + log do dia | tabela `habits`/`habit_logs` + RPC `increment_habit` |
| **Recompensas** | `rewards`, `shards` disponíveis | tabela `rewards`/`reward_claims` |

Visual da Base deve refletir o nível 1–5 (`BASE_LEVEL_INFO`) e o nível da
fogueira (`STRUCTURE_INFO.campfire`, níveis "Fraca/Média/Forte/Intensa/Eterna")
com prefabs distintos por tier — já existem referências 2D em
`src/assets/base/base_1.png` … `base_5.png` que servem de moodboard.

**Recomendação de fases** (evita big-bang):
1. **Fase 1:** Hub navegável + zonas mostrando dados **read-only** (sem
   formulários complexos) + ação simples de completar 1 tarefa/hábito por
   zona como prova de conceito da integração com as RPCs.
2. **Fase 2:** CRUD completo dentro do Hub (criar/editar tarefa, meta,
   hábito, recompensa) via UI Toolkit/uGUI.
3. **Fase 3:** Avatar 3D modular (ver seção 7) e evolução visual da Base por
   nível/streak.

## 7. Avatar 3D

O avatar atual (`useAvatarFF.ts`) é 2D em camadas: `base_id` (classe/gênero),
`hair_id` + `hair_color`, `top_id`/`bottom_id`/`boots_id` + paletas de cor,
`weapon_id`/`accessory_id` opcionais. Não existe um mesh 3D rigged
equivalente hoje.

Recomendação: **não bloquear o Hub por isso**. Fase 1/2 podem usar um avatar
3D "placeholder" (ex: um humanoide simples ou capsula estilizada) tingido com
`palette_top`/`palette_skin` via material, enquanto a customização completa
continua na tela 2D existente (`Avatar.tsx`). Migrar para um rig modular
real (com os mesmos slots: base/cabelo/top/bottom/botas/arma/acessório) é um
trabalho de arte 3D à parte, melhor tratado como fase 3+ com asset pack ou
modelagem própria.

## 8. Build e deploy do WebGL

- `unity/QuestLife3D` gera build WebGL para uma pasta (ex:
  `unity/QuestLife3D/Build/`).
- Copiar/publicar esse build dentro de `public/hub/` do projeto Vite (ou
  servir separado) e criar uma rota React `/hub` (`src/pages/Hub.tsx`) que
  carrega o loader do Unity (`hub/Build/Hub.loader.js`) num container, faz a
  ponte de sessão (seção 3) e mostra um fallback/link para o dashboard 2D
  atual enquanto o Hub 3D não cobre 100% das features.
- CORS: o Supabase (local via CLI e hospedado) já libera CORS por padrão nas
  APIs REST/Auth, então chamadas do Unity WebGL (mesma origem do site, já que
  o build fica servido pelo próprio Vite) não devem ter problema extra.
- Variáveis de ambiente: reaproveitar `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_PUBLISHABLE_KEY` do `.env.local`, passadas ao Unity via a
  ponte de sessão (não hardcodar no C#).

## 9. Testando sem depender só do WebGL final

Como pontes JS (`.jslib`) só funcionam em build WebGL, usar no Editor um modo
de teste com login próprio via REST (seção 3, alternativa simples) apontando
para o Supabase local (`make start` sobe em `http://localhost:54321`),
permitindo iterar Play Mode no Editor sem precisar gerar build a cada
mudança.

## 10. Próximos passos (para a sessão local no Unity)

1. Criar o projeto Unity em `unity/QuestLife3D/` (template 3D URP recomendado
   para WebGL leve) + `.gitignore` de Unity.
2. Implementar `Assets/Scripts/Api/SupabaseClient.cs` (auth REST + PostgREST +
   RPC genérico via `UnityWebRequest`).
3. Portar os modelos de dados (seção 5).
4. Modelar a cena `Hub.unity` com as 5 zonas + avatar placeholder navegável.
5. Ligar cada zona à sua RPC/tabela real (começando por Tarefas, que é o
   fluxo mais usado).
6. Gerar primeiro build WebGL e integrar na rota `/hub` do React.

## Decisões em aberto (confirmar durante a implementação local)

- Ponte de sessão React↔Unity via `.jslib`/`postMessage` vs. login próprio no
  Unity direto contra o Supabase (seção 3) — impacta se o Hub pode also ser
  acessado "solo" fora do React.
- Engine de renderização: URP (mais leve, melhor para WebGL) vs. Built-in.
- Biblioteca de JSON em C#: `Newtonsoft.Json` (via UPM) vs. `JsonUtility`
  nativo — Newtonsoft lida melhor com campos `null`/opcionais do schema atual.
- Se/quando o Hub 3D substitui `Dashboard.tsx` como tela inicial, ou convive
  como uma opção alternativa (`/hub`) por um tempo.
