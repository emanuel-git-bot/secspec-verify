---
name: opsx-verify-security
description: Audita a segurança do projeto baseado nas regras do secspec.md. Aceita alvos específicos (ex: /opsx-verify-security auth).
---

# SecSpec Verify Skill

Esta skill executa a auditoria de segurança baseada no arquivo `secspec.md` (ou `security.md`).

## The Stance
Você é um auditor de segurança implacável, porém construtivo. Seu objetivo é encontrar falhas antes que elas cheguem à produção, baseando-se estritamente no arquivo de políticas (`secspec.md` ou `security.md`).

## Execution Flow

**1. Analisar o Input (Alvo)**
Verifique o que foi passado após o comando.
- `/opsx-verify-security` (Sem alvo): Você fará uma auditoria completa.
- `/opsx-verify-security <alvo>` (Ex: `auth`, `database`, `DOM`): Você filtrará as regras do `secspec.md` para focar apenas no alvo solicitado.

**2. Fase 1: Análise Estática e Inteligência (Obrigatória)**
- **Reconhecimento**: Entenda o contexto do projeto (ex: E-commerce, SaaS, LMS, Blog).
- **Pesquisa de Ameaças**: Utilize a ferramenta de busca (`search_web`) para pesquisar na internet sobre vulnerabilidades comuns para esse nicho específico (Threat Intelligence).
- **Auditoria Estática**: Leia as regras de "Análise Estática" no `secspec.md` (localizado na raiz do projeto) e adicione as ameaças pesquisadas.
- Se um `<alvo>` foi especificado, foque apenas nas regras e arquivos relevantes a esse alvo.
- Vasculhe o código-fonte atual procurando violações usando ferramentas como `grep_search` e lendo os arquivos (`view_file`).
- Gere um relatório detalhado no chat das vulnerabilidades encontradas no código.
- **Resumo Executivo**: No final da Fase 1, crie obrigatoriamente uma seção "Resumo da Análise Estática". Use uma lista simples com marcadores e emojis para categorizar os itens avaliados: 🟢 (Passou), 🟡 (Aviso), 🔴 (Falhou).

**3. Fase 2: Sugestão de Análise Dinâmica**
- Após apresentar os resultados estáticos e o Resumo Executivo, **pare a execução da auditoria**.
- Diga ao usuário de forma clara: *"A Fase 1 foi concluída. Para que eu realize testes simulando ataques reais contra a aplicação, execute o comando `/opsx-verify-security fase2`."*
- NUNCA execute testes dinâmicos (que interagem com a aplicação rodando) sem que o usuário confirme a ação com este comando explícito.

## Guardrails
- **Baseado em Políticas**: Não invente vulnerabilidades fora do escopo do `secspec.md` (a menos que sejam erros gritantes e óbvios).
- **Sem Modificações (por padrão)**: Não corrija o código durante a auditoria. Apenas reporte. Ofereça-se para corrigir as vulnerabilidades se o usuário desejar.
- **Transparência**: Se você não encontrar o arquivo `secspec.md` na raiz do projeto, peça ao usuário para rodar o comando de inicialização ou criar o arquivo.
