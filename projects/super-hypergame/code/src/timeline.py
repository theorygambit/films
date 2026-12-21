# -*- coding: utf-8 -*-
"""Places the six narrations on one timeline and writes out/timeline.json (caption cues are keyed to speech phrase boundaries)."""
import json, subprocess, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f"{ROOT}/out", exist_ok=True)
INTRO, GAP, OUTRO = 2.8, 0.8, 6.0
# per slide: kicker, cues (t relative to audio start, Persian, English sub-label, optional giant ghost glyph)
SL = [
 ("ایده اصلی", [(0.25,"سوپر هایپرگیم","n-SuperHyperGame",""),(2.3,"یا سوپر اَبَربازی","or Super Hypergame",""),(9.5,"پاورست‌های تکراری","Repeated power sets",""),(14.6,"لایه‌ی باور تو در تو","Nested layers of belief","")]),
 ("چرا این مهمه؟", [(0.5,"لایه سه","Layer three","۳"),(5.35,"لایه هفت","Layer seven","۷"),(10.35,"لایه ده","Layer ten","۱۰"),(15.9,"بهترین تصمیم","The best decision","")]),
 ("تفاوت با هایپرگیم", [(0.3,"هایپرگیم بنت","Bennett · Hypergame",""),(3.9,"سطح سه","Level three","۳"),(8.85,"سوپر هایپرگیم فوجیتا","Fujita · Super Hypergame",""),(13.1,"سطح اِن","Level n","n"),(15.95,"پاورست","Power set","")]),
 ("عملیات فورتیتود", [(0.2,"عملیات فورتیتود","Operation Fortitude",""),(2.4,"نرماندی","Normandy",""),(5.65,"ژنرال پاتون","General Patton",""),(10.5,"کاله","Calais",""),(14.2,"ارتش جعلی","The phantom army","")]),
 ("عملیات مینسمیت", [(0.2,"عملیات مینسمیت","Operation Mincemeat",""),(2.6,"جسد","The body",""),(8.4,"مدارک جعلی","Forged papers",""),(13.7,"سیسیل","Sicily",""),(17.4,"یونان و ساردینیا","Greece & Sardinia","")]),
 ("جمع‌بندی", [(0.2,"عمق ساختاری","Structural depth",""),(3.2,"لایه‌ی بیشتر","One layer more",""),(7.9,"مهره‌ی بازی","The pawn",""),(13.3,"نتیجه‌ی از پیش طراحی‌شده","A pre-designed outcome","")]),
]
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode())
cur = INTRO; slides = []
for i,(k,cues) in enumerate(SL, 1):
    d = dur(f"{ROOT}/narration/slide-0{i}.mp3")
    cs = []
    for j,(t,ar,en,g) in enumerate(cues):
        end = (cues[j+1][0] if j+1 < len(cues) else d) - 0.12
        cs.append(dict(t=cur+t, t1=cur+min(end, t+5.2), ar=ar, en=en, ghost=g))
    slides.append(dict(id=i, kicker=k, t0=cur, dur=d, t1=cur+d, cues=cs)); cur += d + GAP
total = cur - GAP + OUTRO
json.dump(dict(slides=slides, total=total, intro=INTRO, outro_t0=cur-GAP+0.2), open(f"{ROOT}/out/timeline.json","w"), ensure_ascii=False, indent=1)
print([ (s["id"], round(s["t0"],2), round(s["t1"],2)) for s in slides], round(total,2))
