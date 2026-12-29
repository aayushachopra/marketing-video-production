#!/usr/bin/env python3
"""Marketing film studio. Run from this folder; <film> is a folder under projects/.
  setup                       install the engine, fonts and Python packages
  new <film> [--from demo|characters|words|styles] [--style s] [--size 1080x1920]    start a film
  variant <film> <new> <size> [--style s]    same film, same voices, another shape or look
  voices <film> [ids] [--takes 3]    record lines locally with Qwen3-TTS, score every take, keep the best
  design <film> <who>         invent a new voice from voices.<who>.design and .sample, four versions, measured
  split <film> <who> <audio>  cut one long recording (ElevenLabs, or a person) into that voice's lines
  draft <film>                guess the timing from the script, so sets can be drawn before the voices exist
  timeline <film>             lay the lines out in time, find every word, write timeline.json
  score <film>                run the film's score.py: music, effects, mix, loudness, buried-line check
  stills <film> t1 t2 ...     draw those seconds into tmp/stills.jpg
  grid <film> [step]          one frame every step seconds into tmp/grid_*.jpg
  render <film> [--from s --to s]    draw the film (or only that part) in parallel chunks
  poster <film> <t>           one full-size frame as a PNG, for a thumbnail or cover
  finish <film>               join, add sound, check the file, write a contact sheet, copy to outputs"""
import sys,os,json,re,subprocess,base64,glob,shutil,time,difflib,io
B=os.path.dirname(os.path.abspath(__file__)); SR=48000; FPS=30
def die(m): sys.exit('STOP: '+m)
def P(f): return os.path.join(B,'projects',f)
def cfg(f):
    p=P(f)+'/project.json'
    if not os.path.exists(p): die(f'no film called {f}. Run: studio.py new {f}')
    global _l
    c=json.load(open(p)); os.makedirs(P(f)+'/tmp',exist_ok=True); g=c.get('language','English')
    if g not in LANG: die('language must be one of '+', '.join(LANG)+'. For another language, record it elsewhere and use split only if the recogniser knows it')
    _l=LANG[g]; return c
def opt(a,k,d=None): return a[a.index(k)+1] if k in a else d
CPU=os.cpu_count() or 2
# ---------------------------------------------------------------- setup
def pkgs(fonts): return ['@fontsource/'+v[0].lower().replace(' ','-')+'@6' for v in fonts.values()]
def setup(a):
    miss=[t for t in('node','npm','ffmpeg','ffprobe') if not shutil.which(t)]
    if miss: die('install these first: '+', '.join(miss))
    fonts={}
    for p in glob.glob(B+'/projects/*/project.json')+glob.glob(B+'/starters/*/project.json'): fonts.update({p+k:v for k,v in json.load(open(p)).get('fonts',{}).items()})
    if not os.path.exists(B+'/package.json'): open(B+'/package.json','w').write('{"name":"film-studio","private":true}')
    subprocess.run(['npm','i','--silent','three@0.170.0','esbuild@0.28.2',*sorted(set(pkgs(fonts)))],cwd=B,check=True)
    subprocess.run([sys.executable,'-m','pip','install','-q','--break-system-packages','qwen-tts==0.1.1','faster-whisper==1.2.1','soundfile','librosa','scipy','opencv-python-headless','playwright'],check=True)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        try: p.chromium.launch().close()
        except Exception: subprocess.run([sys.executable,'-m','playwright','install','chromium'],check=True)
    print('ready')
def new(a):
    f=a[0]; k=opt(a,'--from','demo'); src=B+'/starters/'+k
    if not os.path.isdir(src): die('no starter called '+k+'. There is: '+', '.join(sorted(os.listdir(B+'/starters'))))
    if os.path.exists(P(f)): die(f'{f} exists already')
    shutil.copytree(src,P(f)); os.makedirs(P(f)+'/assets',exist_ok=True); reshape(f,opt(a,'--size'),opt(a,'--style')); print('made',P(f),'- edit project.json first, then film.js and score.py')
