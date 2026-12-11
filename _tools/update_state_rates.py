#!/usr/bin/env python3
"""Fetch the Tax Foundation state income tax table, parse it, validate it, update _data/state-rates.json and rebuild the JS.
Usage:
  python3 _tools/update_state_rates.py --year auto          # normal run (also used by the monthly GitHub Action)
  python3 _tools/update_state_rates.py --year 2027 --html saved_page.html   # parse a saved copy of the page
  add --check to see the report without writing anything.
Safety: the script never publishes blindly. It fails loudly if the table layout changes, refuses suspicious results,
and writes a report (_tools/last-report.md) listing every rate that changed so a person can review it."""
import argparse,datetime,json,os,re,subprocess,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import check_rates
NAMES={'Alabama':'AL','Alaska':'AK','Arizona':'AZ','Arkansas':'AR','California':'CA','Colorado':'CO','Connecticut':'CT','Delaware':'DE','Florida':'FL','Georgia':'GA','Hawaii':'HI','Idaho':'ID','Illinois':'IL','Indiana':'IN','Iowa':'IA','Kansas':'KS','Kentucky':'KY','Louisiana':'LA','Maine':'ME','Maryland':'MD','Massachusetts':'MA','Michigan':'MI','Minnesota':'MN','Mississippi':'MS','Missouri':'MO','Montana':'MT','Nebraska':'NE','Nevada':'NV','New Hampshire':'NH','New Jersey':'NJ','New Mexico':'NM','New York':'NY','North Carolina':'NC','North Dakota':'ND','Ohio':'OH','Oklahoma':'OK','Oregon':'OR','Pennsylvania':'PA','Rhode Island':'RI','South Carolina':'SC','South Dakota':'SD','Tennessee':'TN','Texas':'TX','Utah':'UT','Vermont':'VT','Virginia':'VA','Washington':'WA','West Virginia':'WV','Wisconsin':'WI','Wyoming':'WY','District of Columbia':'DC'}
ALIASES={'Washington DC':'District of Columbia','Washington D.C.':'District of Columbia','Washington, D.C.':'District of Columbia','D.C.':'District of Columbia'}
URLS=['https://taxfoundation.org/data/all/state/state-income-tax-rates-{y}/','https://taxfoundation.org/data/all/state/state-income-tax-rates/']
def num(x):
    x=float(x); return int(x) if x==int(x) else x
def money(c):
    m=re.search(r'\$?\s*([\d,]+(?:\.\d+)?)',c or ''); return num(m.group(1).replace(',','')) if m and re.search(r'\d',c) else None
def rate(c):
    c=(c or '').strip(); m=re.match(r'^(\d+(?:\.\d+)?)\s*%',c)
    if m: return num(m.group(1))
    return 'none' if c.lower().startswith('none') else ('cg' if 'capital' in c.lower() else None)
def clean(name): return re.sub(r'^[\-\u2013\u2014\u2022\s]+','',re.sub(r'\s*\(.*$','',name.strip())).strip()
def cell_kind(c):
    c=(c or '').strip().lower()
    if re.match(r'^n\.?a\.?$',c) or c in ('','-','\u2014'): return None
    v=money(c); 
    if v is None: return None
    return ('cr',v) if 'credit' in c else ('d',v)
def parse(html):
    from bs4 import BeautifulSoup
    soup=BeautifulSoup(html,'html.parser'); table=None
    for t in soup.find_all('table'):
        tx=t.get_text(' ')
        if 'Single' in tx and 'Married' in tx and 'Alabama' in tx: table=t; break
    if table is None: raise SystemExit('ERROR: could not find the rates table. The page layout may have changed.')
    groups={}; order=[]
    for tr in table.find_all('tr'):
        cells=[c.get_text(' ',strip=True) for c in tr.find_all(['td','th'])]
        if not cells: continue
        nm=clean(cells[0]).rstrip('*').strip(); nm=ALIASES.get(nm,nm)
        if nm not in NAMES: continue
        if len(cells)!=12: raise SystemExit('ERROR: row for %s has %d columns, expected 12. The table layout changed; update the parser.'%(nm,len(cells)))
        if nm not in groups: groups[nm]=[]; order.append(nm)
        groups[nm].append(cells)
    missing=set(NAMES)-set(groups)
    if missing: raise SystemExit('ERROR: missing jurisdictions in the table: %s'%sorted(missing))
    out={}
    for nm in order:
        rows=groups[nm]; rec={'n':nm}; s=[];m=[]
        for r in rows:
            a,t=rate(r[1]),money(r[3]); 
            if isinstance(a,(int,float)) and t is not None: s.append([t,a])
            a,t=rate(r[4]),money(r[6])
            if isinstance(a,(int,float)) and t is not None: m.append([t,a])
        for lst in (s,m):
            if lst and lst[0][0]>0: lst.insert(0,[0,0])
        if s:
            rec['s']=s
            if m and m!=s: rec['m']=m
        f=rows[0]; sd=[cell_kind(f[7]),cell_kind(f[8])]; pe=[cell_kind(f[9]),cell_kind(f[10])]; cr=None
        for tag,pair in (('sd',sd),('pe',pe)):
            if all(p and p[0]=='d' for p in pair): rec[tag]=[pair[0][1],pair[1][1]]
            elif all(p and p[0]=='cr' for p in pair):
                if cr: print('  note: %s has two credit columns, keeping the first'%nm)
                else: cr=[pair[0][1],pair[1][1]]
        if cr: rec['cr']=cr
        out[NAMES[nm]]=rec
    return out
