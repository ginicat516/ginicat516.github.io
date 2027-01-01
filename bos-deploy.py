"""Safe release for jydeepcity. No delete, no access to the old city."""
import hashlib, json, logging, os, re, sys, tempfile
from pathlib import Path

BUCKET = 'jydeepcity'
MIME = {
    'assets/books.css': 'text/css;charset=utf-8',
    'assets/online.js': 'application/javascript;charset=utf-8',
    'assets/books.js': 'application/javascript;charset=utf-8',
    'assets/print-book.js': 'application/javascript;charset=utf-8',
    'assets/diary.html': 'text/html;charset=utf-8',
    'assets/apps.js': 'application/javascript;charset=utf-8',
    'assets/orbits.js': 'application/javascript;charset=utf-8',
    'assets/shell.js': 'application/javascript;charset=utf-8',
    'share/companion-dark-lit.jpg': 'image/jpeg',
    'share/companion-dark-lit.html': 'text/html;charset=utf-8',
    'share/companions.jpg': 'image/jpeg',
    'share/companions.html': 'text/html;charset=utf-8',
    'share/premiere-frame.webp': 'image/webp',
    'share/deepsea-suicide.jpg': 'image/jpeg',
    'share/deepsea-suicide.html': 'text/html;charset=utf-8',
    'index.html': 'text/html;charset=utf-8',
}
ORDER = list(MIME)
CREATE_ONLY = {'share/premiere-frame.webp','share/deepsea-suicide.jpg','share/deepsea-suicide.html'}
ABSENT = 'absent'
ROOT = Path(__file__).resolve().parent

class Halt(RuntimeError):
    pass

