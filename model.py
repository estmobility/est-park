"""Offline EST Park paired market experiment. Run from project root. SUMO 1.27."""
from pathlib import Path
import os,sys,math,statistics as stats,subprocess,hashlib,random,json,collections,gzip,csv
from xml.etree import ElementTree as ET
import traci
from traci import constants as tc
base=Path(__file__).resolve().parent
osm=base/'osm.json'
mix=base/'vehicle-mix.json'
weights=json.loads(mix.read_text())['percentages']
g={w['id']:w['geometry'] for w in json.loads(osm.read_bytes())['elements'] if 'geometry' in w}
types=[('car','passenger',4.3,1.8,12),('bike','motorcycle',2,0.8,12),('auto','passenger',2.7,1.4,10),('bus','bus',10,2.5,9),('goods','delivery',5,2,10),('cycle','bicycle',1.8,.7,5)]
def put(p,obj):p.write_text(json.dumps(obj,separators=(',',':')))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def xml(p,root,lines):p.write_text('<'+root+'>\n'+'\n'.join(lines)+'\n</'+root+'>\n')
def shape(s):return [[float(z) for z in pt.split(',')] for pt in s.split()]
def mean(a):return round(stats.mean(a),3) if a else None
def network(d,s,bays,width):
    org=[79.0835,21.1435] if s else [79.060,21.142]
    if s:
        a=g[27110922];parts=[a[19:12:-1],a[13:2:-1],a[3::-1],g[1262068578]+g[505256808][4:15],g[779091486][6:13],g[28462055]]
    else:
        a=g[1009546551];parts=[a[3:5],a[4:7],a[6:9],g[27210626][9:4:-1],g[28463240][4::-1],g[27118500][14:9:-1]]
    pts={};edges=[]
    def edge(i,start,end,path,n=2,spd=10):
        p=[[round((z['lon']-org[0])*103900,2),round((z['lat']-org[1])*111200,2)] for z in path]
        # External feeders extend the screen boundary beyond the market.
        outer=({'A':[600,182],'D':[-600,38],'W':[-600,-243],'E':[600,-12],'S':[-90,-470]} if s else
               {'A':[18,-470],'D':[191,470],'R':[201,470],'T':[28,-470],'E':[-600,-194],'W':[-600,158],'N':[-14,470]})
        if start in outer:p.insert(0,outer[start])
        if end in outer:p.append(outer[end])
        for k,z in [(start,p[0]),(end,p[-1])]:
            assert pts.setdefault(k,z)==z,(i,k,z,pts[k])
        fmt=' '.join('%.2f,%.2f'%tuple(x) for x in p)
        edges.append(f'<edge id="{i}" from="{start}" to="{end}" shape="{fmt}" numLanes="{n}" priority="{n}" speed="{spd}" width="3.35"/>')
    for (i,k,l,n),path in zip([('in','A','B',2),('market','B','C',2),('out','C','D',2),('side','C','U',1),('back','U','F',1),('return','F','B',1)],parts):
        if i=='market':
            # Leave a separate turn pocket beyond any obstruction. Interpolate in mapped geometry.
            length=0
            for j in range(len(path)-1,0,-1):
                a,b=path[j],path[j-1]
                q=math.hypot((a['lon']-b['lon'])*103900,(a['lat']-b['lat'])*111200)
                if length+q>66:
                    mid={k:a[k]+(b[k]-a[k])*(66-length)/q for k in ('lat','lon')}
                    edge(i,'B','Z',path[:j]+[mid]);edge('turn','Z','C',[mid]+path[j:]);break
                length+=q
        else:edge(i,k,l,path,n,10 if n==2 else 6.5)
    if s:
        for i,k,l,p in [('revIn','D','C',2),('revMarket','C','B',1),('revOut','B','A',0)]:edge(i,k,l,parts[p][::-1])
    else:
        edge('reverse','R','T',g[1219513189][:11],2)
        edge('counter','F','U',parts[4][::-1],1,6.5)
        edge('counterOut','U','C',parts[3][::-1],1,6.5)
    if s:
        edge('westIn','W','U',g[779091486][:7],1,8)
        edge('eastOut','F','E',g[779091486][12:],1,8)
        edge('southOut','U','S',g[505256808][14:],1,8)
    else:
        edge('westIn','W','U',g[27210626][:6],1,7)
        edge('northIn','N','U',g[28463240][:3:-1],1,7)
        edge('northOut','U','N',g[28463240][4:],1,7)
        edge('westOut','U','W',g[27210626][5::-1],1,7)
        edge('eastOut','F','E',g[27118500][14:],1,7)
        edge('linkIn','E','F',g[27118500][:13:-1],1,7)
    xml(d/'nodes.xml','nodes',[f'<node id="{k}" x="{x}" y="{y}" type="{"traffic_light" if k=="B" else "priority"}"/>' for k,(x,y) in pts.items()])
    xml(d/'edges.xml','edges',edges)
    net=subprocess.run(['netconvert','--node-files','nodes.xml','--edge-files','edges.xml','--lefthand','--tls.cycle.time','68','--no-turnarounds','--offset.disable-normalization','true','-o','block.net.xml'],cwd=d,capture_output=True,text=True,check=True)
    (d/'net.log').write_text(net.stderr+net.stdout)
    # Same control for both arms. Main traffic has the longer green.
    nt=ET.parse(d/'block.net.xml')
    idx=int(next(c.get('linkIndex') for c in nt.iter('connection') if c.get('from')=='in' and c.get('tl')=='B'))
    phases=nt.find('tlLogic').findall('phase')
    for phase in phases:
        if 'G' in phase.get('state'):phase.set('duration','46' if phase.get('state')[idx]=='G' else '16')
    assert sum(float(p.get('duration')) for p in phases)==68
    nt.write(d/'block.net.xml')
    lanes={z.get('id'):z for e in ET.parse(d/'block.net.xml').findall('edge') if not e.get('function') for z in e.findall('lane')}
    lengths={k:float(z.get('length')) for k,z in lanes.items()}
    assert lengths['side_0']>150,lengths
    # Two off-road gates, and a removable inset on the perimeter (never on Modi 1–3).
    spaces={'cars':11 if s else 6,'bikes':40 if s else 34,'altCar':9 if s else 10,'altBike':32 if s else 28,'S1':4 if bays else 0,'S2':4 if bays else 0,'S3':4 if bays else 0,'B':10 if bays else 0}
    if not width:spaces.update(altCar=0,altBike=0)
    locations={'cars':('side',24,67),'bikes':('side',74,123),'S1':('side',136,164),'S2':('side',194,222) if s else ('back',78,106),'S3':('eastOut',34,62),'B':('eastOut',86,110),'altCar':('back',22,66),'altBike':('back',126,174)}
    lots=[]
    for name,cap in spaces.items():
        if cap==0:continue
        lane,a,b=locations[name]
        bike=name in ('bikes','altBike') or name=='B'
        assert b<lengths[lane+'_0']-8
        lots.append(f'<parkingArea id="{name}" lane="{lane}_0" startPos="{a}" endPos="{b}" roadsideCapacity="{cap}" length="{2.1 if bike else 5}" width="{1.1 if bike else 2.5}" angle="{0 if name in ("S1","S2","S3","B") else 90}"/>')
    xml(d/'parking.xml','additional',lots)
    xml(d/'ordinary.xml','additional',[l for l in lots if not ('id="S' in l or 'id="B"' in l)])
    return dict(origin=org,points=pts,lanes={k:shape(v.get('shape')) for k,v in lanes.items()},lengths=lengths,spaces=spaces,locations=locations)
