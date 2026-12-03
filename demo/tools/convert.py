# Claude Code JSONL sessions -> universal taxonomy: user / text / status{events: thinking | tool{input, output, diff}}
import json,glob,os,sys,difflib
def txt(c):
    if isinstance(c,str): return c
    if isinstance(c,list): return '\n'.join(b.get('text','') for b in c if isinstance(b,dict) and b.get('type')=='text')
    return ''
def fmt_input(name,inp):
    if not isinstance(inp,dict): return str(inp)
    if name=='Bash': return inp.get('command','')
    if name in ('Read','Write','Edit','MultiEdit'): return inp.get('file_path','')
    if name in ('Grep','Glob'): return inp.get('pattern','')+('  in '+inp['path'] if inp.get('path') else '')
    return json.dumps(inp,ensure_ascii=False)[:2000]
def diff_of(name,inp):
    if not isinstance(inp,dict): return None
    if name=='Edit':
        a=inp.get('old_string','').splitlines(); b=inp.get('new_string','').splitlines()
        return [l for l in difflib.unified_diff(a,b,lineterm='',n=1)][2:]
    if name=='Write': return ['+'+l for l in inp.get('content','').splitlines()[:300]]
    return None
def convert(path):
    items=[]; tools={}; title=None; last=None
    for line in open(path,errors='ignore'):
        try: m=json.loads(line)
        except: continue
        if m.get('isSidechain') or m.get('isMeta'): continue
        t=m.get('type'); msg=m.get('message') or {}; c=msg.get('content')
        if m.get('timestamp'): last=m['timestamp']
        if t=='user':
            if isinstance(c,list) and any(isinstance(b,dict) and b.get('type')=='tool_result' for b in c):
                for b in c:
                    if isinstance(b,dict) and b.get('type')=='tool_result' and b.get('tool_use_id') in tools:
                        ev=tools[b['tool_use_id']]; ev['output']=txt(b.get('content'))[:6000]; ev['error']=bool(b.get('is_error'))
                continue
            s=txt(c).strip()
            if not s or s.startswith('<') : continue
            items.append({'type':'user','text':s[:3000]})
            title=title or s.splitlines()[0][:80]
        elif t=='assistant' and isinstance(c,list):
            for b in c:
                if not isinstance(b,dict): continue
                k=b.get('type')
                if k=='text' and b.get('text','').strip():
                    items.append({'type':'text','text':b['text'].strip()})
                elif k in ('thinking','redacted_thinking','tool_use'):
                    if not items or items[-1]['type']!='status': items.append({'type':'status','events':[]})
                    if k=='tool_use':
                        ev={'type':'tool','name':b.get('name','?'),'input':fmt_input(b.get('name'),b.get('input')),'output':'','error':False}
                        d=diff_of(b.get('name'),b.get('input'))
                        if d: ev['diff']=d
                        tools[b.get('id')]=ev; items[-1]['events'].append(ev)
                    else:
                        items[-1]['events'].append({'type':'thinking','text':b.get('thinking','')})
    return {'title':title or os.path.basename(path),'updated':last,'items':items}
out=[convert(p) for p in sorted(glob.glob('/tmp/g2-sessions/*.jsonl'))]
out=[s for s in out if s['items']]
out.sort(key=lambda s:s['updated'] or '',reverse=True)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False)
for s in out: print(s['updated'],len(s['items']),s['title'][:60])
