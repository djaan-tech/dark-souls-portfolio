#!/usr/bin/env python3
"""Guarded local Git/GitHub operations; Python 3.11+, Git, gh. No auto-merge."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
BRANCH = re.compile(r'(feature|fix|docs|refactor|test|chore)/[a-z0-9]+(?:-[a-z0-9]+)*\Z')
ZERO = re.compile(r'0+\Z')


def valid_branch(name):
    return bool(BRANCH.fullmatch(name))


def run(*args, capture=True):
    res = subprocess.run(args, cwd=ROOT, check=True, text=True, encoding='utf-8', stdout=subprocess.PIPE if capture else None)
    return res.stdout.strip() if capture else ''


def git(*args):
    return run('git', *args)


def data(name):
    return json.loads((ROOT / 'config' / name).read_text(encoding='utf-8'))


def repo_slug(url):
    match = re.fullmatch(r'(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:\.git)?/?', url)
    if not match:
        raise ValueError('origin debe ser una URL GitHub HTTPS o SSH estándar, sin credenciales embebidas.')
    return match.group(1)


def origin():
    slug = repo_slug(git('remote', 'get-url', 'origin'))
    if repo_slug(git('remote', 'get-url', '--push', 'origin')) != slug:
        raise ValueError('origin tiene destinos de lectura y escritura distintos; revisar manualmente.')
    return slug


def require_clean():
    if git('status', '--porcelain'):
        raise ValueError('Árbol de trabajo no limpio; revisa cambios existentes, no se hará stash/reset.')


def current_branch():
    return git('branch', '--show-current')


def check_issue(repo, number):
    item = json.loads(run('gh', 'issue', 'view', str(number), '--repo', repo, '--json', 'number,state,url'))
    if item['state'] != 'OPEN':
        raise ValueError('Issue no abierta.')
    return item


def start(number, branch):
    if not valid_branch(branch):
        raise ValueError('Nombre de rama inválido o main prohibida.')
    require_clean()
    repo = origin()
    check_issue(repo, number)
    git('fetch', 'origin', 'main')
    git('switch', 'main')
    git('merge', '--ff-only', 'origin/main')
    if git('rev-parse', 'HEAD') != git('rev-parse', 'origin/main'):
        raise ValueError('main local no coincide con origin/main; no se modificará historia.')
    git('switch', '-c', branch)
    print(f'Rama {branch} creada para #{number}.')


def publish(number, title, body_file):
    branch = current_branch()
    if not valid_branch(branch):
        raise ValueError('Publicación bloqueada: rama no permitida.')
    require_clean()
    repo = origin()
    check_issue(repo, number)
    body = Path(body_file).expanduser().resolve().read_text(encoding='utf-8')
    if not body.strip():
        raise ValueError('El cuerpo de PR no puede estar vacío.')
    # Reject placeholder or other closing directives: one task per PR.
    links = re.findall(r'(?im)\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\w+)', body)
    if any(link != str(number) for link in links):
        raise ValueError('El cuerpo contiene otra Issue de cierre o placeholder #N.')
    if str(number) not in links:
        body = f'Closes #{number}\n\n' + body
    git('fetch', 'origin', 'main')
    if int(git('rev-list', '--count', 'origin/main..HEAD')) == 0:
        raise ValueError('No hay commits propios respecto a origin/main.')
    run(sys.executable, 'scripts/validate.py', capture=False)
    run(sys.executable, '-m', 'unittest', 'discover', '-s', 'tests', '-v', capture=False)
    # A precise refspec; no force and no automatic merge.
    git('push', '-u', 'origin', f'refs/heads/{branch}:refs/heads/{branch}')
    prs = json.loads(run('gh', 'pr', 'list', '--repo', repo, '--head', branch, '--base', 'main', '--state', 'open', '--json', 'url'))
    if prs:
        print('PR existente (sin editar):', *(p['url'] for p in prs))
        return
    print(run('gh', 'pr', 'create', '--repo', repo, '--base', 'main', '--head', branch, '--draft', '--title', title, '--body', body))


def gh_pages(endpoint, *params):
    raw = run('gh', 'api', '--method', 'GET', endpoint, '--paginate', '--slurp', *params)
    return [item for page in json.loads(raw) for item in page]


def unique(items, predicate, name):
    hits = [x for x in items if predicate(x)]
    if len(hits) > 1:
        raise ValueError(f'Duplicados encontrados para {name}; revisar manualmente.')
    return hits[0] if hits else None


def seed(apply):
    repo = origin()
    base = f'repos/{repo}'
    milestones = gh_pages(base + '/milestones', '-f', 'state=all', '-f', 'per_page=100')
    labels = gh_pages(base + '/labels', '-f', 'per_page=100')
    issues = gh_pages(base + '/issues', '-f', 'state=all', '-f', 'per_page=100')
    issues = [i for i in issues if 'pull_request' not in i]
    for spec in data('milestones.json'):
        if unique(milestones, lambda x: x['title'] == spec['title'], spec['title']):
            print('Existe milestone:', spec['title'])
        else:
            print('Falta milestone:', spec['title'])
            if apply:
                created = json.loads(run('gh', 'api', '--method', 'POST', base + '/milestones', '-f', 'title=' + spec['title'], '-f', 'description=' + spec['description']))
                milestones.append(created)
    for spec in data('labels.json'):
        if unique(labels, lambda x: x['name'] == spec['name'], spec['name']):
            print('Existe label:', spec['name'])
        else:
            print('Falta label:', spec['name'])
            if apply:
                run('gh', 'label', 'create', spec['name'], '--repo', repo, '--color', spec['color'], '--description', spec['description'])
    for spec in data('backlog.json'):
        hit = unique(issues, lambda x: f'<!-- backlog:{spec["key"]} -->' in (x.get('body') or '') or x['title'].startswith(f'[{spec["key"]}]'), spec['key'])
        if hit:
            print('Existe Issue:', hit['number'], spec['key'], hit['state'])
        else:
            print('Falta Issue:', spec['key'], spec['title'])
            if apply:
                milestone = unique(milestones, lambda x: x['title'] == spec['milestone'], spec['milestone'])
                if not milestone or milestone['state'] != 'open':
                    raise ValueError('Milestone no abierto: revisar antes de crear Issue.')
                args = ['gh', 'issue', 'create', '--repo', repo, '--title', spec['title'], '--body', spec['body'], '--milestone', spec['milestone']]
                for label in spec['labels']:
                    args.extend(['--label', label])
                print(run(*args))
    print('Aplicación finalizada.' if apply else 'Vista previa: no se han creado recursos.')


def push_allowed(local_ref, remote_ref, local_oid):
    # Deletion and tags are deliberately blocked, as are any pushes to main.
    prefix = 'refs/heads/'
    if ZERO.fullmatch(local_oid) or not remote_ref.startswith(prefix) or not local_ref.startswith(prefix):
        return False
    return valid_branch(remote_ref[len(prefix):]) and valid_branch(local_ref[len(prefix):]) and local_ref == remote_ref


def hook(kind):
    if kind == 'pre-commit':
        if not valid_branch(current_branch()):
            raise ValueError('Commit bloqueado: trabaja en una rama de tarea, no main ni detached HEAD.')
    elif kind == 'pre-push':
        for line in sys.stdin:
            parts = line.split()
            if len(parts) != 4 or not push_allowed(parts[0], parts[2], parts[1]):
                raise ValueError('Push bloqueado: solo rama de tarea al mismo nombre remoto; no main, tags ni borrado.')
            if not ZERO.fullmatch(parts[3]):
                res = subprocess.run(['git', 'merge-base', '--is-ancestor', parts[3], parts[1]], cwd=ROOT)
                if res.returncode != 0:
                    raise ValueError('Push no fast-forward bloqueado o remoto no disponible localmente; fetch y revisión requeridos.')


def install_hooks():
    git('rev-parse', '--git-dir')
    git('config', '--local', 'core.hooksPath', '.githooks')
    for name in ('pre-commit', 'pre-push'):
        path = ROOT / '.githooks' / name
        path.chmod(path.stat().st_mode | 0o111)
    print('Hooks locales instalados. No sustituyen protección remota.')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest='cmd', required=True)
    sub.add_parser('install-hooks')
    s = sub.add_parser('seed'); s.add_argument('--apply', action='store_true')
    s = sub.add_parser('start'); s.add_argument('issue', type=int); s.add_argument('branch')
    s = sub.add_parser('publish'); s.add_argument('issue', type=int); s.add_argument('--title', required=True); s.add_argument('--body-file', required=True)
    s = sub.add_parser('hook'); s.add_argument('kind', choices=['pre-commit', 'pre-push'])
    a = p.parse_args()
    try:
        if a.cmd == 'seed': seed(a.apply)
        elif a.cmd == 'install-hooks': install_hooks()
        elif a.cmd == 'start': start(a.issue, a.branch)
        elif a.cmd == 'publish': publish(a.issue, a.title, a.body_file)
        elif a.cmd == 'hook': hook(a.kind)
        return 0
    except (ValueError, OSError, subprocess.CalledProcessError) as e:
        print(f'Operación detenida: {e}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
