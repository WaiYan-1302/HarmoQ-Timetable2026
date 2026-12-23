import fitz,re,json,pathlib
root=pathlib.Path(__file__).parent
rows=json.loads((root/'data/schedule.json').read_text())
pat=re.compile(r'^(?:([12])\s+)?(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})')
for venue,f in [('classroom','新仮タイスケ（教室）.pdf'),('street','新仮タイスケ（ストライ）.pdf')]:
 txt='\n'.join(p.get_text(sort=False) for p in fitz.open('/mnt/data/'+f))
 ls=[v.strip() for v in txt.splitlines() if v.strip()]
 day=1
 for i,line in enumerate(ls):
  m=pat.match(line)
  if not m:continue
  if m[1]:day=int(m[1])
  elif i and ls[i-1] in ('1','2'):day=int(ls[i-1])
  start=m[2].zfill(5)
  candidates=[x for x in rows if x['venue']==venue and x['day']==day and x['start']<=start<x['end']]
  if not candidates:continue
  target=candidates[0]
  seg=[]
  for x in ls[i+1:i+14]:
   if pat.match(x) or x in ('Day','時間'):break
   if x in ('無','なし') or x.startswith('有（'):break
   if x in ('1','2'):continue
   seg.append(x)
  if seg and re.match(r'^\d+\s+',seg[0]):seg[0]=re.sub(r'^\d+\s+','',seg[0])
  if seg and seg[0] in ('5','10') :seg=seg[1:]
  if seg and (seg[0].startswith(target['band']) or target['band'].startswith(seg[0])):seg=seg[1:]
  seg=[x for x in seg if x not in ('休憩','5','10','無') and not x.startswith('無')]
  if len(seg)>=3 and not target['members']:target['members']=seg[:8]
(root/'data/schedule.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('Enriched',sum(bool(r['members']) for r in rows),'/',len(rows));print(rows[0]);print([x for x in rows if x['band']=='FANG'][:2])
