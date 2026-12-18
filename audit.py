from model import base,sha,put,mix,osm
from suite import tests
from xml.etree import ElementTree as ET
import json,sys,struct,base64,collections,gzip,csv,math,statistics,subprocess
load=lambda p: json.loads(p.read_bytes())
root=base/'runs'
records=[];packed=[];qa=[]
def avg(x):return round(statistics.mean(x),3) if x else None
def analyse(d,arm,lab,draw):
    folder=d/arm
    demand={x['id']:x for x in load(d/'demand.json')}
    assert sha(d/'demand.json')==lab['demandHash']
    decision=load(folder/'decisions.json')
    stops={z.get('id'):z.attrib for z in ET.parse(folder/'stop.xml').iter('stopinfo') if z.get('parkingArea') or z.get('lane')=='market_0'}
    trips={z.get('id'):z.attrib for z in ET.parse(folder/'travel.xml').iter('tripinfo')}
    m=load(folder/'metrics.json')
    metro=load(folder/'commute.json')
    assert set(trips)==set(demand)-set(metro) and set(metro)=={k for k,z in decision.items() if z[0]=='metro'} and all(not z['vaporized'] for z in trips.values())
    assert len(decision)==lab['counts']['shopCar']+lab['counts']['shopBike']
    assert len(stops)+len(metro)+m['exit']==len(decision)
    assert m['kerb']+m['cars']+m['bikes']+m['temp']+m['alt']==len(stops)
    assert len(stops)-m['kerb']==m['managed'] and m['metro']==len(metro)
    zones=['S1','S2','S3','B']
    assert m['temp']==m['sideCars']+m['sideBikes'] and m['sideCars']==m['S1']+m['S2']+m['S3']
    if arm=='ordinary':
        assert m['temp']==m['metro']==0
        assert not any(z.get('id') in zones for z in ET.parse(d/'ordinary.xml').iter('parkingArea'))
    def outside(pt):return abs(pt[0])>550 or abs(pt[1])>415
    for trip in trips.values():
        assert outside(lab['lanes'][trip['departLane']][0]) and outside(lab['lanes'][trip['arrivalLane']][-1]),trip
    for k,(dest,t,guided,_,available) in decision.items():
        if dest=='metro':assert guided and not any(available.values())
        if dest in ('altCar','altBike','temp'):
            assert not available['bikes' if demand[k]['kind'] else 'cars'] and available[dest]
        if dest in zones:assert arm=='guided' and demand[k]['kind']==int(dest=='B') and available[dest] and not available['bikes' if dest=='B' else 'cars']
        if guided and dest in zones:assert not available['altBike' if demand[k]['kind'] else 'altCar']
        if guided and dest=='exit':assert not any(available.values())
    gate=load(folder/'gate.json')
    assert {e[0] for e in gate['walkIns']}=={k for k,(p,t,app,_,_) in decision.items() if not app and p not in ('exit','kerb')}
    for key,t,mode,lane,pos in gate['walkIns']:
        edge,start,end=lab['locations'][mode]
        assert edge==lane and 0<start-pos<=19.1 and float(stops[key]['started'])>=t
    log=(folder/'sumo.log').read_text()
    events=[];park={}
    for k,z in stops.items():
        st,en=float(z['started']),float(z['ended'])
        place=z.get('parkingArea','kerb')
        assert place==decision[k][0]
        assert en-st>=demand[k]['stay']
        events.extend([(st,1,place),(en,-1,place)])
        park[k]=(st,en,place)
    active=collections.Counter();peak=collections.Counter()
    for t,n,p in sorted(events):
        active[p]+=n;peak[p]=max(peak[p],active[p])
    assert all(peak[k]<=cap for k,cap in lab['spaces'].items())
    assert peak['cars']<=lab['freeCars'] and peak['bikes']<=lab['freeBikes'] and sum(peak[k] for k in zones[:3])<=lab['bays']
    assert not any(m[0]=='S1' and m[1]>=600 for m in decision.values() if lab['withdraw'])
    assert not any('collision with' in s.lower() or 'teleporting vehicle' in s.lower() for s in log.splitlines())
    through=[k for k in trips if k not in decision]
    times=[float(trips[k]['arrival'])-demand[k]['t'] for k in through]
    assert avg(times)==m['through'] and m['passed']==len(through)
    m['carAccess']=avg([st-demand[k]['t'] for k,(st,en,p) in park.items() if p!='kerb' and demand[k]['kind']==0])
    m['lotAccess']=avg([st-demand[k]['t'] for k,(st,en,p) in park.items() if p!='kerb'])
    m['kerbCars']=sum(p=='kerb' and not demand[k]['kind'] for k,(st,en,p) in park.items())
    m['noShows']=len(load(folder/'phantom.json'))
    m['maxOnRoad']=peak['kerb']
    m['parked']=len(park)
    m['km']=round(sum(float(t['routeLength']) for t in trips.values())/1000,2)
    m['inLots']=m['cars']+m['bikes']+m['alt']
    m['managedCars']=sum(p!='kerb' and demand[k]['kind']==0 for k,(st,en,p) in park.items())
    m['managedBikes']=m['managed']-m['managedCars']
    m['redirect']=sum(v[0] in ('altCar','altBike') and v[2] for v in decision.values())
    m['guidedBay']=sum(v[0] in zones and v[2] for v in decision.values())
    detail=dict(experiment=d.parent.name,site=d.name,mode=arm,**{k:lab[k] for k in ['seed','factor','freeCars','freeBikes','bays','withdraw','demandHash']},**m)
    detail['bays']=lab['bays'] if arm=='guided' else 0
    detail.update(bikeSpaces=lab['spaces']['B'] if arm=='guided' else 0,missed=sum(q[0]=='exit' and any(q[-1].values()) for q in decision.values()),appUnserved=sum(q[0]=='exit' and q[2] for q in decision.values()),metroCars=sum(demand[k]['kind']==0 for k in metro))
    m.update({k:detail[k] for k in ['missed','appUnserved','metroCars']})
    records.append(detail)
    result=dict(metrics=m)
    if draw:
        result['event']={k[1:]:[v[0],v[1],float(trips[k]['depart']) if k in trips else None,park[k][0] if k in park else float(trips[k]['arrival']) if k in trips else None,v[2],demand[k]['kind']] for k,v in decision.items()}
    note=dict(boundaryCheck=len(trips),path=str(folder.relative_to(base)),peaks=dict(peak),warnings=[s for s in log.splitlines() if 'warning' in s.lower()])
    qa.append(note)
    if not draw:return result
    stream=bytearray()
    passed=sorted(float(trips[k]['arrival']) for k in through)
    outs=sorted(float(trips[k]['arrival']) for k,v in decision.items() if v[0]=='exit')
    frames=[];motion=[]
    seen=set()
    with gzip.open(folder/'trace.xml.gz') as f:
        for _,el in ET.iterparse(f):
            if el.tag!='timestep':continue
            t=int(float(el.get('time')))
            if t>1170:break
            if t<300:
                seen.update(z.get('id') for z in el);el.clear();continue
            counts=collections.Counter(p for st,en,p in park.values() if st<=t<en)
            rows=[];moving=0;onstreet=0
            for z in el:
                k=z.get('id');state=int(float(z.get('speed'))<.1)
                if k not in seen:
                    assert abs(float(z.get('x')))>550 or abs(float(z.get('y')))>415,(k,t,z.attrib)
                    seen.add(k)
                if k in park and park[k][0]<=t<park[k][1]:
                    if park[k][2]!='kerb':continue
                    state=2;onstreet+=1
                if not state:moving+=1
                flags=round(float(z.get('angle')))+(demand[k]['kind']<<9)+(state<<12)
                rows.append((int(k[1:]),round(float(z.get('x'))*10),round(float(z.get('y'))*10),flags))
            motion.append(moving)
            stream.extend(struct.pack('<H',len(rows)))
            for row in rows:stream.extend(struct.pack('<HhhH',*row))
            frames.append([counts['cars'],counts['bikes'],sum(counts[q] for q in zones[:3]),onstreet,sum(x<=t for x in passed),sum(x<=t for x in outs),counts['altCar'],counts['altBike'],sum(v[0]=='metro' and v[1]<=t for v in decision.values())]+[counts[q] for q in zones])
            el.clear()
    assert len(frames)==871 and min(motion)>0
    note.update(motionMin=min(motion),frames=len(frames))
    result.update(series=frames,tracks=base64.b64encode(stream).decode())
    return result
for a,k,opt in tests:
    if 'quick' in sys.argv and not opt.get('record',True):continue
    d=root/k/a;lab=load(d/'case.json')
    if k not in ('light','busy','seed541','seed817'):assert sha(d/'demand.json')==sha(root/'reference'/a/'demand.json')
    draw=opt.get('record',True)
    print(a,k,flush=True)
    lab['runs']=[analyse(d,arm,lab,draw) for arm in ['ordinary','guided']]
    if draw:packed.append(lab)
put(base/'replays.json',packed)
put(base/'rows.json',records)
put(base/'checks.json',qa)
for name,rows in [('Four scenarios',records[:4]),('Sensitivity',records)]:
    with open(base/(name+'.csv'),'w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(records[0].keys()));w.writeheader();w.writerows(rows)
print('validated',len(records),'warnings',sum(len(a['warnings']) for a in qa))
