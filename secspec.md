---
name: SecSpec Policy
version: "1.0"
description: Regras de segurança e diretrizes de auditoria para o projeto.
---

# Diretrizes de Segurança (SecSpec)

Este documento dita as regras que o agente deve auditar ao executar `/opsx-verify-security`. 

## 1. Análise Estática (Inspeção de Código)

O agente deve vasculhar passivamente o código-fonte em busca de violações nestas categorias:

*   **Vazamento de Credenciais**: Garantir que a IA ou desenvolvedores não deixaram tokens, chaves de API, ou senhas hardcoded no código.
*   **Vulnerabilidades de Injeção**: Garantir proteção contra SQL Injection, XSS, CSRF. Entradas devem ser sanitizadas e queries devem ser parametrizadas.
*   **Lógica de Autoridade no Frontend**: Funções críticas (alterar preços, aplicar descontos, habilitar botões de admin, alterar variáveis de estado sensíveis) **nunca** devem depender da manipulação do DOM. Toda validação de autoridade deve estar isolada no Backend.
*   **Armazenamento Inseguro (Storage/Cookies)**: 
    *   Verificar se `localStorage` e `sessionStorage` não estão expondo dados sensíveis ou permitindo escalonamento de privilégios.
    *   Sessões e Cookies devem estar configurados com flags de segurança corretas (ex: `HttpOnly`, `Secure`).
*   **APIs Órfãs**: Identificar endpoints de API declarados mas não implementados corretamente ou sem middleware de autenticação.

## 2. Análise Dinâmica e Testes (Interação)

Testes ativos que o agente deve executar (ou guiar o usuário a executar) contra o sistema rodando:

*   **Controle de Acesso (RBAC)**: Fazer login e forçar ações com perfis variados (Admin, Usuário Normal, Usuário Banido).
*   **Fluxos Críticos**: Testar o sistema de recuperação de senha buscando brechas lógicas.
*   **Proteção de Infraestrutura**: 
    *   Verificar se o Rate Limiting bloqueia abusos.
    *   Verificar se o sistema de Cache não está vazando dados entre sessões.
*   **Threat Intel**: Pesquisar ativamente na internet por brechas recentes em sistemas similares (ex: e-commerces) e testar essas mesmas brechas na nossa API.