def page_year(text):
    for pat in (r'State Individual Income Tax Rates and Brackets,?\s*(?:as of [A-Za-z]+ \d{1,2},\s*)?(20\d\d)',r'(20\d\d)\s+State Income Tax Rates and Brackets'):
        m=re.search(pat,text)
        if m: return int(m.group(1))
    return None
def fetch(year):
    import requests
    for u in URLS:
        url=u.format(y=year)
        r=requests.get(url,headers={'User-Agent':'Mozilla/5.0 (Calquto rate checker)'},timeout=60)
        if r.status_code==200 and 'Alabama' in r.text: return r.text,url,(year if '{y}' in u else page_year(r.text))
    return None,None,None
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--year',default='auto'); ap.add_argument('--html'); ap.add_argument('--check',action='store_true'); ap.add_argument('--force',action='store_true'); a=ap.parse_args()
    path=os.path.join(ROOT,'_data/state-rates.json'); cur=json.load(open(path,encoding='utf8')); now=datetime.date.today()
    if a.html: html=open(a.html,encoding='utf8').read(); year=int(a.year) if a.year!='auto' else cur['meta']['year']; url=a.html
    else:
        years=[now.year+1,now.year] if a.year=='auto' else [int(a.year)]
        html=None
        for y in years:
            html,url,fy=fetch(y)
            if html and fy: year=fy; break
        if not html: print('No newer published table found for %s. Nothing to do.'%years); return 0
    if year<cur['meta']['year']: print('Source is for %s which is older than current data (%s). Nothing to do.'%(year,cur['meta']['year'])); return 0
    new=parse(html); ov=json.load(open(os.path.join(ROOT,'_tools/state-overrides.json'),encoding='utf8')); states={}
    for c,rec in new.items():
        o=ov.get(c,{}); 
        if o.get('ignore_brackets'): rec.pop('s',None); rec.pop('m',None)
        states[c]={**rec,**{k:v for k,v in o.items() if k!='ignore_brackets'}}
    states=dict(sorted(states.items(),key=lambda kv:kv[1]['n']))
    states={c:states[c] for c in sorted(states,key=lambda c:states[c]['n'])}
    nd={'meta':{'year':year,'reviewed':now.strftime('%Y-%m'),'source':'Tax Foundation, State Individual Income Tax Rates and Brackets, %s'%year,'url':url},'states':states}
    errs,warn=check_rates.validate_state(nd)
    changed=[];strip=lambda s:{k:v for k,v in s.items() if k in ('s','m','sd','pe','cr')}
    for c,s in states.items():
        old=cur['states'].get(c,{})
        if strip(s)!=strip(old): changed.append(c)
    lines=['# State income tax rates update','','Source: %s'%url,'Tax year in data: %s -> %s'%(cur['meta']['year'],year),'']
    lines+=['**%d jurisdiction(s) changed** out of %d.'%(len(changed),len(states)),'']
    for c in changed:
        old=strip(cur['states'].get(c,{})); n=strip(states[c]); lines.append('- **%s (%s)**'%(states[c]['n'],c))
        for k in ('s','m','sd','pe','cr'):
            if old.get(k)!=n.get(k): lines.append('  - %s: `%s` -> `%s`'%(k,json.dumps(old.get(k)),json.dumps(n.get(k))))
    lines+=['']+['ERROR: '+e for e in errs]+['Warning: '+w for w in warn]
    lines+=['','Review the changes above against the state revenue department, then merge. The site rebuilds from `_data/state-rates.json`.']
    report='\n'.join(lines); open(os.path.join(ROOT,'_tools/last-report.md'),'w',encoding='utf8').write(report); print(report)
    if errs: print('\nRefusing to write: validation errors.'); return 1
    if len(changed)>25 and not a.force: print('\nRefusing to write: more than 25 states changed, which suggests a parsing problem. Re-run with --force after checking.'); return 1
    if a.check: print('\n--check: nothing written.'); return 0
    if not changed and year==cur['meta']['year']: print('\nNo changes.'); return 0
    json.dump(nd,open(path,'w',encoding='utf8'),indent=1,ensure_ascii=False); subprocess.check_call([sys.executable,os.path.join(ROOT,'_tools/build_rates.py')]); print('\nUpdated. Now review and publish.'); return 0
if __name__=='__main__': sys.exit(main())
