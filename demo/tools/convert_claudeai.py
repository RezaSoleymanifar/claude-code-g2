# claude.ai chat exports -> universal taxonomy: user / text / status{events: thinking | tool{input, output, diff}}
import json,glob,os,sys
def txt(c):
    if isinstance(c,str): return c
    if isinstance(c,list): return '\n'.join(b.get('text','') for b in c if isinstance(b,dict) and b.get('type')=='text')
    return ''
def fmt_input(inp):
    if isinstance(inp,dict):
        for k in ('command','query','path','url','file_path','pattern','message','prompt'):
            if isinstance(inp.get(k),str): return inp[k]
        return json.dumps(inp,ensure_ascii=False)
    return str(inp)
def convert(path):
    d=json.load(open(path)); items=[]; tools={}
    for m in sorted(d.get('chat_messages',[]),key=lambda m:m.get('index',0)):
        if m.get('sender')=='human':
            s=(m.get('text') or txt(m.get('content'))).strip()
            if s: items.append({'type':'user','text':s[:3000]})
            continue
        for b in m.get('content',[]):
            k=b.get('type')
            if k=='text' and b.get('text','').strip():
                items.append({'type':'text','text':b['text'].strip()})
            elif k in ('thinking','tool_use'):
                if not items or items[-1]['type']!='status': items.append({'type':'status','events':[]})
                if k=='thinking':
                    sums=' '.join(x.get('summary','') for x in (b.get('summaries') or []))
                    items[-1]['events'].append({'type':'thinking','text':sums or b.get('thinking','')})
                else:
                    name=(b.get('name') or '?').split(':')[-1]
                    ev={'type':'tool','name':name,'label':b.get('message') or '','input':fmt_input(b.get('input'))[:4000],'output':'','error':False}
                    inp=b.get('input') if isinstance(b.get('input'),dict) else {}
                    if name in ('Edit','str_replace') and 'old_string' in inp:
                        import difflib
                        ev['diff']=list(difflib.unified_diff(inp['old_string'].splitlines(),inp.get('new_string','').splitlines(),lineterm='',n=1))[2:]
                    tools[b.get('id')]=ev; items[-1]['events'].append(ev)
            elif k=='tool_result' and b.get('tool_use_id') in tools:
                ev=tools[b['tool_use_id']]; ev['output']=txt(b.get('content'))[:6000]; ev['error']=bool(b.get('is_error'))
    return {'title':d.get('name') or 'untitled','updated':d.get('updated_at'),'items':items}
fs=[f for f in glob.glob('/home/reza/claude-export/conv/*.json')]
out=[]
for f in fs:
    try: s=convert(f)
    except Exception as e: continue
    if s['updated'] and s['updated']>='2026-11-30' and any(i['type']=='status' for i in s['items']): out.append(s)
out.sort(key=lambda s:s['updated'],reverse=True)
out=out[:12]
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False)
for s in out: print(s['updated'][:16],len(s['items']),s['title'][:60])
