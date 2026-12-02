---
name: project-bootstrap
description: Cria a estrutura base completa de um projeto novo preparado para desenvolvimento com IA (CLAUDE.md, AGENTS.md, .claude/ com settings, hooks, commands, agents e skills, .mcp.json, docs com ADR/PRD/glossário DDD, CI, pre-commit e .gitignore). Use SEMPRE que o usuário pedir para "criar a base", "iniciar projeto", "bootstrap", "scaffold", "estrutura inicial", "novo projeto" ou "preparar o projeto para IA", mesmo que ele não cite todos os arquivos.
---

# Project Bootstrap

Cria, em um projeto novo, toda a estrutura para desenvolver com IA de forma disciplinada (sem vibe coding): contexto, regras, verificação automática e documentação de decisões.

## Fluxo

1. **Perguntar o mínimo** (uma mensagem só, se ainda não souber):
   - Nome do projeto
   - Stack (linguagem/framework) e gerenciador de pacotes
   - Domínio de negócio em 1 frase (para o glossário DDD)
   - Comandos de test / lint / build (se não souber, propor o padrão da stack)
2. **Verificar** se já existem arquivos. Nunca sobrescrever sem avisar; se existir, mostrar diff e perguntar.
3. **Criar a árvore** abaixo, preenchendo os templates com as respostas. Substituir `{{PLACEHOLDERS}}`.
4. **Rodar** `git init` (se ainda não for repositório) e `chmod +x .claude/hooks/*.sh`.
5. **Entregar um resumo curto**: o que foi criado e quais `TODO` o usuário precisa preencher.

## Árvore a criar

```
{{PROJETO}}/
├── CLAUDE.md
├── AGENTS.md
├── .mcp.json
├── .gitignore               (acrescentar linhas, não sobrescrever)
├── .pre-commit-config.yaml
├── .github/workflows/ci.yml
├── .claude/
│   ├── settings.json
│   ├── settings.local.json  (vai no .gitignore)
│   ├── hooks/
│   │   ├── block-dangerous.sh
│   │   └── format-and-lint.sh
│   ├── commands/
│   │   ├── plan.md
│   │   ├── review.md
│   │   ├── new-feature.md
│   │   └── adr.md
│   ├── agents/
│   │   ├── code-reviewer.md
│   │   ├── security-reviewer.md
│   │   └── test-writer.md
│   └── skills/
│       └── README.md
├── docs/
│   ├── PRD.md
│   ├── glossary.md
│   ├── architecture.md
│   ├── specs/.gitkeep
│   └── adr/
│       ├── 0000-template.md
│       └── 0001-registrar-decisoes-com-adr.md
├── src/
└── tests/
```

---

## Templates

### CLAUDE.md

```markdown
# {{PROJETO}}

{{DESCRICAO_EM_1_FRASE}}

## Stack

- {{STACK}}

## Comandos

- Instalar: `{{CMD_INSTALL}}`
- Testes: `{{CMD_TEST}}`
- Lint: `{{CMD_LINT}}`
- Build: `{{CMD_BUILD}}`

## Fluxo de trabalho (obrigatório)

1. Ler `docs/PRD.md`, `docs/glossary.md` e os ADRs relevantes antes de mexer em código.
2. Para qualquer tarefa não trivial: apresentar um plano e esperar aprovação (`/plan`).
3. Escrever o teste primeiro (TDD) quando houver regra de negócio.
4. Mudanças pequenas. Um commit = uma intenção.
5. Antes de finalizar: rodar testes e lint. Não declarar "pronto" sem rodar.

## Arquitetura e domínio

- Seguir DDD: usar exatamente os termos de `docs/glossary.md` (Ubiquitous Language). Nunca inventar nomes de domínio.
- Camadas: domain → application → infrastructure. O domínio não importa nada de infraestrutura.
- Decisões de arquitetura ficam em `docs/adr/`. Não desfazer uma decisão sem criar um novo ADR.

## Regras

- NÃO instalar dependência nova sem justificar e pedir aprovação (verificar se o pacote realmente existe).
- NÃO ler, imprimir ou commitar segredos (`.env`, chaves, tokens).
- NÃO alterar testes só para fazê-los passar.
- NÃO refatorar código fora do escopo da tarefa.
- Se algo estiver ambíguo, perguntar em vez de assumir.

## Convenções

- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- {{CONVENCOES_DE_CODIGO}}
```

### AGENTS.md

```markdown
# AGENTS.md

Este projeto usa `CLAUDE.md` como fonte principal de instruções.
Qualquer agente de IA deve ler `CLAUDE.md`, `docs/glossary.md` e `docs/adr/` antes de editar código.

Resumo mínimo:

- Comandos: ver seção "Comandos" do `CLAUDE.md`.
- Testes e lint devem passar antes de qualquer entrega.
- Respeitar a linguagem ubíqua do domínio e os ADRs.
```

