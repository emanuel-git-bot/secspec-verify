const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const CLI_PATH = path.join(__dirname, '..', 'secspec-cli.js');

function makeTempProject() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'secspec-test-'));
}

function runCli(cwd, args = []) {
    return execFileSync(process.execPath, [CLI_PATH, ...args], { cwd, encoding: 'utf8' });
}

test('init cria os arquivos esperados em um projeto vazio', () => {
    const dir = makeTempProject();
    try {
        runCli(dir);

        assert.ok(fs.existsSync(path.join(dir, 'secspec.md')));
        assert.ok(fs.existsSync(path.join(dir, '.agent', 'skills', 'secspec-verify', 'SKILL.md')));
        assert.ok(fs.existsSync(path.join(dir, '.agent', 'workflows', 'opsx-verify-security.md')));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('init é idempotente e não sobrescreve o secspec.md existente', () => {
    const dir = makeTempProject();
    try {
        runCli(dir);

        const policyFile = path.join(dir, 'secspec.md');
        fs.appendFileSync(policyFile, '\n<!-- customizado pelo usuario -->\n');

        runCli(dir);

        const content = fs.readFileSync(policyFile, 'utf8');
        assert.ok(content.includes('customizado pelo usuario'));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('update sobrescreve a skill e o workflow, mas preserva o secspec.md', () => {
    const dir = makeTempProject();
    try {
        runCli(dir);

        const skillFile = path.join(dir, '.agent', 'skills', 'secspec-verify', 'SKILL.md');
        const policyFile = path.join(dir, 'secspec.md');

        fs.writeFileSync(skillFile, '# versão antiga e desatualizada da skill');
        fs.appendFileSync(policyFile, '\n<!-- customizado pelo usuario -->\n');

        runCli(dir, ['update']);

        const skillContent = fs.readFileSync(skillFile, 'utf8');
        const policyContent = fs.readFileSync(policyFile, 'utf8');

        assert.ok(!skillContent.includes('versão antiga e desatualizada'));
        assert.ok(policyContent.includes('customizado pelo usuario'));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('comando desconhecido retorna código de saída de erro', () => {
    const dir = makeTempProject();
    try {
        assert.throws(() => runCli(dir, ['foo']));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
