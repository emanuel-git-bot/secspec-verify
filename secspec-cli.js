#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = process.cwd();
const SKILL_SOURCE = path.join(__dirname, '.agent', 'skills', 'secspec-verify', 'SKILL.md');
const WORKFLOW_SOURCE = path.join(__dirname, '.agent', 'workflows', 'opsx-verify-security.md');
const TEMPLATE_SOURCE = path.join(__dirname, 'secspec.md');

function initSecSpec() {
    console.log("Inicializando o SecSpec no projeto atual...");
    
    const targetSkillDir = path.join(PROJECT_ROOT, '.agent', 'skills', 'secspec-verify');
    const targetSkillFile = path.join(targetSkillDir, 'SKILL.md');
    
    const targetWorkflowDir = path.join(PROJECT_ROOT, '.agent', 'workflows');
    const targetWorkflowFile = path.join(targetWorkflowDir, 'opsx-verify-security.md');
    
    const targetTemplateFile = path.join(PROJECT_ROOT, 'secspec.md');

    // Cria as pastas se não existirem
    if (!fs.existsSync(targetSkillDir)) {
        fs.mkdirSync(targetSkillDir, { recursive: true });
        console.log(`[+] Criado o diretório: ${targetSkillDir}`);
    }
    if (!fs.existsSync(targetWorkflowDir)) {
        fs.mkdirSync(targetWorkflowDir, { recursive: true });
        console.log(`[+] Criado o diretório: ${targetWorkflowDir}`);
    }


    // Copia o arquivo SKILL.md
    if (!fs.existsSync(targetSkillFile)) {
        if (fs.existsSync(SKILL_SOURCE)) {
            fs.copyFileSync(SKILL_SOURCE, targetSkillFile);
            console.log(`[+] Instalada a skill SecSpec: ${targetSkillFile}`);
        } else {
            console.error(`[-] Falha: Arquivo fonte da skill não encontrado em ${SKILL_SOURCE}`);
        }
    } else {
        console.log(`[=] A skill SecSpec já está instalada.`);
    }

    // Copia o arquivo de Workflow (Para habilitar o Slash Command)
    if (!fs.existsSync(targetWorkflowFile)) {
        if (fs.existsSync(WORKFLOW_SOURCE)) {
            fs.copyFileSync(WORKFLOW_SOURCE, targetWorkflowFile);
            console.log(`[+] Instalado o comando de atalho: ${targetWorkflowFile}`);
        } else {
            console.error(`[-] Falha: Arquivo fonte do workflow não encontrado em ${WORKFLOW_SOURCE}`);
        }
    } else {
        console.log(`[=] O comando de atalho já está instalado.`);
    }

    // Copia o arquivo de regras secspec.md
    if (!fs.existsSync(targetTemplateFile)) {
        if (fs.existsSync(TEMPLATE_SOURCE)) {
            fs.copyFileSync(TEMPLATE_SOURCE, targetTemplateFile);
            console.log(`[+] Criado o arquivo de políticas: ${targetTemplateFile}`);
        } else {
            console.error(`[-] Falha: Arquivo fonte da política não encontrado em ${TEMPLATE_SOURCE}`);
        }
    } else {
        console.log(`[=] O arquivo secspec.md já existe.`);
    }

    console.log("\n🚀 SecSpec inicializado com sucesso!");
    console.log("No chat com a IA, execute `/opsx-verify-security` para iniciar a auditoria.");
}

initSecSpec();
