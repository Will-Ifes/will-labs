"""Auditoria rápida de riscos de produção em SaaS (Will Labs AI Studio). Só leitura, sem dependências.

  python saas_audit.py <repo>            # sai com 1 se houver achado ALTO
  python saas_audit.py <repo> --strict   # sai com 1 com qualquer achado
Ignore uma linha conscientemente com o comentário `saas-audit: ignore` e explique o motivo ao lado;
pastas ou arquivos inteiros (fixtures de teste, legado) vão em `.saas-audit-ignore`, um padrão por linha.
É um alarme para erros comuns, não substitui revisão de segurança.
"""
import argparse, re, subprocess, sys
from fnmatch import fnmatch
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

SKIP_DIRS = {'.git', 'node_modules', 'dist', 'build', '.next', 'coverage', 'vendor', '.venv', 'venv', '__pycache__', '.turbo', '.worktrees'}
TEXT_EXT = {'.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.cs', '.java', '.go', '.rb', '.php', '.sql', '.prisma',
            '.kt', '.dart', '.swift', '.json', '.yml', '.yaml', '.toml', '.env', '.md', '.html', '.vue', '.svelte', '.sh', '.tf', '.properties'}
ENV_FILE = re.compile(r'(^|/)\.env(\.[\w-]+)?$')
ENV_SAFE = re.compile(r'\.(example|sample|template|dist|defaults?)$')
MONEY = r'(?i:price|amount|total|valor|preco|preço|saldo|balance|cost|custo|subtotal|desconto|discount|fee|taxa|salary|salario)\w*'

RULES = [
    ('ALTO', 'segredo-no-codigo', re.compile(r'(sk_live_[0-9a-zA-Z]{10,}|sk-ant-[\w-]{20,}|sk-proj-[\w-]{20,}|AKIA[0-9A-Z]{16}|ghp_[0-9a-zA-Z]{30,}|xox[bp]-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)'),
     'credencial real no código; revogue-a e mova para o gerenciador de segredos'),
    ('ALTO', 'segredo-exposto-ao-navegador', re.compile(r'\b(NEXT_PUBLIC|VITE|REACT_APP|EXPO_PUBLIC|NUXT_PUBLIC)_\w*(SECRET|PRIVATE|PASSWORD|SERVICE_ROLE|OPENAI|ANTHROPIC|STRIPE_SK|DATABASE_URL)\w*'),
     'variável com prefixo público vai para o bundle do navegador; mantenha no servidor'),
    ('ALTO', 'dinheiro-em-float', re.compile(r'\b' + MONEY + r'\s+(Float|Double)\b|\b(real|doublePrecision|float|double)\(\s*["\']' + MONEY),
     'valor monetário em ponto flutuante; use centavos inteiros ou DECIMAL/NUMERIC'),
    ('ALTO', 'hash-de-senha-fraco', re.compile(r'(md5|sha1|sha256|sha512)[^\n]{0,60}(password|senha|passwd)|(password|senha|passwd)[^\n]{0,60}(md5|sha1|sha256|sha512)', re.I),
     'senha com hash rápido; use Argon2id (ou bcrypt/scrypt)'),
    ('ALTO', 'sql-concatenado', re.compile(r'(\$queryRawUnsafe|\$executeRawUnsafe|\.raw\(\s*`[^`]*\$\{|query\(\s*`\s*(SELECT|INSERT|UPDATE|DELETE)[^`]*\$\{|execute\(\s*f["\'](SELECT|INSERT|UPDATE|DELETE))', re.I),
     'SQL montado com dados interpolados; use parâmetros'),
    ('MEDIO', 'token-em-localstorage', re.compile(r'localStorage\.setItem\(\s*["\'][^"\']*(token|jwt|session)', re.I),
     'token acessível a XSS; prefira cookie HttpOnly, Secure, SameSite'),
    ('MEDIO', 'html-sem-sanitizar', re.compile(r'dangerouslySetInnerHTML|\.innerHTML\s*=|v-html='),
     'HTML injetado; garanta que não vem de usuário ou sanitize'),
    ('MEDIO', 'tls-desligado', re.compile(r'rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["\']?0|verify\s*=\s*False'),
     'verificação TLS desligada'),
]
TYPED_MONEY_FLOAT = re.compile(r'\b(float|double|Float|Double)\??\s+' + MONEY + r'\b')  # C#, Java, Kotlin, Dart, Swift
TYPED_EXT = {'.cs', '.java', '.kt', '.dart', '.swift'}
SQL_MONEY_FLOAT = re.compile(r'\b' + MONEY + r'\s+(?i:float|double precision|double|real)\b')
CORS_WILDCARD = re.compile(r'origin\s*:\s*["\']\*["\']|Access-Control-Allow-Origin["\']?\s*[,:]\s*["\']\*')
CORS_CREDENTIALS = re.compile(r'credentials\s*:\s*true|Allow-Credentials["\']?\s*[,:]\s*["\']?true', re.I)