STYLES='toy clay toon lowpoly night flat paper ink sketch blueprint neon'.split()
def reshape(f,size,style):
    p=P(f)+'/project.json'; s=open(p).read()
    if size:
        m=re.fullmatch(r'(\d+)x(\d+)',size)
        if not m or int(m[1])%2 or int(m[2])%2: die('size looks like 1080x1920, even numbers only')
        s=re.sub(r'"size":\s*\[.*?\]',f'"size": [{m[1]}, {m[2]}]',s)
    if style:
        if style not in STYLES: die('styles: '+', '.join(STYLES))
        s=re.sub(r'"style":\s*".*?"',f'"style": "{style}"',s)
    json.loads(s); open(p,'w').write(s); st=json.loads(s).get('style'); js=open(P(f)+'/film.js').read(); d3='stage(' in js; d2='two.js' in js
    if st in STYLES[:5] and not d3: print(f'NOTE: this film is drawn in 2D, so "{st}" will come out flat. 2D styles:',*STYLES[5:])
    if st in STYLES[5:] and not d2: print(f'NOTE: this film is built in 3D, so "{st}" will come out as toy. 3D styles:',*STYLES[:5])
def variant(a):
    f,g,size=a[:3]; cfg(f)
    if os.path.exists(P(g)): die(f'{g} exists already')
    shutil.copytree(P(f),P(g),ignore=shutil.ignore_patterns('out','bundle.js','*.jpg')); reshape(g,size,opt(a,'--style')); c=json.load(open(P(g)+'/project.json')); s=open(P(g)+'/project.json').read(); open(P(g)+'/project.json','w').write(s.replace(json.dumps(c['title'],ensure_ascii=False),json.dumps(c['title']+' '+size,ensure_ascii=False),1)); print('made',P(g),'- same voices, timing and mix. Look at grid before rendering: other shapes usually need the camera moved')
# ---------------------------------------------------------------- voices
LANG={'English':'en','Spanish':'es','French':'fr','German':'de','Italian':'it','Portuguese':'pt','Russian':'ru'}
def spoken(c): return [l for l in c['lines'] if l.get('who') and l.get('say')]     # the other lines are silent: {"id","show","secs"}
def model(kind):
    import torch; from huggingface_hub import snapshot_download as sd; from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(CPU); r='Qwen/Qwen3-TTS-12Hz-1.7B-'+kind
    try: d=sd(r,local_files_only=True)      # a repo name makes the library phone home on every load, so always hand it a folder
    except Exception: d=sd(r,max_workers=4)
    gpu=torch.cuda.is_available(); return torch,Qwen3TTSModel.from_pretrained(d,device_map='cuda:0' if gpu else 'cpu',dtype=torch.bfloat16,attn_implementation='sdpa')
def pitch(y,sr=16000):
    import librosa,numpy as np
    f,_,_=librosa.pyin(y,fmin=60,fmax=400,sr=sr,hop_length=512); q=f[~np.isnan(f)]
    return (float(np.median(q)),float(12*np.log2(np.percentile(q,90)/np.percentile(q,10)))) if len(q)>5 else (0.,0.)
_w=None; _l='en'
def hear(y,prompt=None):
    global _w
    if _w is None: from faster_whisper import WhisperModel; _w=WhisperModel('small.en' if _l=='en' else 'small',device='cpu',compute_type='int8',cpu_threads=CPU)
    s,_=_w.transcribe(y.astype('float32'),language=_l,word_timestamps=True,condition_on_previous_text=False,initial_prompt=prompt); return list(s)
