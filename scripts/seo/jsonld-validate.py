"""Validate every JSON-LD block on a running site against the schema.org vocabulary (types, properties, which type a property may sit on) and the fields Google asks for.
Usage: python3 jsonld-validate.py http://localhost:3000 paths.txt   (paths.txt: one path per line). Row 9786 part C."""
import json, sys, re, urllib.request
from html.parser import HTMLParser
# Fetch the vocabulary first: curl -o schema.jsonld https://schema.org/version/latest/schemaorg-current-https.jsonld
voc = json.load(open('schema.jsonld'))['@graph']
by = {n['@id']: n for n in voc}
def ids(x):
    if x is None: return []
    if isinstance(x, dict): return [x['@id']]
    return [i['@id'] for i in x]
def ancestors(t):
    seen=set(); st=[t]
    while st:
        c=st.pop()
        if c in seen: continue
        seen.add(c)
        n=by.get(c)
        if n: st += ids(n.get('rdfs:subClassOf'))
    return seen
def domain_ok(prop, typ):
    n = by.get('schema:'+prop)
    if not n or n.get('@type')!='rdf:Property': return None
    dom = ids(n.get('schema:domainIncludes'))
    return any(d in ancestors('schema:'+typ) for d in dom)
class P(HTMLParser):
    def __init__(s): super().__init__(); s.ld=[]; s.on=False; s.buf=''
    def handle_starttag(s,t,a):
        if t=='script' and dict(a).get('type')=='application/ld+json': s.on=True; s.buf=''
    def handle_endtag(s,t):
        if t=='script' and s.on: s.on=False; s.ld.append(s.buf)
    def handle_data(s,d):
        if s.on: s.buf+=d
errors=[]; counts={}
def check(node, path, url):
    if isinstance(node,list):
        for i,x in enumerate(node): check(x,path,url)
        return
    if not isinstance(node,dict): return
    t=node.get('@type')
    if t is None:
        return
    types=[t] if isinstance(t,str) else t
    for ty in types:
        if by.get('schema:'+ty,{}).get('@type')!='rdfs:Class': errors.append((url,path,f'unknown type {ty}'))
    counts[types[0]]=counts.get(types[0],0)+1
    for k,v in node.items():
        if k.startswith('@'): continue
        ok=[domain_ok(k,ty) for ty in types]
        if all(o is None for o in ok): errors.append((url,path,f'{types[0]}: unknown property {k}'))
        elif not any(o for o in ok if o is not None): errors.append((url,path,f'{types[0]}: property {k} not valid on this type'))
        if isinstance(v,(dict,list)): check(v,path+'.'+k,url)
REQ={'BlogPosting':['headline','image','datePublished','author'],'FAQPage':['mainEntity'],'BreadcrumbList':['itemListElement'],'ListItem':['position','name','item'],'Question':['name','acceptedAnswer'],'Answer':['text'],'Organization':['name','url','logo','sameAs'],'WebSite':['name','url'],'MobileApplication':['name','operatingSystem','applicationCategory']}
def req(node,url,path='',top=True):
    if isinstance(node,list):
        for x in node: req(x,url,path,top)
        return
    if not isinstance(node,dict): return
    t=node.get('@type'); 
    if isinstance(t,str):
        need = REQ.get(t,[]) if top or t != 'Organization' else ['name']
        for r in need:
            if r not in node and '@id' not in node: errors.append((url,path,f'{t}: missing {r}'))
    for v in node.values():
        if isinstance(v,(dict,list)): req(v,url,path,False)
base=sys.argv[1]
n_pages=0; n_blocks=0
for path in open(sys.argv[2]).read().split():
    html=urllib.request.urlopen(base+path,timeout=30).read().decode()
    p=P(); p.feed(html); n_pages+=1
    for b in p.ld:
        n_blocks+=1
        try: d=json.loads(b)
        except Exception as e: errors.append((path,'','JSON parse: '+str(e))); continue
        for d1 in (d if isinstance(d,list) else [d]):
            if d1.get('@context')!='https://schema.org': errors.append((path,'','@context is not https://schema.org'))
            check(d1,'',path); req(d1,path)
print('pages',n_pages,'blocks',n_blocks,'node types',json.dumps(counts))
print('errors',len(errors))
for e in errors[:40]: print(e)