def list_files(root):
    try:
        out = subprocess.run(['git', '-C', str(root), 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True, check=True).stdout
        tracked = subprocess.run(['git', '-C', str(root), 'ls-files'], capture_output=True, text=True, check=True).stdout
        return [root / f for f in out.splitlines() if f], set(tracked.splitlines())
    except (OSError, subprocess.CalledProcessError):
        files = [p for p in root.rglob('*') if p.is_file() and not SKIP_DIRS.intersection(p.relative_to(root).parts)]
        return files, None


def read_ignored(root):
    path = root / '.saas-audit-ignore'
    if not path.is_file(): return []
    return [line.strip() for line in path.read_text(encoding='utf-8').splitlines() if line.strip() and not line.startswith('#')]


def audit(root):
    files, tracked = list_files(root); findings = []; ignored = read_ignored(root)
    for path in files:
        rel = path.relative_to(root).as_posix()
        if SKIP_DIRS.intersection(rel.split('/')): continue
        if rel.endswith('will-saas-production/scripts/saas_audit.py'): continue  # its own patterns
        if any(fnmatch(rel, pattern) or rel.startswith(pattern.rstrip('/') + '/') for pattern in ignored): continue
        if ENV_FILE.search(rel) and not ENV_SAFE.search(rel):
            if tracked is None or rel in tracked:
                findings.append(('ALTO', 'env-versionado', rel, 0, 'arquivo .env no Git; remova, ponha no .gitignore e revogue os segredos'))
            continue
        if path.suffix.lower() not in TEXT_EXT and not ENV_FILE.search(rel): continue
        try:
            if path.stat().st_size > 1_000_000: continue
            text = path.read_text(encoding='utf-8')
        except (OSError, UnicodeDecodeError):
            continue
        is_doc = path.suffix.lower() == '.md'
        lines = text.splitlines()
        for number, line in enumerate(lines, 1):
            if 'saas-audit: ignore' in line: continue
            for level, rule, pattern, message in RULES:
                if is_doc and rule != 'segredo-no-codigo': continue
                if pattern.search(line): findings.append((level, rule, rel, number, message))
            if (path.suffix.lower() == '.sql' and SQL_MONEY_FLOAT.search(line)) or (path.suffix.lower() in TYPED_EXT and TYPED_MONEY_FLOAT.search(line)):
                findings.append(('ALTO', 'dinheiro-em-float', rel, number, 'valor monetário em ponto flutuante; use centavos inteiros ou DECIMAL/NUMERIC'))
            if not is_doc and CORS_WILDCARD.search(line) and CORS_CREDENTIALS.search(text):
                findings.append(('ALTO', 'cors-aberto-com-credenciais', rel, number, 'origem * com credenciais; liste as origens permitidas'))
    return findings


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('repo', type=Path); parser.add_argument('--strict', action='store_true')
    args = parser.parse_args()
    root = args.repo.resolve()
    if not root.is_dir(): parser.error('pasta não existe')
    findings = audit(root)
    for level, rule, rel, number, message in sorted(findings, key=lambda f: (f[0] != 'ALTO', f[2], f[3])):
        print(f'{level:5} {rel}{":" + str(number) if number else ""}  [{rule}] {message}')
    high = sum(1 for f in findings if f[0] == 'ALTO')
    print(f'{len(findings)} achado(s), {high} alto(s).' if findings else 'Nenhum achado. Isso não prova que o sistema é seguro; revise os pontos do will-saas-production.')
    sys.exit(1 if high or (args.strict and findings) else 0)


if __name__ == '__main__':
    main()