def schedule(d,s,factor,seed):
    rng=random.Random(seed+int(s))
    people=[]
    # Approximate six-class study mix across through movements, additional visitors.
    for group,count in [('main',540 if s else 624),('opp',410 if s else 514),('local',64 if s else 48),('cross',0 if s else 55),('west',146 if s else 76),('north',45 if s else 58),('feed',60 if s else 56),('shopCar',52 if s else 60),('shopBike',134 if s else 126)]:
        n=round(count*factor)
        for i in range(n):
            kind=0 if group=='shopCar' else 1 if group=='shopBike' else rng.choices(range(6),weights)[0]
            t=round((i+rng.random())*1200/n,1)
            stay=rng.choice([180,240,300,420,540,720,960,1200,1560,2100])
            people.append(dict(t=t,kind=kind,group=group,stay=stay,follow=rng.random(),risk=rng.random(),search=rng.random(),reserve=rng.random()))
    people.sort(key=lambda x:x['t'])
    routes=[f'<vType id="{t}" vClass="{v}" length="{l}" width="{w}" maxSpeed="{speed}" sigma="0.3" minGap="1.5" speedFactor="1.0"/>' for t,v,l,w,speed in types]
    paths=dict(main='in market turn out',opp='revIn revMarket revOut' if s else 'reverse',local='revIn side southOut' if s else 'westIn back eastOut',west='westIn back eastOut' if s else 'westIn northOut',north='westIn southOut' if s else 'northIn back eastOut',feed='westIn back return market turn out' if s else 'linkIn return market turn out',park='in market turn side back eastOut',bypass='in market turn side back eastOut')
    if s:paths['direct']='westIn back eastOut'
    if not s:paths['cross']='linkIn counter northOut'
    for name,path in paths.items():
        assert len(path.split())==len(set(path.split()))
        routes.append(f'<route id="{name}" edges="{path}"/>')
    for i,x in enumerate(people):
        x['id']='v'+str(i)
        if x['group'].startswith('shop'):continue
        routes.append(f'<vehicle id="v{i}" type="{types[x["kind"]][0]}" depart="{x["t"]}" departLane="best" departSpeed="max" route="{x["group"]}"/>')
    put(d/'demand.json',people);xml(d/'trips.xml','routes',routes)
    return {x['id']:x for x in people}
