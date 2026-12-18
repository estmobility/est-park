from model import main,base,sha,put,osm,mix
import sys,json,traceback
areas=['Dharampeth','Sitabuldi']
tests=[(a,'reference',{}) for a in areas]
tests+=[('Sitabuldi',k,dict(access=k,record=False)) for k in ['main','split']]
tests+=[('Dharampeth','withdraw',dict(withdraw=True))]
for k,f in [('light',dict(factor=.78)),('busy',dict(factor=1.15)),('noBays',dict(bays=0)),('noAlt',dict(extra=False)),('seed541',dict(seed=541)),('seed817',dict(seed=817))]:
    tests += [(a,k,dict(record=False,**f)) for a in areas]
if __name__=='__main__':
    import concurrent.futures as cf,subprocess
    def run(t):
        a,k,opts=t
        path=base/'runs'/k/a
        if path.exists():return
        path.parent.mkdir(parents=True,exist_ok=True)
        p=subprocess.run([sys.executable,'-c',f"import sys;sys.path.insert(0,{str(base)!r});from model import main;main('runs/{k}','{a}',**{opts})"],capture_output=True,text=True)
        (path.parent/(a+'.log')).write_text(p.stdout+p.stderr)
        print(k,a,p.returncode,p.stderr[-400:] if p.returncode else '',flush=True)
    with cf.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(run,tests[:3] if "sample" in sys.argv else tests))