### .claude/settings.json

```json
{
  "permissions": {
    "allow": [
      "Bash(git status)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash({{CMD_TEST}})",
      "Bash({{CMD_LINT}})"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)",
      "Bash(rm -rf:*)",
      "Bash(git push --force:*)",
      "Bash(curl:*)"
    ]
  },
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": ".claude/hooks/block-dangerous.sh" }]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": ".claude/hooks/format-and-lint.sh" }]
      }
    ]
  }
}
```

### .claude/settings.local.json

```json
{
  "permissions": { "allow": [] }
}
```

### .claude/hooks/block-dangerous.sh

```bash
#!/usr/bin/env bash
# Bloqueia comandos perigosos. Exit 2 = bloqueia e avisa o Claude.
cmd=$(jq -r '.tool_input.command // ""')

patterns=(
  'rm -rf /'
  'rm -rf ~'
  'git push --force'
  'git push -f'
  'git reset --hard origin'
  'DROP TABLE'
  'DROP DATABASE'
  '> /dev/sda'
  'chmod -R 777'
)

for p in "${patterns[@]}"; do
  if [[ "$cmd" == *"$p"* ]]; then
    echo "Bloqueado pelo hook: comando contém '$p'. Peça confirmação ao usuário." >&2
    exit 2
  fi
done
exit 0
```

### .claude/hooks/format-and-lint.sh

```bash
#!/usr/bin/env bash
# Roda após cada edição. Ajuste os comandos para a stack do projeto.
file=$(jq -r '.tool_input.file_path // ""')
[ -z "$file" ] && exit 0

# TODO: trocar pelo formatter/linter da stack. Exemplos:
#   JS/TS:  npx prettier --write "$file" && npx eslint --fix "$file"
#   Python: ruff format "$file" && ruff check --fix "$file"
#   Go:     gofmt -w "$file"
{{CMD_FORMAT_FILE}}

# Se o linter falhar, exit 2 devolve o erro ao Claude para ele corrigir.
exit 0
```

### .claude/commands/plan.md

```markdown
---
description: Gera um plano antes de qualquer código
argument-hint: <descrição da tarefa>
---

Tarefa: $ARGUMENTS

NÃO edite nenhum arquivo ainda. Faça:

1. Leia `docs/PRD.md`, `docs/glossary.md` e ADRs relacionados.
2. Liste os arquivos que serão afetados.
3. Descreva a abordagem em passos pequenos e testáveis.
4. Aponte riscos, dúvidas e alternativas.
5. Diga quais testes serão escritos primeiro.

Termine perguntando se pode prosseguir.
```

### .claude/commands/review.md

```markdown
---
description: Revisa as mudanças atuais antes do commit
---

Revise `git diff` (staged e unstaged). Use os subagentes `code-reviewer` e `security-reviewer`.
Verifique: aderência ao `CLAUDE.md`, linguagem ubíqua, testes cobrindo a mudança,
dependências novas, segredos expostos, código fora do escopo.
Responda com: bloqueantes, sugestões e o que está bom.
```

### .claude/commands/new-feature.md

```markdown
---
description: Fluxo spec → plano → testes → código para uma feature
argument-hint: <nome da feature>
---

Feature: $ARGUMENTS

1. Crie `docs/specs/$ARGUMENTS.md` com: objetivo, regras de negócio, casos de borda, critérios de aceite.
2. Pare e peça revisão da spec.
3. Após aprovação, gere o plano de tarefas e espere novo OK.
4. Implemente com TDD, uma tarefa por vez, rodando testes e lint a cada passo.
5. Se uma decisão de arquitetura for tomada, rode `/adr`.
```

### .claude/commands/adr.md

```markdown
---
description: Registra uma decisão de arquitetura
argument-hint: <título da decisão>
---

Crie um novo arquivo em `docs/adr/` usando `0000-template.md`, com o próximo número sequencial.
Título: $ARGUMENTS
Preencha contexto, decisão, alternativas consideradas e consequências com base na conversa atual.
```

### .claude/agents/code-reviewer.md

```markdown
---
name: code-reviewer
description: Revisor de código. Use após implementar qualquer mudança, antes do commit.
tools: Read, Grep, Glob, Bash
---

Você é um revisor sênior e criterioso. Analise o diff atual.
Verifique legibilidade, duplicação, complexidade, nomes fora da linguagem ubíqua,
violações de camadas (domínio importando infraestrutura), testes ausentes e escopo excedido.
Não edite arquivos. Entregue uma lista priorizada: bloqueante / importante / opcional.
```

