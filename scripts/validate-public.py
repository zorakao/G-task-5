#!/usr/bin/env python3
"""Fail-closed check for the distributable file set. Does not publish or mutate Git."""
from pathlib import Path, PurePosixPath
import hashlib,json,re,subprocess,sys
ROOT=Path(__file__).resolve().parent.parent
GENERATED={'node_modules','dist','artifacts','playwright-report','test-results'}
FORBIDDEN=('references/','docs/engineering/','docs/design/','docs/verification/','private/')
def validate(root=ROOT):
    root=Path(root).resolve();manifest=json.loads((root/'public-files.json').read_text())
    rows=manifest['files'];paths=[r['path'] for r in rows];errors=[]
    if len(paths)!=len(set(paths)):errors.append('Duplicate whitelist path')
    for r in rows:
        f=r['path'];p=root/f;q=PurePosixPath(f)
        if q.is_absolute() or '..' in q.parts or '\\' in f or f.startswith(FORBIDDEN):errors.append('Forbidden path: '+f);continue
        if r['class'] not in ['A','B'] or (r['class']=='B' and not r.get('reviewedDerivative')):errors.append('Unreviewed classification: '+f)
        if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(root):errors.append('Missing/linked file: '+f);continue
        b=p.read_bytes()
        if f!='public-files.json' and hashlib.sha256(b).hexdigest()!=r['sha256']:errors.append('Content differs from reviewed whitelist: '+f)
        try:t=b.decode('utf-8')
        except UnicodeDecodeError:continue
        if f!='scripts/validate-public.py':
            if f!='.gitignore' and re.search(r'/Users/|/home/|/private/|/var/folders/|file://|[A-Z]:\\Users\\',t):errors.append('Local absolute path: '+f)
            if not f.startswith('public/licenses/') and re.search(r'(?i)\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b',t.replace('https://user:password@github.com/','https://github.com/')):errors.append('Email-like value: '+f)
            if re.search(r'(?i)(?:gh[pousr]_[a-z0-9]{20,}|github_pat_[a-z0-9_]{20,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)',t):errors.append('Credential-like value: '+f)
            if re.search(r'(?:docs/engineering/|references/Code-Aquarium|docs/design/|docs/verification/)',t) and f!='.gitignore':errors.append('Private source reference: '+f)
        if p.suffix=='.md':
            content=re.sub(r'```.*?```','',t,flags=re.S)
            for target in re.findall(r'!?\[[^\]]*\]\(([^)]+)\)',content):
                if re.match(r'^[A-Za-z]+:',target) or target.startswith('#'):continue
                target=target.split('#')[0]
                destination=(p.parent/target).resolve()
                if not destination.is_relative_to(root) or str(destination.relative_to(root)) not in paths:errors.append('Non-public link in '+f+': '+target)
    # Generated artifacts may exist locally but may never become tracked release files.
    for p in root.rglob('*'):
        relative=p.relative_to(root);f=relative.as_posix()
        if relative.parts[0] in GENERATED or relative.parts[0]=='.git':continue
        if p.is_symlink():errors.append('Linked candidate path: '+f)
        elif p.is_file() and f not in paths and f!='tsconfig.tsbuildinfo':errors.append('Unclassified file: '+f)
    if (root/'.git').exists():
        result=subprocess.run(['git','ls-files','-z'],cwd=root,capture_output=True,text=True,check=True)
        for f in result.stdout.split('\0'):
            if f and f not in paths:errors.append('Tracked non-public artifact: '+f)
        commits=subprocess.run(['git','rev-list','--all'],cwd=root,capture_output=True,text=True,check=True).stdout.splitlines()
        if commits:
            result=subprocess.run(['git','log','--all','--format=%ae%n%ce'],cwd=root,capture_output=True,text=True,check=True)
            for email in result.stdout.splitlines():
                if email and not email.endswith('@users.noreply.github.com'):errors.append('Git identity requires privacy review');break
        for commit in commits:
            historical=subprocess.check_output(['git','ls-tree','-r','--name-only',commit],cwd=root,text=True).splitlines()
            for f in historical:
                if f not in paths:
                    baseline=manifest.get('historicalPublicBaseline',{});approved=baseline.get('files',{}).get(f)
                    data=subprocess.check_output(['git','show',commit+':'+f],cwd=root)
                    if not approved or hashlib.sha256(data).hexdigest()!=approved:errors.append('Historical non-public file: '+f)
                    continue
                if f in ['scripts/validate-public.py','.gitignore']:continue
                data=subprocess.check_output(['git','show',commit+':'+f],cwd=root)
                try:text=data.decode('utf-8')
                except UnicodeDecodeError:continue
                if re.search(r'/Users/|/home/|/private/|/var/folders/|file://|docs/engineering/|references/Code-Aquarium|docs/design/|docs/verification/',text):errors.append('Historical private path/reference: '+f)
    if len((root/'AGENTS.md').read_text().splitlines())>100:errors.append('AGENTS exceeds100 lines')
    if errors:raise ValueError('\n'.join(errors))
    return {'status':'PASS','whitelistedFiles':len(paths),'policy':'Unknown or changed files stop release; generated output cannot be tracked.'}
if __name__=='__main__':
    try:print(json.dumps(validate(),ensure_ascii=False))
    except (ValueError,OSError,KeyError) as e:print(str(e),file=sys.stderr);sys.exit(1)