ONE='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TEN='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    n=int(n)
    if n<20: return ONE[n]
    if n<100: return TEN[n//10]+(ONE[n%10] if n%10 else '')
    if n<1000: return ONE[n//100]+'hundred'+(say(n%100) if n%100 else '')
    if n<1000000: return say(n//1000)+'thousand'+(say(n%1000) if n%1000 else '')
    return str(n)
def norm(s):  # "70%" and "seventy percent" must compare equal
    s=s.lower().replace('%','percent').replace('&','and'); s=re.sub(r'(\d),(?=\d{3})',r'\1',s); s=re.sub(r'\d+',lambda m:say(m[0]) if _l=='en' else m[0],s); return re.sub(r'[\W_]','',s)
def voice(c,who):
    v=dict(c['voices'][who]); H=json.load(open(B+'/voices/voices.json'))
    if 'house' in v: h=H[v['house']]; v['ref']=B+'/voices/'+h['file']; v['ref_text']=h['text']
    elif 'ref' in v: v['ref']=v['ref'] if os.path.isabs(v['ref']) else os.path.join(c['dir'],v['ref'])
    return v
def voices(a):
    import soundfile as sf,librosa
    f=a[0]; c=cfg(f); c['dir']=P(f); nt=int(opt(a,'--takes',3)); ids=a[1].split(',') if len(a)>1 and not a[1].startswith('--') else None; os.makedirs(P(f)+'/takes',exist_ok=True); torch,m=model('Base'); pr={}
    L=[l for l in spoken(c) if not ids or l['id'] in ids]
    if not L: print('no spoken lines, nothing to record'); return
    for s in range(1,nt+1):          # whole script once, then again: a stop halfway still leaves one full set
        for l in L:
            o=f"{P(f)}/takes/{l['id']}_{s}.wav"
            if os.path.exists(o) and not ids: continue
            w=l['who']; v=voice(c,w)
            if 'ref' not in v: die(f'voice {w} has no recording to copy. Use "house", or run: studio.py design {f} {w}')
            if w not in pr: pr[w]=m.create_voice_clone_prompt(ref_audio=v['ref'],ref_text=v['ref_text'])
            t=time.time(); torch.manual_seed(s*100+len(l['say'])+int(time.time()) % 1000*bool(ids)); y,sr=m.generate_voice_clone(text=l['say'],language=c.get('language','English'),voice_clone_prompt=pr[w],max_new_tokens=60+len(l['say'])*2)   # the cap stops a runaway take
            sf.write(o,y[0],sr); print(l['id'],s,round(len(y[0])/sr,1),'s made in',round(time.time()-t),flush=True)
    rate([f])
def rate(a):
    import librosa,numpy as np
    f=a[0]; c=cfg(f); c['dir']=P(f); pick={}; base={}
    for l in spoken(c):
        w=l['who']; v=voice(c,w)
        if w not in base: base[w]=pitch(librosa.load(v['ref'],sr=16000,duration=12)[0])[0] if 'ref' in v else 0
        for p in sorted(glob.glob(f"{P(f)}/takes/{l['id']}_*.wav")):
            y=librosa.load(p,sr=16000)[0]; g=hear(y); tx=' '.join(s.text.strip() for s in g); r=difflib.SequenceMatcher(None,norm(l['say']),norm(tx),autojunk=False).ratio(); cf=float(np.mean([s.avg_logprob for s in g])) if g else -3; md,sp=pitch(y)
            sc=r*10+cf*1.5+min(sp,14)*.09-(abs(np.log2(md/base[w]))*3 if md and base[w] else 0); k=int(p[:-4].rsplit('_',1)[1]); pick.setdefault(l['id'],[]).append((sc,k,r)); print(f"{l['id']} take {k}: match {r:.3f}, {len(y)/16000:.1f} s, pitch {md:.0f} Hz, liveliness {sp:.1f}, score {sc:.2f}",'' if r>.98 else 'HEARD: '+tx,flush=True)
    best={k:max(v) for k,v in pick.items()}; json.dump({k:v[1] for k,v in best.items()},open(P(f)+'/pick.json','w')); bad=[k for k,v in best.items() if v[2]<.95]; miss=[l['id'] for l in spoken(c) if l['id'] not in best]
    print('kept',{k:v[1] for k,v in best.items()}); print('NO TAKES YET:',miss) if miss else None; print('RECORD AGAIN OR REWORD:',bad) if bad else None
def design(a):
    import soundfile as sf,librosa
    f,who=a[:2]; c=cfg(f); v=c['voices'][who]
    if 'design' not in v or 'sample' not in v: die(f'voices.{who} needs "design" (who they are) and "sample" (two or three short sentences)')
    torch,m=model('VoiceDesign'); os.makedirs(P(f)+'/voices',exist_ok=True)
    for i in range(1,5):
        torch.manual_seed(10+i); y,sr=m.generate_voice_design(text=v['sample'],instruct=v['design'],language=c.get('language','English'),max_new_tokens=300); o=f'voices/{who}_{i}.wav'; sf.write(P(f)+'/'+o,y[0],sr); z=librosa.load(P(f)+'/'+o,sr=16000)[0]; md,sp=pitch(z); r=difflib.SequenceMatcher(None,norm(v['sample']),norm(' '.join(s.text for s in hear(z))),autojunk=False).ratio(); print(o,f'{len(z)/16000:.1f} s, pitch {md:.0f} Hz, liveliness {sp:.1f}, match {r:.2f}',flush=True)
    print(f'Men sit near 90 to 140 Hz, women near 170 to 240. Pick a lively one with match 1.00, then set voices.{who}.ref to its path and .ref_text to the sample.')
def align(y,txt):
    """Seconds for every word of txt, matched letter by letter to what was heard."""
    import numpy as np,librosa
    W=[(w.word.strip(),w.start,w.end) for s in hear(librosa.resample(y,orig_sr=SR,target_sr=16000),txt[:600]) for w in s.words]; q=txt.split(); a=''.join(norm(w) for w in q); ch=[];tm=[]
    for w,s,e in W:
        z=norm(w)
        for i,h in enumerate(z): ch.append(h); tm.append((s+(e-s)*i/len(z),s+(e-s)*(i+1)/len(z)))
    M=np.full(len(a),-1)
    for b in difflib.SequenceMatcher(None,a,''.join(ch),autojunk=False).get_matching_blocks():
        for i in range(b.size): M[b.a+i]=b.b+i
    g=np.where(M>=0)[0]
    if len(g)<max(2,len(a)*.5): die(f'could not match the recording to "{txt[:60]}". Heard: {" ".join(w[0] for w in W)}')
    X=np.arange(len(a)); s0=np.interp(X,g,[tm[M[i]][0] for i in g]); e0=np.interp(X,g,[tm[M[i]][1] for i in g]); o=[];p=0
    for w in q:
        n=len(norm(w))
        if n: o.append([w,float(s0[p]),float(e0[p+n-1])])
        else: o.append([w,o[-1][2] if o else 0.,o[-1][2] if o else 0.])
        p+=n
    return o,float((M>=0).mean())
def split(a):
    import librosa,soundfile as sf,numpy as np
    f,who,src=a[:3]; c=cfg(f); os.makedirs(P(f)+'/takes',exist_ok=True); L=[l for l in spoken(c) if l['who']==who]; y=librosa.load(src,sr=SR)[0]; W,ok=align(y,' '.join(l['say'] for l in L)); i=0; B0=[]
    for l in L: n=len(l['say'].split()); B0.append((W[i][1],W[i+n-1][2])); i+=n
    nk=1+max([int(p[:-4].rsplit('_',1)[1]) for p in glob.glob(P(f)+'/takes/*.wav')]+[0]); pk=json.load(open(P(f)+'/pick.json')) if os.path.exists(P(f)+'/pick.json') else {}
    r=np.sqrt(np.convolve(y**2,np.ones(960)/960,'same'))
    def quiet(t0,t1): i,j=int(max(0,t0)*SR),int(t1*SR); return i+int(np.argmin(r[i:max(i+1,j)]))
    cuts=[quiet(B0[0][0]-.3,B0[0][0]) if B0[0][0]>.05 else 0]+[quiet(B0[k][1],max(B0[k][1]+.02,B0[k+1][0])) for k in range(len(L)-1)]+[len(y)]
    for k,l in enumerate(L): sf.write(f"{P(f)}/takes/{l['id']}_{nk}.wav",y[cuts[k]:cuts[k+1]],SR); pk[l['id']]=nk; print(l['id'],f'{(cuts[k+1]-cuts[k])/SR:.1f} s')
    json.dump(pk,open(P(f)+'/pick.json','w')); print(f'matched {ok:.0%} of the script; these takes are now the picked ones')
# ---------------------------------------------------------------- timeline
def timeline(a):
    import numpy as np,librosa,soundfile as sf
    f=a[0]; c=cfg(f)
    if not spoken(c): return draft(a)
    if not os.path.exists(P(f)+'/pick.json'): die('no voices recorded yet. Run voices, or split')
    pick=json.load(open(P(f)+'/pick.json')); rms=lambda y,h=480:np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1))
    def trim(y,mx):
        e=rms(y); q=e>np.percentile(e,95)*.035; on=np.where(q)[0]; i,b=max(0,on[0]-3),min(len(e),on[-1]+9); out=[]
        while i<b:
            j=i
            while j<b and q[j]==q[i]: j+=1
            if not q[i] and (j-i)*.01>mx: k=max(2,int(mx*50)); out+=list(range(i,i+k))+list(range(j-k,j))
            else: out+=list(range(i,j))
            i=j
        d=np.array(out); o=np.zeros(0); n=240
        for s in np.split(d,np.where(np.diff(d)!=1)[0]+1):
            z=y[s[0]*480:(s[-1]+1)*480].copy(); z[:n]*=np.linspace(0,1,n); z[-n:]*=np.linspace(1,0,n); o=z if not len(o) else np.concatenate([o[:-n],o[-n:]+z[:n],z[n:]])
        return o
    def fast(y,r): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={r}','-f','f32le','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float)
    t=0; S={}; who=list(dict.fromkeys(l['who'] for l in spoken(c))); A={w:np.zeros(SR*600) for w in who}
    for l in c['lines']:
        if not l.get('say') or not l.get('who'): t=quiet_line(l,t,S); continue
        v=c['voices'][l['who']]; k=l['id']; y=trim(librosa.load(f"{P(f)}/takes/{k}_{l.get('take',pick.get(k))}.wav",sr=SR)[0],l.get('pause',v.get('pause',.5))); r=l.get('tempo',v.get('tempo',1))
        if r!=1: y=fast(y,r)
        e=rms(y); y=y*(.12/np.sqrt((e[e>np.percentile(e,40)]**2).mean())); W,ok=align(y,l['say']); t+=l.get('gap',.55 if S else .35); d=len(y)/SR
        S[k]=dict(t0=round(t,3),t1=round(t+d-.08,3),who=l['who'],words=[[w,round(t+p,3),round(t+q,3)] for w,p,q in W]); i=int(t*SR); A[l['who']][i:i+len(y)]+=y; print(f'{k:5} {t:6.2f} to {t+d:6.2f}  matched {ok:.0%}  {l["say"][:60]}','' if ok>.9 else '  CHECK THIS TAKE'); t=S[k]['t1']
    D=round(t+c.get('tail',2.7),2); env={}
    for w,y in A.items(): e=rms(y[:int(D*SR)+SR],SR//FPS); e=e/np.percentile(e[e>1e-4],92); env[w]=''.join(str(int(min(9,round(q*8)))) for q in e); sf.write(f'{P(f)}/tmp/v_{w}.wav',y[:int(D*SR)],SR)
    json.dump(dict(dur=D,seg=S,env=env),open(P(f)+'/timeline.json','w')); print('film length',D,'s')
def quiet_line(l,t,S):
    """A line nobody speaks: its words are spread over secs, so wt() and moving type still work."""
    w=(l.get('show') or '').split(); t+=l.get('gap',.25 if S else .2); d=l.get('secs',max(1.2,.5+len(w)*.34)); n=max(1,len(w)); g=min(.34,d*.6/n); S[l['id']]=dict(t0=round(t,3),t1=round(t+d,3),who=None,words=[[q,round(t+i*g,3),round(t+i*g+g*.9,3)] for i,q in enumerate(w)]); return round(t+d,3)
def draft(a):
    f=a[0]; c=cfg(f); t=0; S={}
    for l in c['lines']:
        if not l.get('say') or not l.get('who'): t=quiet_line(l,t,S); continue
        t+=l.get('gap',.55 if S else .35); t0=t; W=[]
        for w in l['say'].split(): d=.16+len(norm(w))*.042; W.append([w,round(t,3),round(t+d,3)]); t+=d+(.3 if w[-1] in '.?!' else .12 if w[-1]==',' else .02)
        t=W[-1][2]; S[l['id']]=dict(t0=round(t0,3),t1=t,who=l['who'],words=W)
    D=round(t+c.get('tail',2.7),2); env={w:''.join('5' if any(s['who']==w and any(q[1]<=i/FPS<=q[2] for q in s['words']) for s in S.values()) and i%6<4 else '0' for i in range(int(D*FPS)+31)) for w in dict.fromkeys(l['who'] for l in spoken(c))}
    json.dump(dict(dur=D,seg=S,env=env,estimated=bool(spoken(c))),open(P(f)+'/timeline.json','w')); print(*(('estimated length',D,'s,',sum(len(l['say'].split()) for l in spoken(c)),'spoken words. Run timeline once the voices are recorded, or carry on for a film with captions and music only') if spoken(c) else ('film length',D,'s, no voices')))
def guessed(f): dur(f); return json.load(open(P(f)+'/timeline.json')).get('estimated',False)
def score(a):
    c=cfg(a[0])
    if guessed(a[0]):
        import soundfile as sf,numpy as np
        print('NOTE: no voice in this film yet, so it is mixed as captions and music')
        for w in {l['who'] for l in spoken(c)}: sf.write(f'{P(a[0])}/tmp/v_{w}.wav',np.zeros(int(dur(a[0])*SR)),SR)
    subprocess.run([sys.executable,'score.py'],cwd=P(a[0]),env={**os.environ,'FILM':P(a[0]),'PYTHONPATH':B},check=True)
# ---------------------------------------------------------------- pictures
raw=lambda u:base64.b64decode(u.split(',')[1])
def page(p,f,bundle=True):
    c=cfg(f); o=P(f)+'/tmp/bundle.js'; w,h=c.get('size',[1920,1080]); dur(f); D=json.load(open(P(f)+'/timeline.json')); D.update(size=[w,h],palette=c.get('palette',{}),style=c.get('style','toy'),step=c.get('step'),fontNames={k:v[0] for k,v in c['fonts'].items()})
    if bundle: subprocess.run([B+'/node_modules/.bin/esbuild',P(f)+'/film.js','--bundle','--format=iife','--log-level=error','--outfile='+o],cwd=B,check=True)
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':w,'height':h}); err=[]
    g.on('pageerror',lambda e:(err.append(str(e)),print('PAGE ERROR',e,flush=True))); g.on('console',lambda m:print('LOG',m.text,flush=True) if m.type in('error','log') else None); g.set_content('<body style="margin:0"></body>'); g.set_default_timeout(0); F=[]
    for fam,ws in c['fonts'].values():
        s=fam.lower().replace(' ','-')
        for q in ws:
            u=f'{B}/node_modules/@fontsource/{s}/files/{s}-latin-{q}-normal.woff2'
            if not os.path.exists(u): die(f'font file missing: {fam} {q}. Run setup again, or use a weight that font has')
            F.append([fam,str(q),base64.b64encode(open(u,'rb').read()).decode()])
    g.evaluate('async L=>{for(const[f,w,d]of L){const x=new FontFace(f,`url(data:font/woff2;base64,${d})`,{weight:w});await x.load();document.fonts.add(x);}}',F); A=[[os.path.splitext(os.path.basename(q))[0],'data:image/'+{'jpg':'jpeg','svg':'svg+xml'}.get(q.rsplit('.',1)[1].lower(),q.rsplit('.',1)[1].lower())+';base64,'+base64.b64encode(open(q,'rb').read()).decode()] for q in sorted(glob.glob(P(f)+'/assets/*')) if q.rsplit('.',1)[-1].lower() in('png','jpg','jpeg','webp','svg')]
    g.evaluate('async L=>{window.ASSET={};for(const[n,u]of L){const i=new Image();i.src=u;await i.decode();window.ASSET[n]=i;}}',A); g.evaluate('d=>{window.DATA=d}',D); g.add_script_tag(path=o)
    if err or not g.evaluate('()=>!!window.shot'): b.close(); die('film.js did not start: '+(err[0] if err else 'it never called film()'))
    return b,g
def sheet(f,ts,out,cols=3,w=640,rows=None):
    import cv2,numpy as np
    from playwright.sync_api import sync_playwright
    im=[]
    with sync_playwright() as p:
        b,g=page(p,f); t0=time.time()
        for t in ts: q=cv2.imdecode(np.frombuffer(raw(g.evaluate('t=>shot(t)',t)),np.uint8),1); q=cv2.resize(q,(w,round(w*q.shape[0]/q.shape[1])),interpolation=cv2.INTER_AREA); cv2.putText(q,f'{t:.2f}',(6,22),0,.6,(0,0,255),2); im.append(q)
        print('seconds per frame',round((time.time()-t0)/len(ts),2)); b.close()
    rows=rows or 99; n=cols*rows; made=[]
    for k in range(0,len(im),n):
        z=im[k:k+n]
        while len(z)%cols: z.append(np.zeros_like(z[0]))
        o=out if len(im)<=n else out.replace('.jpg',f'_{k//n}.jpg'); cv2.imwrite(o,np.vstack([np.hstack(z[i:i+cols]) for i in range(0,len(z),cols)])); made.append(o)
    print('look at:',*made)
def dur(f):
    if not os.path.exists(P(f)+'/timeline.json'): die('no timeline yet. Run draft, or timeline once the voices exist')
    return json.load(open(P(f)+'/timeline.json'))['dur']
def shape(f): w,h=cfg(f).get('size',[1920,1080]); return (3,640,6) if w>=h else (6,320,4)
def poster(a):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p: b,g=page(p,a[0]); g.evaluate('t=>{window.frame(t)}',float(a[1])); o=P(a[0])+f'/tmp/poster.png'; open(o,'wb').write(raw(g.evaluate('()=>window.poster()'))); b.close(); print('look at:',o)
def stills(a): c,w,r=shape(a[0]); sheet(a[0],[float(t) for t in a[1:]],P(a[0])+'/tmp/stills.jpg',c,w)
def grid(a):
    c,w,r=shape(a[0]); st=float(a[1]) if len(a)>1 else 1.; t=.4; T=[]
    while t<dur(a[0]): T.append(round(t,2)); t+=st
    [os.remove(p) for p in glob.glob(P(a[0])+'/tmp/grid*.jpg')]; sheet(a[0],T,P(a[0])+'/tmp/grid.jpg',c,w,r)
ENC=['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360']
CH=210
def chunk(a):
    from playwright.sync_api import sync_playwright
    f,f0,f1=a[0],int(a[1]),int(a[2]); o=f'{P(f)}/out/c_{f0:05d}.mp4'; tmp=o[:-4]+'.part.mp4'
    with sync_playwright() as p:
        b,g=page(p,f,False); ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-',*ENC,tmp],stdin=subprocess.PIPE)
        for i in range(f0,f1): ff.stdin.write(raw(g.evaluate('t=>shot(t)',i/FPS)))
        ff.stdin.close(); assert ff.wait()==0; os.rename(tmp,o); b.close()
def render(a):
    from playwright.sync_api import sync_playwright
    f=a[0]; N=round(dur(f)*FPS); os.makedirs(P(f)+'/out',exist_ok=True); lo,hi=float(opt(a,'--from',0))*FPS,float(opt(a,'--to',1e9))*FPS; J=[(i,min(N,i+CH)) for i in range(0,N,CH) if i+CH>lo and i<hi]
    keep={f'c_{i:05d}.mp4' for i in range(0,N,CH)}
    for p in glob.glob(P(f)+'/out/*.mp4'):
        n=os.path.basename(p)
        if n not in keep or n in {f'c_{i:05d}.mp4' for i,_ in J}: os.remove(p)
    with sync_playwright() as p: page(p,f)[0].close()       # bundle once, fail early
    t0=time.time(); run=[]; done=0; todo=list(J); fail=[]
    while todo or run:
        while todo and len(run)<max(2,CPU//2): i,j=todo.pop(0); run.append((i,subprocess.Popen([sys.executable,os.path.abspath(__file__),'chunk',f,str(i),str(j)])))
        time.sleep(1)
        for r in run[:]:
            if r[1].poll() is not None:
                run.remove(r); done+=1; fail+= [r[0]] if r[1].returncode else []; el=time.time()-t0; print(f'{done}/{len(J)} parts, {el/60:.1f} min, about {el/done*(len(J)-done)/60:.1f} min left',flush=True)
    if fail: die(f'parts starting at frames {fail} failed; run render again for those seconds')
    print('RENDERED')
def finish(a):
    import librosa,soundfile as sf
    f=a[0]; c=cfg(f); N=round(dur(f)*FPS); L=[f'{P(f)}/out/c_{i:05d}.mp4' for i in range(0,N,CH)]; miss=[p for p in L if not os.path.exists(p)]
    if miss: die(f'{len(miss)} parts are not rendered')
    open(P(f)+'/tmp/l.txt','w').write(''.join(f"file '{p}'\n" for p in L)); od='/mnt/user-data/outputs' if os.path.isdir('/mnt/user-data') else P(f); os.makedirs(od,exist_ok=True); o=f"{od}/{re.sub(r'[^A-Za-z0-9._-]+','_',c['title']).strip('_')}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',P(f)+'/tmp/l.txt','-i',P(f)+'/tmp/mix.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',o],check=True)
    q=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,duration,nb_frames','-of','json',o],capture_output=True,text=True).stdout)['streams']; v=[s for s in q if s['codec_type']=='video'][0]; au=[s for s in q if s['codec_type']=='audio'][0]
    ok=int(v['nb_frames'])==N and abs(float(au['duration'])-float(v['duration']))<.15; e=subprocess.run(['ffmpeg','-v','error','-i',o,'-f','null','-'],capture_output=True,text=True).stderr; print('frames',v['nb_frames'],'of',N,f"{v['width']}x{v['height']}",'sound',au['duration'],'OK' if ok and not e else 'PROBLEM '+e)
    y=librosa.load(P(f)+'/tmp/mix.wav',sr=16000)[0]; T=json.load(open(P(f)+'/timeline.json'))['seg']; bad=[]
    for l in [] if guessed(f) else spoken(c):              # one line at a time: over a whole film the recogniser can skip a line that is fine
        s=T[l['id']]; h=' '.join(z.text.strip() for z in hear(y[int(max(0,s['t0']-.2)*16000):int((s['t1']+.3)*16000)])); r=difflib.SequenceMatcher(None,norm(l['say']),norm(h),autojunk=False).ratio(); bad+=[(l['id'],h)] if r<.85 else []
    print(('every line understood in the final mix' if spoken(c) and not guessed(f) else 'no voices to check') if not bad else f'HARD TO HEAR: {bad}'); w,h=c.get('size',[1920,1080]); cs=P(f)+'/tmp/final.jpg'
    subprocess.run(['ffmpeg','-v','error','-y','-i',o,'-vf',f"fps={min(1,48/dur(f)):.4f},scale={'320' if w>=h else '180'}:-2,tile={6 if w>=h else 12}x{-(-int(min(48,dur(f)+1))//(6 if w>=h else 12))}",'-frames:v','1',cs],check=True); print('look at:',cs); print('FILM:',o)
if __name__=='__main__':
    C={k:globals()[k] for k in('setup','new','variant','poster','voices','rate','design','split','draft','timeline','score','stills','grid','chunk','render','finish')}
    if len(sys.argv)<2 or sys.argv[1] not in C: print(__doc__); sys.exit(1)
    need=dict(setup=0,chunk=3,new=1,variant=3,design=2,split=3,poster=2,stills=2).get(sys.argv[1],1)
    if len(sys.argv)-2<need: die('usage:'+next((l for l in __doc__.split('\n') if l.split()[:1]==[sys.argv[1]]),' chunk <film> <from> <to>'))
    C[sys.argv[1]](sys.argv[2:])