def digest(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def require(condition, message):
    if not condition:
        raise Halt(message)

def manifest(root):
    doc = json.loads((root/'bos-release.json').read_text(encoding='utf8'))
    require(set(doc) == {'version','files'}, 'Invalid release manifest')
    require(isinstance(doc['version'],str) and re.fullmatch(r'v[0-9]+(?:-[a-z0-9-]+)?',doc['version']), 'Invalid version')
    files = doc['files']
    require(isinstance(files,dict) and files and set(files) <= set(MIME),'Refusing an unauthorized filename')
    for key,item in files.items():
        require(isinstance(item,dict) and set(item) == {'before','after'},'Invalid manifest hashes')
        require(isinstance(item['after'],str) and re.fullmatch(r'[a-f0-9]{64}',item['after']),'Invalid SHA256')
        if key in CREATE_ONLY:
            require(item['before']==ABSENT,'New share assets are create-only')
        else:
            require(isinstance(item['before'],str) and re.fullmatch(r'[a-f0-9]{64}',item['before']),'Invalid SHA256')
        p = root/key
        require(p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(root.resolve()),'Invalid source path')
        require(0 < p.stat().st_size < 10*1024*1024 and digest(p)==item['after'],'Release file hash mismatch: '+key)
    return doc

def deploy(client, root, prefix):
    doc=manifest(root)
    entries=doc['files']
    keys=[k for k in ORDER if k in entries]
    print('Release:',doc['version'],flush=True)
    with tempfile.TemporaryDirectory() as directory:
        d=Path(directory)
        def read(key):
            dest=d/'read'
            try:
                client.get_object_to_file(BUCKET,key,str(dest))
            except Exception as e:
                # Only explicit absence of the two new public share objects is acceptable.
                if key in CREATE_ONLY and getattr(e,'status_code',None)==404 and getattr(e,'code',None) in ('NoSuchKey','NoSuchObject',b'NoSuchKey',b'NoSuchObject'):
                    return ABSENT
                raise
            return digest(dest)

        def verify(key, expected):
            require(read(key)==expected,'Verification failed: '+key)

        def copy(source,target):
            client.copy_object(source_bucket_name=BUCKET,source_key=source,target_bucket_name=BUCKET,target_key=target)

        old={k:read(k) for k in keys}
        if all(old[k]==entries[k]['after'] for k in keys):
            print('Already deployed: all live SHA256 match.',flush=True)
            return
        pending=[k for k in keys if old[k]!=entries[k]['after']]
        require(all(old[k]==entries[k]['before'] for k in pending),'Live file changed since preparation; stopped before writing')
        for k in pending:
            if old[k]==ABSENT:
                continue
            backup=f'{prefix}/rollback/{k}'
            copy(k,backup)
            verify(backup,old[k])
            print('Verified backup:',backup,flush=True)
        for k in pending:
            staged=f'{prefix}/staging/{k}'
            client.put_object_from_file(BUCKET,staged,str(root/k),content_type=MIME[k])
            verify(staged,entries[k]['after'])
            print('Verified staging:',staged,flush=True)
        require(all(read(k)==old[k] for k in keys),'Live files changed during staging; stopped')
        attempted=[]
        try:
            for k in pending:
                require(read(k)==old[k],'Concurrent update detected: '+k)
                attempted.append(k)
                copy(f'{prefix}/staging/{k}',k)
                verify(k,entries[k]['after'])
                print('Live verified:',k,entries[k]['after'],flush=True)
            for k in keys:
                verify(k,entries[k]['after'])
        except Exception as error:
            safe_code=getattr(error,'code',None)
            status=getattr(error,'status_code',None)
            if isinstance(safe_code,bytes): safe_code=safe_code.decode('ascii','replace')
            print('Release failure:',type(error).__name__,'status',status if isinstance(status,int) else 'unknown','code',safe_code if safe_code in ('AccessDenied','NoSuchKey','NoSuchObject','InvalidArgument','RequestTimeout','RequestExpired','InternalError','ServiceUnavailable','PreconditionFailed') else 'other',flush=True)
            print('Release failed; checking safe rollback',flush=True)
            failed=False
            for k in reversed(attempted):
                try:
                    current=read(k)
                    if current==entries[k]['after']:
                        if old[k]==ABSENT:
                            # No delete granted; leave harmless new, verified share files unlinked.
                            print('New share asset left intact:',k,flush=True)
                            continue
                        copy(f'{prefix}/rollback/{k}',k)
                        verify(k,old[k])
                    elif current!=old[k]:
                        failed=True
                        print('Concurrent change; left untouched:',k,flush=True)
                except Exception:
                    failed=True
                    print('Rollback requires manual check:',k,flush=True)
            raise Halt('Rollback requires manual check' if failed else 'Release failed; previous bytes restored') from None
        print('SUCCESS: all released files independently verified. No deletion.',flush=True)

def main():
    logging.disable(logging.CRITICAL)
    require(os.environ.get('GITHUB_REPOSITORY')=='ginicat516/ginicat516.github.io','Wrong repository')
    require(os.environ.get('GITHUB_REF')=='refs/heads/dot−bos−relay','Wrong branch')
    require(os.environ.get('GITHUB_EVENT_NAME')=='push','Wrong event')
    sha=os.environ.get('GITHUB_SHA','')
    run=os.environ.get('GITHUB_RUN_ID','')
    attempt=os.environ.get('GITHUB_RUN_ATTEMPT','')
    require(re.fullmatch(r'[a-f0-9]{40}',sha) and run.isdigit() and attempt.isdigit(),'Invalid run context')
    # Check all inputs before accessing the credential.
    manifest(ROOT)
    ak,sk=os.environ.get('BOS_AK',''),os.environ.get('BOS_SK','')
    require(ak and sk,'Missing BOS_AK or BOS_SK environment secrets')
    from baidubce.auth.bce_credentials import BceCredentials
    from baidubce.bce_client_configuration import BceClientConfiguration
    from baidubce.services.bos.bos_client import BosClient
    client=BosClient(BceClientConfiguration(credentials=BceCredentials(ak,sk),endpoint='https://bj.bcebos.com'))
    deploy(client,ROOT,f'dot-test/auto/{sha[:12]}-{run}-{attempt}')

if __name__=='__main__':
    try:
        main()
    except Halt as e:
        print(str(e),file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        # Never include exception details or signed URLs in public logs.
        print('BOS operation failed:',type(e).__name__,file=sys.stderr)
        sys.exit(1)
