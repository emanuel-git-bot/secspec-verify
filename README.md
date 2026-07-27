# SecSpec

O **SecSpec** é um sistema baseado no OpenSpec, mas focado exclusivamente na segurança e em serviços de autoteste orientados a agentes de IA.

## Como funciona?

O SecSpec fornece ao seu projeto:
1. Uma **Skill de IA** para o seu agente (`secspec-verify`).
2. Um arquivo de **Política de Segurança** (`secspec.md`) que dita regras locais.

Quando você quer auditar o seu sistema em busca de vulnerabilidades, basta conversar com o agente de IA e ele usará essas regras como "motor" da auditoria.

## Instalação

Para inicializar o SecSpec no seu projeto atual, execute o script de inicialização:

```bash
node secspec-cli.js
```

Isso fará com que o template padrão de segurança (`secspec.md`) e a lógica do agente sejam instalados na pasta do seu projeto.

## Atualizando

Quando a skill (`SKILL.md`) receber melhorias nesta fonte, atualize projetos já inicializados sem perder sua política customizada:

```bash
node secspec-cli.js update
```

Esse comando sobrescreve apenas a skill e o workflow (`.agent/skills/secspec-verify`, `.agent/workflows/opsx-verify-security.md`) — o seu `secspec.md` **nunca** é sobrescrito automaticamente.

## Utilização

No chat com a Inteligência Artificial, digite o seguinte comando:

```
/opsx-verify-security
```

Para auditar um alvo específico (como o módulo de login ou banco de dados), passe o nome do alvo como argumento:

```
/opsx-verify-security auth
```

O Agente fará uma **Análise Estática** do seu código-fonte e, após relatar vulnerabilidades arquiteturais, perguntará se você deseja prosseguir para uma **Análise Dinâmica** (testes diretos).

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.
