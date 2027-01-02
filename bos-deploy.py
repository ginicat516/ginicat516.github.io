"""Safe release for jydeepcity. No delete, no access to the old city."""
import hashlib, json, logging, os, re, sys, tempfile
from pathlib import Path

BUCKET = 'jydeepcity'
MIME = {
    'pinkyshell/assets/blueframe-history.json': 'application/json;charset=utf-8',
    'pinkyshell/assets/studio-winter.m4a': 'audio/mp4',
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
    'pinkyshell/assets/port-v106.css': 'text/css;charset=utf-8',
    'pinkyshell/assets/aigc_1795256407605_Usecasestylizedc-CRYA-BE-.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795350664016_Usecaseillustrati-BAtBm4ma.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795350664480_Usecaseillustrati-DW3gtBr5.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795350665988_Usecaseillustrati-DBweQL1H.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795350668119_Usecaseillustrati-D6n2oH_l.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795350669179_Usecaseillustrati-DILPimsS.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795393848504_Usecaseillustrati-CggZLUkG.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795393849048_Usecaseillustrati-C3-FwRR9.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795393849619_Usecaseillustrati-DPf5GsH9.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795393850181_Usecaseillustrati-mjhM0i2U.jpg': 'image/jpeg',
    'pinkyshell/assets/aigc_1795394478094_Usecaseillustrati-Ba8N5jZH.jpg': 'image/jpeg',
    'pinkyshell/assets/app-v106.js': 'application/javascript;charset=utf-8',
    'pinkyshell/assets/bubble-wrap.wav': 'audio/wav',
    'pinkyshell/assets/icon-about.png': 'image/png',
    'pinkyshell/assets/icon-album.png': 'image/png',
    'pinkyshell/assets/icon-capsule.png': 'image/png',
    'pinkyshell/assets/icon-collection.png': 'image/png',
    'pinkyshell/assets/icon-dating.png': 'image/png',
    'pinkyshell/assets/icon-food.png': 'image/png',
    'pinkyshell/assets/icon-forum.png': 'image/png',
    'pinkyshell/assets/icon-main.png': 'image/png',
    'pinkyshell/assets/icon-music.png': 'image/png',
    'pinkyshell/assets/icon-news.png': 'image/png',
    'pinkyshell/assets/icon-pgd.png': 'image/png',
    'pinkyshell/assets/icon-shell.png': 'image/png',
    'pinkyshell/assets/icon-shop.png': 'image/png',
    'pinkyshell/assets/icon-travel.png': 'image/png',
    'pinkyshell/assets/kun-ebb_tide.jpg': 'image/jpeg',
    'pinkyshell/assets/kun-high_tide.jpg': 'image/jpeg',
    'pinkyshell/assets/kun-morning_tide.jpg': 'image/jpeg',
    'pinkyshell/assets/kun-slack_tide.jpg': 'image/jpeg',
    'pinkyshell/assets/kun-still_sea.jpg': 'image/jpeg',
    'pinkyshell/assets/kun-unknown.jpg': 'image/jpeg',
    'pinkyshell/assets/material-icons.woff2': 'font/woff2',
    'pinkyshell/assets/mouse-click.wav': 'audio/wav',
    'pinkyshell/assets/pinky-island-bgm.mp3': 'audio/mpeg',
    'pinkyshell/assets/resource_09db5765-DUUNTWtT.jpg': 'image/jpeg',
    'pinkyshell/assets/resource_3288dfcb-DWaAz1Cm.jpg': 'image/jpeg',
    'pinkyshell/assets/resource_4e2c78a9-DLxoETIu.jpg': 'image/jpeg',
    'pinkyshell/assets/resource_82a677bc-BtquikAm.jpg': 'image/jpeg',
    'pinkyshell/assets/style.css': 'text/css;charset=utf-8',
    'pinkyshell/assets/water-drop-single.wav': 'audio/wav',
    'pinkyshell/assets/wechat-mini-program-code.jpg': 'image/jpeg',
    'pinkyshell/export-v106.js': 'application/javascript;charset=utf-8',
    'pinkyshell/index.html': 'text/html;charset=utf-8',
    'pinkyshell/kun-live.js': 'application/javascript;charset=utf-8',
    'pinkyshell/kun-persona.js': 'application/javascript;charset=utf-8',
    'pinkyshell/phone-chassis.js': 'application/javascript;charset=utf-8',
    'pinkyshell/remix.js': 'application/javascript;charset=utf-8',
    'pinkyshell/runtime-v106.js': 'application/javascript;charset=utf-8',
    'pinkyshell/share-cover.jpg': 'image/jpeg',
    'pinkyshell/public-theater/index.json': 'application/json;charset=utf-8',
    'pinkyshell/shared-api.js': 'application/javascript;charset=utf-8',
    'index.html': 'text/html;charset=utf-8',
}
ORDER = [k for k in MIME if k not in ('pinkyshell/assets/app-v106.js','pinkyshell/runtime-v106.js','pinkyshell/index.html','pinkyshell/phone-chassis.js','index.html')] + ['pinkyshell/assets/app-v106.js','pinkyshell/runtime-v106.js','pinkyshell/phone-chassis.js','pinkyshell/index.html','index.html']
CREATE_ONLY = {'share/premiere-frame.webp','share/deepsea-suicide.jpg','share/deepsea-suicide.html','pinkyshell/assets/port-v106.css'}
CREATE_ONLY |= {'pinkyshell/assets/aigc_1795256407605_Usecasestylizedc-CRYA-BE-.jpg', 'pinkyshell/assets/aigc_1795350664016_Usecaseillustrati-BAtBm4ma.jpg', 'pinkyshell/assets/aigc_1795350664480_Usecaseillustrati-DW3gtBr5.jpg', 'pinkyshell/assets/aigc_1795350665988_Usecaseillustrati-DBweQL1H.jpg', 'pinkyshell/assets/aigc_1795350668119_Usecaseillustrati-D6n2oH_l.jpg', 'pinkyshell/assets/aigc_1795350669179_Usecaseillustrati-DILPimsS.jpg', 'pinkyshell/assets/aigc_1795393848504_Usecaseillustrati-CggZLUkG.jpg', 'pinkyshell/assets/aigc_1795393849048_Usecaseillustrati-C3-FwRR9.jpg', 'pinkyshell/assets/aigc_1795393849619_Usecaseillustrati-DPf5GsH9.jpg', 'pinkyshell/assets/aigc_1795393850181_Usecaseillustrati-mjhM0i2U.jpg', 'pinkyshell/assets/aigc_1795394478094_Usecaseillustrati-Ba8N5jZH.jpg', 'pinkyshell/assets/app-v106.js', 'pinkyshell/assets/bubble-wrap.wav', 'pinkyshell/assets/icon-about.png', 'pinkyshell/assets/icon-album.png', 'pinkyshell/assets/icon-capsule.png', 'pinkyshell/assets/icon-collection.png', 'pinkyshell/assets/icon-dating.png', 'pinkyshell/assets/icon-food.png', 'pinkyshell/assets/icon-forum.png', 'pinkyshell/assets/icon-main.png', 'pinkyshell/assets/icon-music.png', 'pinkyshell/assets/icon-news.png', 'pinkyshell/assets/icon-pgd.png', 'pinkyshell/assets/icon-shell.png', 'pinkyshell/assets/icon-shop.png', 'pinkyshell/assets/icon-travel.png', 'pinkyshell/assets/kun-ebb_tide.jpg', 'pinkyshell/assets/kun-high_tide.jpg', 'pinkyshell/assets/kun-morning_tide.jpg', 'pinkyshell/assets/kun-slack_tide.jpg', 'pinkyshell/assets/kun-still_sea.jpg', 'pinkyshell/assets/kun-unknown.jpg', 'pinkyshell/assets/material-icons.woff2', 'pinkyshell/assets/mouse-click.wav', 'pinkyshell/assets/pinky-island-bgm.mp3', 'pinkyshell/assets/resource_09db5765-DUUNTWtT.jpg', 'pinkyshell/assets/resource_3288dfcb-DWaAz1Cm.jpg', 'pinkyshell/assets/resource_4e2c78a9-DLxoETIu.jpg', 'pinkyshell/assets/resource_82a677bc-BtquikAm.jpg', 'pinkyshell/assets/style.css', 'pinkyshell/assets/water-drop-single.wav', 'pinkyshell/assets/wechat-mini-program-code.jpg', 'pinkyshell/export-v106.js', 'pinkyshell/index.html', 'pinkyshell/kun-live.js', 'pinkyshell/kun-persona.js', 'pinkyshell/phone-chassis.js', 'pinkyshell/remix.js', 'pinkyshell/runtime-v106.js', 'pinkyshell/share-cover.jpg', 'pinkyshell/shared-api.js'}
# These four previously published files now require exact old SHA256, not creation.
CREATE_ONLY -= {'pinkyshell/assets/app-v106.js', 'pinkyshell/runtime-v106.js', 'pinkyshell/index.html', 'pinkyshell/phone-chassis.js'}
CREATE_ONLY -= {'pinkyshell/shared-api.js','pinkyshell/kun-live.js'}
# Existing Kun persona: user-approved update, require exact baseline SHA and back up.
CREATE_ONLY -= {'pinkyshell/kun-persona.js'}
CREATE_ONLY |= {'pinkyshell/public-theater/index.json'}
CREATE_ONLY |= {'pinkyshell/assets/studio-winter.m4a'}
CREATE_ONLY |= {'pinkyshell/assets/blueframe-history.json'}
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


