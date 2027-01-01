import csv,os,sys
B=sys.argv[1]
names={}
for f in('isa_element_parts.txt','partof_element_parts.txt'):
  for r in list(csv.reader(open(f'{B}/{f}'),delimiter='\t'))[1:]:
    names.setdefault(r[2],set()).add(r[1])
# most specific name from obj header
import re
out=[]
for d in('isa','part'):
  for fn in os.listdir(f'{B}/{d}'):
    if not fn.endswith('.obj'):continue
    h=open(f'{B}/{d}/{fn}').read(900)
    m=re.search(r'English name : (.*)',h);b=re.search(r'Bounds\(mm\): \((.*?)\)-\((.*?)\)',h);v=re.search(r'FMA\d+',h)
    if not m: continue
    lo=[float(x) for x in b[1].split(',')]
    hi=[float(x) for x in b[2].split(',')]
    if lo[2]>1380 : out.append((m[1].strip(),fn[:-4],[round(x) for x in lo],[round(x) for x in hi],os.path.getsize(f'{B}/{d}/{fn}')//1024))
seen=set()
for o in sorted(out):
  if o[1] in seen: continue
  seen.add(o[1]);print(*o,sep='|')
