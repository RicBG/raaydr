"""Per page: title, description, canonical, Open Graph, Twitter card, h1 count, heading skips, images without alt, JSON-LD types. Row 9786 part C.
Usage: python3 audit.py http://localhost:3000 paths.txt out.json"""
import sys, json, re, urllib.request
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.title=''; s.in_title=False; s.meta={}; s.canon=None; s.h=[]; s.cur=None; s.imgs=0; s.noalt=0; s.ld=[]; s.in_ld=False; s.ldbuf=''; s.robots=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='title': s.in_title=True
        elif t=='meta':
            k=a.get('name') or a.get('property')
            if k: s.meta[k]=a.get('content','')
        elif t=='link' and a.get('rel')=='canonical': s.canon=a.get('href')
        elif t in('h1','h2','h3','h4'): s.cur=t
        elif t=='img':
            s.imgs+=1
            if a.get('alt') is None: s.noalt+=1
        elif t=='script' and a.get('type')=='application/ld+json': s.in_ld=True; s.ldbuf=''
    def handle_endtag(s,t):
        if t=='title': s.in_title=False
        elif t==s.cur: s.cur=None
        elif t=='script' and s.in_ld:
            s.in_ld=False
            try: s.ld.append(json.loads(s.ldbuf))
            except Exception as e: s.ld.append({'ERR':str(e)})
    def handle_data(s,d):
        if s.in_title: s.title+=d
        if s.in_ld: s.ldbuf+=d
        if s.cur: s.h.append(s.cur)

def types(ld):
    out=[]
    def walk(o):
        if isinstance(o,list):
            for x in o: walk(x)
        elif isinstance(o,dict):
            t=o.get('@type')
            if t: out.append(t if isinstance(t,str) else '/'.join(t))
            for v in o.values():
                if isinstance(v,(dict,list)): walk(v)
    walk(ld); return out

def audit(base,path):
    req=urllib.request.Request(base+path,headers={'User-Agent':'seo-audit'})
    try:
        r=urllib.request.urlopen(req,timeout=30); html=r.read().decode('utf8','replace'); code=r.status
    except Exception as e:
        return {'err':str(e)[:60]}
    p=P(); p.feed(html)
    m=p.meta
    tops=[x for x in types(p.ld) if x in('Organization','WebSite','FAQPage','BlogPosting','Article','BreadcrumbList','MobileApplication','SoftwareApplication','Blog','Question','Person','ItemList','HowTo','WebPage','AboutPage','CollectionPage')]
    skip=lambda l:[x for x in l if x!='Question']
    seen=[]; [seen.append(x) for x in skip(tops) if x not in seen]
    order=[int(x[1]) for x in p.h]
    bad=sum(1 for a,b in zip(order,order[1:]) if b-a>1)
    return {'title':p.title.strip(),'tlen':len(p.title.strip()),'desc':m.get('description',''),'dlen':len(m.get('description','')),'canon':p.canon,
            'ogt':bool(m.get('og:title')),'ogd':bool(m.get('og:description')),'ogi':m.get('og:image'),'ogu':m.get('og:url'),'twc':m.get('twitter:card'),'twi':m.get('twitter:image'),
            'h1':p.h.count('h1'),'skips':bad,'imgs':p.imgs,'noalt':p.noalt,'ld':seen,'robots':m.get('robots')}

if __name__=='__main__':
    base=sys.argv[1]; out={}
    for path in open(sys.argv[2]).read().split():
        out[path]=audit(base,path)
    json.dump(out,open(sys.argv[3],'w'),indent=1)
