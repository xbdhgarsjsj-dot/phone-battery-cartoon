"""Voiceover + sound effects + background music -> audio/mix.m4a.  Usage: python3 audio/mix.py <vo.wav> <words.json> <sfx pack folder>
Effects come from the CC0 pack; music and the sounds the pack lacks are synthesised here."""
import sys, json, re, glob, subprocess, numpy as np
SR = 48000; VO, WORDS, PACK = sys.argv[1:4]
rng = np.random.default_rng(7)
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-ar",str(SR),"-ac","1","-f","f32le","-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64).copy()
def norm(x): return x / (np.abs(x).max() + 1e-9)
db = lambda d: 10 ** (d / 20)
L = json.load(open("src/film/script.json"))["lines"]; W = json.load(open(WORDS))
T = [l["t"] for l in L] + [291.6]
def at(i, word=None, end=False):
    """time of a word inside line i (start of the line when no word is given)"""
    if word:
        for w, s, e in W:
            if T[i] - 0.4 <= s < T[i+1] + 0.2 and word.lower() in w.lower(): return e if end else s
    return T[i]
N = int(291.6 * SR) + SR
vo = load(VO); vo = norm(vo) * db(-1.5)
sfx = np.zeros(N); bgm = np.zeros(N); duck_cut = np.ones(N)
def put(bus, x, t, gain):
    a = max(0, int(t * SR)); b = min(N, a + len(x)); bus[a:b] += x[:b-a] * db(gain)
def env(x, a=0.005, r=0.05):
    n = len(x); e = np.ones(n); na = max(1,int(a*SR)); nr = max(1,int(r*SR)); e[:na] = np.linspace(0,1,na)[:n]; e[-nr:] *= np.linspace(1,0,nr)[-n:]; return x * e
def tone(f, d, dec=6, harm=(1,0.3,0.1)):
    t = np.arange(int(d*SR))/SR; return env(sum(h*np.sin(2*np.pi*f*(k+1)*t) for k,h in enumerate(harm)) * np.exp(-dec*t))
def sweep(f0, f1, d, dec=2):
    t = np.arange(int(d*SR))/SR; f = f0 * (f1/f0) ** (t/d); return env(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-dec*t), 0.01, 0.06)
def noise(d, lo=300, hi=6000):
    n = int(d*SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR); X[(f<lo)|(f>hi)] = 0; return norm(np.fft.irfft(X, n))
def meow(angry=False):
    d = 0.7 if not angry else 0.55; t = np.arange(int(d*SR))/SR; f = (520 if not angry else 640) + 260*np.sin(np.pi*t/d) - 120*t/d
    p = 2*np.pi*np.cumsum(f)/SR; return env(norm(np.sin(p)+0.6*np.sin(2*p)+0.4*np.sin(3*p)) * np.sin(np.pi*t/d)**0.5, 0.03, 0.1)
def clap(d=1.8, rate=45):
    x = np.zeros(int(d*SR))
    for _ in range(int(d*rate)):
        c = env(noise(0.03, 900, 5000) * np.exp(-np.linspace(0,6,int(0.03*SR))), 0.001, 0.01); a = rng.integers(0, len(x)-len(c)); x[a:a+len(c)] += c * rng.uniform(0.3,1)
    return env(norm(x), 0.15, 0.6)
def buzz(d=0.8, f=170): t = np.arange(int(d*SR))/SR; return env(norm(np.sign(np.sin(2*np.pi*f*t))*0.5 + np.sin(2*np.pi*f*2*t)) * (0.8+0.2*np.sin(2*np.pi*28*t)), 0.03, 0.08)
def chord(fs, d, dec=1.2): return norm(sum(tone(f, d, dec) for f in fs))
def fanfare():
    x = np.zeros(int(2.4*SR))
    for k,(f,t0,d) in enumerate([(523,0,0.18),(523,0.2,0.18),(523,0.4,0.18),(698,0.6,0.5),(784,1.15,1.2)]):
        y = norm(tone(f,d,1.5,(1,0.6,0.4,0.25)) + tone(f*1.26,d,1.5,(1,0.5,0.3))); a=int(t0*SR); x[a:a+len(y)] += y[:len(x)-a]
    return norm(x)
def birds(d=2.0):
    x = np.zeros(int(d*SR))
    for _ in range(int(d*5)):
        c = sweep(rng.uniform(2800,3600), rng.uniform(3800,5200), rng.uniform(0.05,0.12), 8); a = rng.integers(0,len(x)-len(c)); x[a:a+len(c)] += c
    return norm(x)
