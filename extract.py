import fitz,re,json,pathlib
ROOT=pathlib.Path(__file__).parent
pattern=re.compile(r'^(?:(?P<day>[12])\s+)?(?P<start>\d{1,2}:\d{2})\s*-\s*(?P<end>\d{1,2}:\d{2})(?:\s+(?P<trail>.*))?$')
def minutes(t):
 h,m=map(int,t.split(':'));return h*60+m
def extract(path,venue):
 lines=[]
 for p in fitz.open(path): lines.extend([x.strip() for x in p.get_text(sort=True).splitlines() if x.strip()])
 rows=[]; day=1; i=0
 while i<len(lines):
  s=lines[i]; m=pattern.match(s)
  if not m: i+=1;continue
  if m['day']:day=int(m['day'])
  elif i and lines[i-1] in ('1','2'):day=int(lines[i-1])
  start,end=m['start'],m['end']; trail=m['trail'] or ''
  j=i+1; content=[trail] if trail else []
  while j<len(lines) and not pattern.match(lines[j]):
   if lines[j] not in ('Day','時間','1','2') and not lines[j].startswith('Day '):content.append(lines[j])
   j+=1
  if content:
   head=content[0]
   if re.match(r'^\d+\s+',head): head=re.sub(r'^\d+\s+','',head)
   elif head in ('5','10') and len(content)>1: head=content[1];content=content[1:]
   if head in ('休憩','なし','無',''): i=j;continue
   if head.startswith('休憩'):i=j;continue
   if head in ('Day','時間'):i=j;continue
   if head.startswith('5 ') or head.startswith('10 '):head=head.split(' ',1)[1]
   head=re.split(r'\s{2,}',head)[0].strip()
   members=[x for x in content[1:] if x not in ('無','有（5 min）','有（10 min）','なし','休憩') and not x.startswith('有（')]
   if minutes(end)<minutes(start) or minutes(end)-minutes(start)>30: i=j;continue
   rows.append({'day':day,'venue':venue,'start':start.zfill(5),'end':end.zfill(5),'band':head,'members':members[:9]})
  i=j
 # combine adjacent rows where same band and end/start align; some source has inconsistent end on first segment so only adjacency
 merged=[]
 for row in rows:
  if merged and row['day']==merged[-1]['day'] and row['venue']==merged[-1]['venue'] and row['band']==merged[-1]['band'] and minutes(row['start'])>=minutes(merged[-1]['start']) and minutes(row['start'])<=minutes(merged[-1]['end'])+2 and minutes(row['start'])-minutes(merged[-1]['start'])<=10:
   if minutes(row['end'])>minutes(merged[-1]['end']):merged[-1]['end']=row['end']
  else:merged.append(row)
 for n,r in enumerate(merged):r['id']=f'{venue}-d{r["day"]}-{n:03d}'
 return merged
out=[]
for venue,filename in [('classroom','新仮タイスケ（教室）.pdf'),('street','新仮タイスケ（ストライ）.pdf')]:
 res=extract('/mnt/data/'+filename,venue);print(venue,len(res),{k:sum(v['day']==k for v in res) for k in [1,2]},res[-5:]);out.extend(res)
out.sort(key=lambda x:(x['day'],x['venue'],x['start']))
(ROOT/'data'/'schedule.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
