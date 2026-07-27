---
name: SecSpec Policy
version: "1.1"
description: Regras de segurança e diretrizes de auditoria para o projeto.
---

# Diretrizes de Segurança (SecSpec)

Este documento dita as regras que o agente deve auditar ao executar `/opsx-verify-security`. Este é o **único** arquivo de política reconhecido pela skill (não use `security.md` ou variações).

## 1. Análise Estática (Inspeção de Código)

O agente deve vasculhar passivamente o código-fonte em busca de violações nestas categorias:

*   **Vazamento de Credenciais**: Garantir que a IA ou desenvolvedores não deixaram tokens, chaves de API, ou senhas hardcoded no código (inclusive como valor de fallback, ex: `process.env.X || "valor-fixo"`).
*   **Vulnerabilidades de Injeção**: SQL Injection, NoSQL Injection, Command Injection (`eval`, `exec`, `child_process` com entrada não sanitizada), XSS, CSRF. Entradas devem ser sanitizadas e queries devem ser parametrizadas.
*   **Lógica de Autoridade no Frontend**: Funções críticas (alterar preços, aplicar descontos, habilitar botões de admin, alterar variáveis de estado sensíveis) **nunca** devem depender da manipulação do DOM. Toda validação de autoridade deve estar isolada no Backend.
*   **Armazenamento Inseguro (Storage/Cookies)**:
    *   Verificar se `localStorage` e `sessionStorage` não estão expondo dados sensíveis ou permitindo escalonamento de privilégios.
    *   Sessões e Cookies devem estar configurados com flags de segurança corretas (ex: `HttpOnly`, `Secure`, `SameSite`).
*   **APIs Órfãs e IDOR**: Identificar endpoints declarados mas sem middleware de autenticação/autorização, e checar se objetos são acessados por ID sem validar se pertencem ao usuário autenticado (Insecure Direct Object Reference / Broken Object Level Authorization).
*   **Mass Assignment**: Verificar se endpoints de update aceitam campos que o cliente não deveria poder alterar (ex: `role`, `isAdmin`, `balance`) por virem direto de `req.body` sem allowlist de campos.
*   **SSRF (Server-Side Request Forgery)**: Checar se o backend faz requisições HTTP para URLs fornecidas pelo usuário sem validação (ex: proxy de imagem, webhook, importador de URL).
*   **Path Traversal / Arbitrary File Read-Write**: Checar manipulação de caminhos de arquivo vindos do usuário (`../`, uploads, downloads por nome de arquivo).
*   **Upload de Arquivos Inseguro**: Validar tipo/extensão real do arquivo (não só o nome), limite de tamanho, e se arquivos enviados por usuários ficam acessíveis/executáveis publicamente.
*   **Deserialização Insegura**: Uso de `eval`, `pickle`, `unserialize` ou similares sobre dados não confiáveis.
*   **Dependências Vulneráveis**: Verificar se há pacotes desatualizados com CVEs conhecidos (`package.json`, `requirements.txt`, lockfiles).
*   **Configuração de CORS**: Checar se `Access-Control-Allow-Origin: *` está combinado com `Access-Control-Allow-Credentials: true` (combinação insegura).
*   **Cabeçalhos de Segurança HTTP**: Presença de `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Strict-Transport-Security`.
*   **Vazamento de Informação em Erros**: Stack traces, mensagens de erro detalhadas ou variáveis de ambiente expostas em respostas de produção.
*   **Aleatoriedade Insegura**: Uso de `Math.random()` (ou equivalentes não criptográficos) para gerar tokens, senhas temporárias, ou IDs de reset de senha.
*   **Open Redirect**: Redirecionamentos que usam parâmetro da URL sem validar o domínio de destino.
*   **JWT Mal Validado**: Aceitação do algoritmo `none`, ausência de checagem de expiração/assinatura, ou uso de segredo fraco.
*   **Isolamento Multi-tenant**: Em sistemas multi-empresa/multi-cliente, checar se toda query filtra corretamente por `tenant_id`/`organization_id` do usuário autenticado.

## 2. Análise Dinâmica e Testes (Interação)

Testes ativos que o agente deve executar (ou guiar o usuário a executar) contra o sistema rodando — **sempre em ambiente autorizado, nunca em produção sem consentimento explícito**:

*   **Controle de Acesso (RBAC)**: Fazer login e forçar ações com perfis variados (Admin, Usuário Normal, Usuário Banido).
*   **IDOR Ativo**: Trocar IDs em URLs/parâmetros/paths (ex: `/api/orders/123` -> `/api/orders/124`) e verificar se dados de outro usuário são retornados.
*   **Fluxos Críticos**: Testar o sistema de recuperação de senha buscando brechas lógicas (ex: token previsível, reuso de token, ausência de expiração).
*   **Enumeração de Usuários**: Comparar respostas de login/registro/reset para descobrir se é possível inferir se um e-mail/usuário existe.
*   **Força Bruta e Bloqueio de Conta**: Testar se há bloqueio/CAPTCHA/atraso progressivo após tentativas de login repetidas.
*   **Race Conditions**: Disparar requisições concorrentes em endpoints financeiros ou de estoque (ex: resgatar o mesmo cupom duas vezes, comprar o último item em paralelo) para checar condições de corrida.
*   **Fuzzing de Parâmetros de API**: Enviar tipos inesperados (arrays onde se espera string, números negativos, valores extremos, payloads vazios) e observar erros ou comportamento anômalo.
*   **CORS Ativo**: Enviar um cabeçalho `Origin` arbitrário e checar se o servidor reflete `Access-Control-Allow-Origin` de forma insegura.
*   **Upload Malicioso**: Tentar enviar arquivos com dupla extensão, webshells, ou SVG/HTML com payload de XSS.
*   **Proteção de Infraestrutura**:
    *   Verificar se o Rate Limiting bloqueia abusos.
    *   Verificar se o sistema de Cache não está vazando dados entre sessões.
*   **Threat Intel**: Pesquisar ativamente na internet por brechas recentes em sistemas similares (ex: e-commerces) e testar essas mesmas brechas na nossa API.

## 3. Ferramentas Recomendadas para Verificação Independente

Ao final da auditoria, o agente deve indicar ferramentas externas para validar os achados de forma independente. Elas complementam — não substituem — a análise do agente:

*   **Scanner DAST / varredura geral**: OWASP ZAP, Burp Suite (Community/Pro), Nikto.
*   **Scanner de vulnerabilidades web automatizado**: Nuclei (projectdiscovery).
*   **Dependências vulneráveis (SCA)**: `npm audit` / `pip-audit`, OWASP Dependency-Check, Snyk, Trivy (containers e IaC).
*   **Segredos vazados no código/histórico do Git**: gitleaks, TruffleHog.
*   **Cabeçalhos de segurança HTTP**: Mozilla Observatory (observatory.mozilla.org), securityheaders.com.
*   **SSL/TLS**: testssl.sh, SSL Labs (ssllabs.com/ssltest).
*   **Análise estática de código (SAST)**: Semgrep, SonarQube Community, GitHub CodeQL.
*   **Testes de API/fuzzing**: ffuf, Postman/Newman com scripts de segurança, sqlmap (apenas em ambientes com autorização explícita).

> ⚠️ Todas essas ferramentas devem ser usadas apenas contra sistemas para os quais você tem autorização explícita de teste.