def heart(): return norm(np.concatenate([sweep(90,45,0.18,12), np.zeros(int(0.08*SR)), sweep(80,40,0.22,10)]))
# ---- the pack
story = {int(re.match(r"(\d+)", p.split("/")[-1]).group(1)): norm(load(p)) for p in glob.glob(PACK + "/battery_story_fx/*.ogg")}
ALARM, UP, CHARGE, DRAIN, WARN, DOWN, BELL, CASH, CLICK, POP, SHUTTER, BROW = (story[i] for i in range(1,13))
cache = {}
def lib(cat, k=1):
    files = sorted(glob.glob(f"{PACK}/cc0_core/{cat}/*.ogg")); p = files[(k-1) % len(files)]
    if p not in cache: cache[p] = norm(load(p))
    return cache[p]
def cut(t, d=0.4):
    a, b = int(t*SR), int((t+d)*SR); duck_cut[a:b] = 0.0
def fx(x, i, word=None, g=-12, dt=0.0, end=False): put(sfx, x, at(i, word, end) + dt, g)
# ---- cue map, by script line
fx(lib("pop",1),0,"battery",-14); fx(lib("whoosh",2),0,None,-20)
fx(lib("ding",1),1,"full",-14); fx(DOWN[:int(0.6*SR)],2,"dies",-14); cut(at(2,"dies"))
fx(lib("swish",1),3,"neither",-16)
fx(ALARM,4,"alarm",-11); fx(UP,5,"hundred",-10); fx(lib("whoosh-in",3),7,"launch",-9); fx(sweep(300,2400,0.4),7,"launch",-14)
for k in range(5): fx(env(noise(0.06,2000,7000)),8,None,-16,0.5+k*0.08)
fx(lib("ding",2),8,"seconds",-14); fx(sweep(600,180,0.3,4),9,"breath",-12)
fx(lib("whoosh",4),10,"bag",-14,0.2,True); fx(lib("pop",3),11,"school",-12); cut(at(12)); fx(lib("tick",2),12,"bag",-16)
fx(lib("whoosh",1),13,"run",-12)
for k,w in enumerate(("one","two","nine")): fx(lib("whoosh",5+k),14,w,-10)
fx(meow(True),16,"cat",-12); fx(lib("stamp",1),16,"complaint",-11); cut(at(16,"cat"),0.3)
fx(lib("flutter",1),17,"flag",-13); fx(lib("flutter",2),17,"wind",-15)
fx(lib("thud",2),19,"down",-10); fx(lib("ding",3),19,"down",-16)
fx(clap(),20,"claps",-13); fx(lib("shimmer",1),21,"small",-14)
fx(lib("swish",2),25,"carry",-14); fx(tone(2100,0.5,5),26,"bicycle",-14); fx(tone(2100,0.4,6),26,"bicycle",-14,0.18)
fx(lib("whoosh",8),27,"rider",-10); fx(lib("thud",4),27,"too",-13,0.3)
fx(BELL,29,"ring",-10); fx(clap(1.4,30),29,"over",-18); cut(at(30),0.5); fx(sweep(1500,200,0.45,1),30,None,-12)
for k,w in enumerate(("ninety","eighty","seventy")): fx(tone(900-k*180,0.16,10),32,w if k==0 else None,-13,k*0.75)
fx(tone(420,0.12,14),34,"battery",-14); cut(at(34,"battery",True),0.3)
fx(CHARGE,36,"charges",-11)
for k in range(4): fx(lib("thud",6+k%3),37,"queue",-18,0.16*k)
for k,w in enumerate(("friend","then","friend")): fx(lib("ding",1+k),38,None,-16,0.35+k*0.7)
fx(lib("pop",4),39,"uncle",-14); fx(lib("pop",5),40,"phones",-14)
cut(at(41),0.4); fx(buzz(),41,"toothbrush",-14); fx(WARN,44,None,-12)
fx(CASH,46,"samosa",-12); fx(lib("paper",2),47,"samosas",-15); fx(lib("ding",4),48,None,-16)
fx(sweep(1200,250,0.9,1),49,"shrinking",-13)
for k in range(4): fx(lib("tick",1),50,None,-13,0.35*k)
fx(tone(660,1.2,3),50,"history",-16)
for k in range(3): fx(lib("thud",8),53,None,-17,0.35*k)
fx(DRAIN,55,"five",-11); fx(DRAIN,56,"five",-11); cut(at(57,"twelve"),0.5); fx(lib("thud",1),57,"twelve",-8); fx(sweep(110,40,0.9),57,"twelve",-9)
fx(sweep(900,100,0.6,1),58,"half",-12); fx(lib("rip",1),60,None,-22); fx(lib("keys",3),62,"teaches",-14)
for k in range(5): fx(lib("keys",5+k),62,"harder",-15,0.07*k)
fx(WARN,63,None,-9); fx(sweep(220,110,2.4,0.3),65,None,-24)
fx(BELL[:int(1.2*SR)],66,"over",-19); fx(lib("thud",9),66,"over",-20,0.25); fx(DRAIN,68,"two",-14)
fx(lib("tick",3),71,"one",-13); fx(lib("tick",4),71,"time",-13); cut(at(71,"power",True),0.3)
fx(CLICK,72,"off",-11); fx(CLICK,73,"off",-11)
fx(meow(),75,"cat",-14); fx(lib("swish",3),75,"looks",-14); fx(meow(True),76,"laps",-18)
fx(lib("pop",6),77,"megaphone",-13); fx(sweep(2600,2900,0.3,1),77,"megaphone",-24,0.15)
fx(lib("thud",3),79,"heavy",-11); fx(DRAIN,79,"gone",-13); fx(lib("thud",7),80,"sit",-14)
fx(chord([523,659,784,1047],1.8),82,"extension",-12); fx(lib("shimmer",2),82,None,-14)
fx(lib("pop",2),84,"plug",-10); fx(lib("crackle",1)[:SR//2],84,"hoodie",-17); fx(CHARGE,85,None,-13)
for k,f in enumerate((660,784,988)): fx(tone(f,0.5,5),87,("eleven","twelve","thirteen")[k] if k==0 else None,-13,k*0.95)
fx(birds(2.6),89,None,-22)
cut(at(90),0.6); fx(CLICK,90,None,-14)
fx(lib("pop",7),93,"no",-14); fx(lib("pop",7),95,None,-14); fx(chord([392,466],0.6,4),96,"call",-15)
fx(sweep(700,120,0.8,1),99,"gone",-11); fx(lib("pop",8),99,None,-12)
for k,f in enumerate((880,660,990,740,1100,550,1320)): fx(tone(f,0.09,12,(1,0,0.5)),100,"playing",-17,k*0.13)
cut(at(101),0.4)
fx(lib("shimmer",1),103,"solar",-14); cut(at(104),0.4); fx(lib("whoosh-low",2),104,"cloud",-12); fx(lib("thud",5),104,"arrives",-16)
for k in range(5): fx(sweep(900+k%2*300,1500,0.13,2),105,"rub",-18,0.15*k)
fx(lib("crackle",3)[:SR//3],105,"hair",-18)
fx(POP,106,"bursts",-8); cut(at(106,"bursts",True),0.3); fx(DRAIN,106,"lose",-14)
fx(lib("shimmer",2),107,"power",-14); cut(at(109),0.5); fx(sweep(300,150,0.35),109,"empty",-12)
fx(WARN,111,None,-10); fx(DOWN,112,None,-12)
for k,(i,w) in enumerate(((113,"legs"),(115,"arms"),(116,"mouth"))): fx(CLICK,i,w,-12,0); fx(tone(300-k*70,0.2,10),i,w,-16)
fx(sweep(800,120,1.6,0.5),117,"colo",-20); cut(at(119)-0.4,0.5); fx(BROW,119,"eyebrow",-11)
fx(lib("pop",6),120,"megaphone",-12); fx(lib("whoosh",9),122,"looks",-13); fx(lib("riser",1),125,None,-22)
fx(sweep(200,420,0.6,0.5),126,"raise",-17)
cut(at(127),1.5); fx(chord([262,330,392,523],2.2,1),128,"tears",-15)
fx(fanfare(),130,"full",-11); fx(clap(2.6,55),130,"marks",-13); fx(lib("ding",4),132,"medal",-12)
fx(SHUTTER,134,"flash",-8); cut(at(134,"flash"),2.6); fx(DOWN,135,"percent",-10)
fx(birds(3.0),136,None,-20); fx(lib("flutter",3),137,"bed",-18); fx(CHARGE,138,"hundred",-13)
fx(CLICK,141,"off",-9); cut(at(141,"off"),0.5); fx(sweep(140,70,1.6,0.8),141,"off",-14)
fx(lib("riser",3),142,"charger",-18); fx(heart(),142,"hoodie",-12); fx(WARN,144,"dear",-12,0.25,True)
# a soft tick each time the battery number changes, and a quiet whoosh on some cuts
for i,up in ((13,0),(22,0),(25,0),(27,0),(29,0),(33,0),(37,0),(40,0),(46,0),(49,0),(52,0),(86,1),(87,1),(92,1),(103,1),(108,0)):
    fx(lib("tick",5 if up else 6), i, None, -22)
for k,i in enumerate(range(4, len(L), 5)): fx(lib("swish",1+k%5), i, None, -23, -0.08)
# ---- music: four moods, made from plucks, bass and pads
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(n, d=0.5, dec=9): return tone(NOTE(n), d, dec, (1,0.5,0.25,0.12))
def pad(ns, d):
    t = np.arange(int(d*SR))/SR; x = sum(np.sin(2*np.pi*NOTE(n)*t) + 0.5*np.sin(2*np.pi*NOTE(n)*1.003*t) for n in ns); return env(norm(x), min(1.0,d/3), min(1.2,d/3))
def track(a, b, kind):
    t = a; bar = 0
    chords = {"happy":[(60,64,67),(57,60,64),(65,69,72),(67,71,74)], "lazy":[(48,51,55),(46,50,53),(44,48,51),(43,47,50)], "sneak":[(57,60,64),(52,56,59),(53,57,60),(52,56,59)], "warm":[(60,64,67,71),(65,69,72,76)], "low":[(36,43),(35,42)], "epic":[(48,55,60,64),(53,57,60,65),(55,59,62,67),(60,64,67,72)], "eerie":[(60,61,66),(59,65,66)]}[kind]
    bpm = {"happy":112,"lazy":68,"sneak":96,"warm":72,"low":50,"epic":80,"eerie":54}[kind]; beat = 60/bpm
    while t < b - 0.2:
        c = chords[bar % len(chords)]; d = min(beat*4, b - t)
        if kind == "happy":
            for k,n in enumerate((0,2,1,2,0,2,1,2)):
                if k*beat/2 < d: put(bgm, pluck(c[n]+12, 0.35), t + k*beat/2, -8)
            for k in (0,2): put(bgm, pluck(c[0]-12, 0.6, 5), t + k*beat, -4); put(bgm, env(noise(0.04,5000,9000)), t + (k+1)*beat, -20)
        elif kind == "lazy":
            for k,n in ((0,0),(1.5,2),(2,1),(3.25,0)): put(bgm, pluck(c[n]-12, 1.0, 3), t + k*beat, -3); put(bgm, pluck(c[n]+12, 0.4, 7), t + (k+0.5)*beat, -12)
        elif kind == "sneak":
            for k in range(8): put(bgm, pluck(c[k%3] + (0 if k%2 else 12), 0.18, 20), t + k*beat/2, -7 if k%2==0 else -11)
        elif kind in ("warm","low","eerie"):
            put(bgm, pad(c, d+0.4), t, -8)
            if kind == "warm": 
                for k,n in enumerate((0,1,2,3)): put(bgm, pluck(c[n]+12, 0.9, 4), t + k*beat, -12)
            if kind == "low": put(bgm, heart(), t, -10)
        else:
            lift = min(1, (t-a)/max(1,b-a)); put(bgm, pad(c, d+0.4), t, -10 + 5*lift)
            for k in range(8): put(bgm, pluck(c[k%len(c)]+12, 0.3), t + k*beat/2, -16 + 8*lift)
        t += beat*4; bar += 1
for a,b,kind in ((0,50,"happy"),(50,74,"lazy"),(74,81,"sneak"),(81,90,"warm"),(90,102,"sneak"),(102,111,"lazy"),(111,120,"low"),(120,136,"epic"),(136,141,"warm"),(141,145,"eerie")):
    track(T[a], T[b] if b < len(L) else 291.6, kind)
# duck under the voice, and stop dead on the punchlines
v = np.zeros(N); v[:len(vo)] = vo[:N]
win = int(0.25*SR); level = np.sqrt(np.convolve(v**2, np.ones(win)/win, mode="same")) if False else None
c = np.cumsum(np.concatenate([[0], v**2])); idx = np.arange(N); lo = np.clip(idx-win//2,0,N); hi = np.clip(idx+win//2,0,N)
talking = (np.sqrt(np.maximum(0,(c[hi]-c[lo])/win)) > 0.012).astype(float)
def smooth(x, ms):
    w = int(ms/1000*SR); c = np.cumsum(np.concatenate([[0], x])); return (c[np.clip(idx+w//2,0,N)] - c[np.clip(idx-w//2,0,N)]) / w
gain = db(-15) + (db(-23) - db(-15)) * smooth(talking, 300)
bgm = norm(bgm) * gain * smooth(duck_cut, 30)
mix = v + sfx + bgm
mix = np.tanh(mix * 1.05) / np.tanh(1.05)
p = subprocess.Popen(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar",str(SR),"-ac","2","-c:a","aac","-b:a","192k","-t","291.6","audio/mix.m4a"], stdin=subprocess.PIPE)
p.communicate(mix.astype(np.float32).tobytes()); print("audio/mix.m4a", p.returncode)