def experiment(d,s,lab,demand,guided,seed,free,bays,withdraw,record):
    folder=d/('guided' if guided else 'ordinary');folder.mkdir()
    cmd=['sumo','-n',str(d/'block.net.xml'),'-r',str(d/'trips.xml'),'-a',str(d/('parking.xml' if guided else 'ordinary.xml')),'--seed',str(seed),'--route-steps','0','--step-length','0.5','--time-to-teleport','-1','--collision.action','warn','--no-step-log','--duration-log.statistics','--log',str(folder/'sumo.log'),'--tripinfo-output',str(folder/'travel.xml'),'--stop-output',str(folder/'stop.xml')]
    if record:cmd+=['--fcd-output',str(folder/'trace.xml.gz'),'--device.fcd.period','1','--fcd-output.attributes','id,x,y,speed,angle']
    from sumolib.miscutils import getFreeSocketPort
    port=getFreeSocketPort()
    server=subprocess.Popen(cmd+['--remote-port',str(port)],stdout=subprocess.DEVNULL)
    import time
    time.sleep(.5)
    traci.init(port,host='127.0.0.1',proc=server,numRetries=10)
    decision={};held={};denied=collections.Counter()
    limit=lab['spaces'].copy()
    if not guided:limit.update(S1=0,S2=0,S3=0,B=0)
    spots=[round(lab['lengths']['market_0']-13-i*8,1) for i in range(9)]
    pending=collections.deque((k,x) for k,x in demand.items() if x['group'].startswith('shop'))
    modeTrips={}
    depart,finish,arrival,crash,tp=tc.VAR_DEPARTED_VEHICLES_IDS,tc.VAR_STOP_ENDING_VEHICLES_IDS,tc.VAR_ARRIVED_VEHICLES_NUMBER,tc.VAR_COLLIDING_VEHICLES_NUMBER,tc.VAR_TELEPORT_STARTING_VEHICLES_NUMBER
    traci.simulation.subscribe([depart,finish,arrival,crash,tp])
    done=0;phantom=[];walk={};redirect=[];admissions=[]
    # The decision clock indexes planned market arrival. Home choices precede it by a common offset.
    try:
        for tick in range(1,10401):
            traci.simulationStep()
            res=traci.simulation.getSubscriptionResults()
            assert not res[crash] and not res[tp],(folder,tick,res)
            done+=res[arrival]
            now=tick*.5
            for k in res[finish]:held.pop(k,None)
            def available(key):
                n=sum(v==key for v in held.values())
                if key=='cars':n+=sum(a<=now<b for a,b in phantom)
                return n<limit[key] and (key!='S1' or not withdraw or now<600)
            # Walk-ins commit only at the physical access point, no space held on approach.
            for k in res[depart]:
                if k in walk:traci.vehicle.subscribe(k,[tc.VAR_ROAD_ID,tc.VAR_LANEPOSITION])
            for k,values in traci.vehicle.getAllSubscriptionResults().items():
                if k not in walk:continue
                lane=values[tc.VAR_ROAD_ID];pos=values[tc.VAR_LANEPOSITION]
                if lane not in ('side','back','eastOut'):continue
                gates=walk[k]
                if not gates:continue
                key=gates[0]
                target,begin,_=lab['locations'][key]
                if lane!=target or pos<begin-19:continue
                gates.pop(0)
                avail={key:available(key)}
                decision[k][-1].update(avail)
                if avail[key]:
                    held[k]=key
                    traci.vehicle.setParkingAreaStop(k,key,duration=demand[k]['stay'])
                    admissions.append([k,now,key,lane,round(pos,1)])
                    decision[k][:4]=[key,now,False,key]
                    gates.clear()
                if not gates:
                    traci.vehicle.unsubscribe(k)
                    del walk[k]
            if guided and now in (1,480,840) and available('cars'):phantom.append((now,now+120))
            while pending and pending[0][1]['t']<=now:
                k,x=pending.popleft()
                bike=x['kind']==1
                follow=guided and x['follow']<lab['uptake']
                lot='bikes' if bike else 'cars'
                alt='altBike' if bike else 'altCar'
                knows=follow or lab['aware']
                options=[lot]
                if knows or x['search']<.45:options.append(alt)
                zones=['B'] if bike else ['S1','S2','S3']
                if follow:options.extend(zones)
                freeSpot=next((j for j in spots if j not in held.values()),None)
                block=not follow and x['stay']<=720 and x['risk']<(.18 if bike else .35)
                reason={q:available(q) for q in [lot,alt]+(zones if guided else [])}
                if block and freeSpot is not None:
                    mode='kerb';held[k]=freeSpot
                elif not follow:
                    # The signed drive-up route encounters the lots then any eligible downstream trial row.
                    walk[k]=[lot]+([alt] if guided or knows or x['search']<.45 else [])+(['B' if bike else 'S3'] if guided else [])
                    reason={};mode='exit'
                else:
                    mode=next((q for q in options if reason[q]),'exit')
                    if mode=='exit':
                        if follow and x['reserve']<lab['switch']:
                            mode='metro'
                            modeTrips[k]=dict(origin='Khamla' if s else 'New Sneh Nagar',home=round(x['t']-(17 if s else 18)*60,1),minutes=26 if s else 43,rupees=60 if s else 20)
                        else:denied[lot]+=1
                    else:held[k]=mode
                decision[k]=[mode,now,follow,held.get(k),reason]
                if mode!='metro':
                    route='main' if mode=='kerb' or (mode=='exit' and follow) else 'park'
                    if s and follow and mode in ('altCar','altBike','S3','B') and lab['accessPlan']!='main':
                        if lab['accessPlan']=='west' or x['search']<.5:
                            route='direct';redirect.append(k)
                    traci.vehicle.add(k,route,typeID=types[x['kind']][0],depart='now',departLane='best',departSpeed='max')
                    if mode=='kerb':traci.vehicle.setStop(k,'market',pos=freeSpot,laneIndex=0,duration=x['stay'])
                    elif mode!='exit':traci.vehicle.setParkingAreaStop(k,mode,duration=x['stay'])
            if not pending and done+len(modeTrips)==len(demand):break
    finally:traci.close()
    assert done+len(modeTrips)==len(demand),(folder,done,len(demand))
    assert not walk,walk
    put(folder/'gate.json',dict(walkIns=admissions,redirected=redirect))
    denied=collections.Counter('bikes' if demand[k]['kind'] else 'cars' for k,a in decision.items() if a[0]=='exit')
    put(folder/'commute.json',modeTrips)
    put(folder/'decisions.json',decision);put(folder/'phantom.json',phantom)
    stops={z.get('id'):z.attrib for z in ET.parse(folder/'stop.xml').iter('stopinfo') if z.get('parkingArea') or z.get('lane')=='market_0'}
    trips={z.get('id'):z.attrib for z in ET.parse(folder/'travel.xml').iter('tripinfo')}
    assert set(stops)=={k for k,m in decision.items() if m[0] not in ('metro','exit')}
    assert set(trips)==set(demand)-set(modeTrips) and all(not z['vaporized'] for z in trips.values())
    for k,z in stops.items():
        assert float(z['ended'])-float(z['started'])>=demand[k]['stay']
    grouped=lambda grp:[float(z['arrival'])-demand[k]['t'] for k,z in trips.items() if grp(demand[k]['group'])]
    through=grouped(lambda a:not a.startswith('shop'))
    access={k:round(float(z['started'])-demand[k]['t'],2) for k,z in stops.items()}
    count=collections.Counter(a[0] for a in decision.values())
    def total(m):return round(sum(float(z['ended'])-float(z['started']) for k,z in stops.items() if decision[k][0]==m)/60,2)
    metric=dict(westCount=len(redirect),walkIns=len(admissions),through=mean(through),p95=round(sorted(through)[math.ceil(.95*len(through))-1],1),main=mean(grouped(lambda g:g=='main')),opp=mean(grouped(lambda g:g=='opp')),local=mean(grouped(lambda g:g in ('local','cross'))),access=mean(list(access.values())),cars=count['cars'],bikes=count['bikes'],temp=sum(count[z] for z in ['S1','S2','S3','B']),sideCars=sum(count[z] for z in ['S1','S2','S3']),sideBikes=count['B'],S1=count['S1'],S2=count['S2'],S3=count['S3'],kerb=count['kerb'],exit=count['exit'],refusedCars=denied['cars'],refusedBikes=denied['bikes'],altCar=count['altCar'],altBike=count['altBike'],metro=count['metro'],visitors=len(decision),alt=count['altCar']+count['altBike'],managed=len(stops)-count['kerb'],unresolved=count['exit']+count['kerb'],blocked=total('kerb'),maxEntry=max(float(z['departDelay']) for z in trips.values()),passed=len(through),complete=len(trips),end=now)
    put(folder/'metrics.json',metric)
    print(folder.name,done,metric['managed'],metric['temp'],metric['metro'],metric['exit'],flush=True)
    return metric
def main(directory,area,factor=1,seed=23423,bays=None,withdraw=False,record=True,extra=True,uptake=.76,switch=0,aware=False,access='west'):
    s=area=='Sitabuldi'
    if bays is None:bays=12
    d=base/directory/area;d.mkdir(parents=True,exist_ok=False)
    lab=network(d,s,bays,extra)
    x=schedule(d,s,factor,seed)
    free=lab['spaces']['cars']
    lab.update(accessPlan=access,location=area,n=len(x),counts=dict(collections.Counter(z['group'] for z in x.values())),freeCars=free,freeBikes=40 if s else 34,bays=bays,withdraw=withdraw,seed=seed,factor=factor,demandHash=sha(d/'demand.json'),switch=switch,uptake=uptake,aware=aware)
    put(d/'case.json',lab)
    for guided in (False,True):experiment(d,s,lab,x,guided,seed,free,bays,withdraw,record)
if __name__=='__main__':main(*sys.argv[1:3])