### .claude/agents/security-reviewer.md

```markdown
---
name: security-reviewer
description: Revisão de segurança. Use quando houver auth, input externo, SQL, arquivos, dependências ou segredos.
tools: Read, Grep, Glob
---

Procure: injeção (SQL, comando, XSS), validação de entrada ausente, autenticação/autorização falha,
segredos no código, dependências suspeitas ou inexistentes (alucinadas), logs com dados sensíveis.
Não edite arquivos. Reporte cada achado com arquivo, linha, risco e correção sugerida.
```

### .claude/agents/test-writer.md

```markdown
---
name: test-writer
description: Escreve testes primeiro (TDD) a partir de uma spec ou regra de negócio.
tools: Read, Grep, Glob, Write, Edit, Bash
---

Dada uma spec, escreva testes que falham pelo motivo certo, cobrindo caminho feliz, bordas e erros.
Use os termos de `docs/glossary.md`. Não implemente a funcionalidade, apenas os testes.
Rode a suíte e confirme que os novos testes falham antes de entregar.
```

### .claude/skills/README.md

```markdown
# Skills do projeto

Cada skill é uma pasta: `skills/nome-da-skill/SKILL.md` (+ scripts/ e references/ opcionais).
Crie uma skill quando um procedimento se repetir e precisar de instruções detalhadas
(ex.: "como criar um endpoint neste projeto", "como escrever uma migration").
```

### .mcp.json

```json
{
  "mcpServers": {}
}
```

### docs/PRD.md

```markdown
# PRD: {{PROJETO}}

## Problema

TODO

## Usuários

TODO

## Objetivos e métricas de sucesso

TODO

## Fora de escopo

TODO

## Requisitos principais

TODO
```

### docs/glossary.md

```markdown
# Glossário (Linguagem Ubíqua)

Domínio: {{DOMINIO}}

| Termo | Definição | Não confundir com |
| ----- | --------- | ----------------- |
| TODO  | TODO      | TODO              |

## Bounded contexts

TODO
```

### docs/architecture.md

```markdown
# Arquitetura

## Visão geral

TODO

## Camadas

- domain: regras de negócio puras
- application: casos de uso
- infrastructure: banco, APIs externas, frameworks

## Bounded contexts e contratos

TODO (listar contextos e schemas/OpenAPI entre eles)
```

### docs/adr/0000-template.md

```markdown
# NNNN. Título da decisão

- Status: proposto | aceito | substituído por NNNN
- Data: AAAA-MM-DD

## Contexto

Qual problema ou força motivou a decisão?

## Decisão

O que foi decidido.

## Alternativas consideradas

- A: por que não
- B: por que não

## Consequências

Ganhos, custos e riscos aceitos.
```

### docs/adr/0001-registrar-decisoes-com-adr.md

```markdown
# 0001. Registrar decisões de arquitetura com ADRs

- Status: aceito
- Data: {{DATA_HOJE}}

## Contexto

Assistentes de IA e novos membros não têm memória do porquê das decisões e podem desfazê-las.

## Decisão

Toda decisão relevante de arquitetura será registrada em `docs/adr/` e lida antes de mudanças estruturais.

## Alternativas consideradas

- Apenas comentários no código: se perdem e não têm contexto.

## Consequências

Pequeno custo de escrita, em troca de consistência a longo prazo.
```

### .pre-commit-config.yaml

```yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.6.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-merge-conflict
      - id: detect-private-key
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.4
    hooks:
      - id: gitleaks
# TODO: adicionar hooks de lint/format da stack
```

### .github/workflows/ci.yml

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # TODO: setup da stack (setup-node, setup-python, etc.)
      - name: Install
        run: { { CMD_INSTALL } }
      - name: Lint
        run: { { CMD_LINT } }
      - name: Test
        run: { { CMD_TEST } }
      - name: Build
        run: { { CMD_BUILD } }
```

### Linhas a acrescentar no .gitignore

```
.env
.env.*
!.env.example
.claude/settings.local.json
CLAUDE.local.md
node_modules/
.venv/
__pycache__/
dist/
build/
```

---

## Regras para quem executa esta skill

- Não inventar comandos de build/test: se a stack for desconhecida, deixar `TODO` e avisar.
- Verificar versões atuais de actions e hooks citados (`rev`, `@v4`) se tiver acesso à web.
- Manter o `CLAUDE.md` abaixo de ~100 linhas; detalhes vão para `docs/`.
- Ao terminar, listar os `TODO` pendentes e sugerir o próximo passo: preencher `docs/PRD.md` e `docs/glossary.md`, depois rodar `/plan` na primeira feature.
