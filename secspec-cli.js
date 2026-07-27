#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = process.cwd();
const SKILL_SOURCE = path.join(__dirname, '.agent', 'skills', 'secspec-verify', 'SKILL.md');
const WORKFLOW_SOURCE = path.join(__dirname, '.agent', 'workflows', 'opsx-verify-security.md');
const TEMPLATE_SOURCE = path.join(__dirname, 'secspec.md');

const targetSkillDir = path.join(PROJECT_ROOT, '.agent', 'skills', 'secspec-verify');
const targetSkillFile = path.join(targetSkillDir, 'SKILL.md');

const targetWorkflowDir = path.join(PROJECT_ROOT, '.agent', 'workflows');
const targetWorkflowFile = path.join(targetWorkflowDir, 'opsx-verify-security.md');

const targetTemplateFile = path.join(PROJECT_ROOT, 'secspec.md');

function readVersion(filePath) {
    if (!fs.existsSync(filePath)) return null;
    const match = fs.readFileSync(filePath, 'utf8').match(/^version:\s*"?([^"\n]+)"?/m);
    return match ? match[1].trim() : null;
}

function initSecSpec() {
    console.log("Inicializando o SecSpec no projeto atual...");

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
        console.log(`[=] A skill SecSpec já está instalada. Use "node secspec-cli.js update" para atualizar.`);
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

function updateSecSpec() {
    console.log("Atualizando o motor do SecSpec (skill + workflow)...");
    console.log("Observação: o seu secspec.md (política) NUNCA é sobrescrito automaticamente.\n");

    if (!fs.existsSync(SKILL_SOURCE) || !fs.existsSync(WORKFLOW_SOURCE)) {
        console.error("[-] Falha: fontes da skill/workflow não encontradas. Rode este comando a partir do repositório do SecSpec.");
        process.exitCode = 1;
        return;
    }

    if (!fs.existsSync(targetSkillDir)) fs.mkdirSync(targetSkillDir, { recursive: true });
    if (!fs.existsSync(targetWorkflowDir)) fs.mkdirSync(targetWorkflowDir, { recursive: true });

    const oldVersion = readVersion(targetSkillFile);
    const newVersion = readVersion(SKILL_SOURCE);

    fs.copyFileSync(SKILL_SOURCE, targetSkillFile);
    fs.copyFileSync(WORKFLOW_SOURCE, targetWorkflowFile);

    if (oldVersion && newVersion) {
        console.log(`[+] Skill atualizada: v${oldVersion} -> v${newVersion}`);
    } else {
        console.log(`[+] Skill atualizada: ${targetSkillFile}`);
    }
    console.log(`[+] Workflow atualizado: ${targetWorkflowFile}`);
    console.log("\n✅ Atualização concluída.");
}

const command = process.argv[2];

if (command === 'update') {
    updateSecSpec();
} else if (!command || command === 'init') {
    initSecSpec();
} else {
    console.error(`[-] Comando desconhecido: ${command}`);
    console.error(`Uso: node secspec-cli.js [init|update]`);
    process.exitCode = 1;
}
