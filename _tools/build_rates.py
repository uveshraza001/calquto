#!/usr/bin/env python3
"""Generate js/tax-data.js and js/state-tax-data.js from the JSON files in _data/.
Usage: python3 _tools/build_rates.py
Draft years (status != "final") and any year with missing numbers are skipped with a warning."""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p): return json.load(open(os.path.join(ROOT,p),encoding='utf8'))
def js(o): return json.dumps(o,separators=(',',':'),ensure_ascii=False)
def build_federal():
    d=load('_data/federal-rates.json'); blocks=[]
    for y in sorted(d['years'],key=int):
        v=d['years'][y]
        if v.get('status')!='final': print('  skipping %s (status %s)'%(y,v.get('status'))); continue
        br=','.join('%s:b(%s)'%(s,js(v['brackets'][s])) for s in ('single','married','hoh','mfs'))
        blocks.append(' %s:{std:%s,wageBase:%s,\n  brackets:{%s},\n  gains:%s,k401:%s,catch50:%s,catch60:%s,hsa:%s}'%(y,js(v['std']).replace('"',''),v['wageBase'],br,js(v['gains']).replace('"',''),v['k401'],v['catch50'],v['catch60'],js(v['hsa']).replace('"','')))
    tpl=open(os.path.join(ROOT,'_tools/templates/tax-data.tpl.js'),encoding='utf8').read()
    meta={'reviewed':d['meta']['reviewed']}
    out=tpl.replace('/*YEARS*/','\n'+',\n'.join(blocks)).replace('/*META*/',js(meta))
    open(os.path.join(ROOT,'js/tax-data.js'),'w',encoding='utf8').write(out); print('wrote js/tax-data.js with years',[b.split(':')[0].strip() for b in blocks])
def build_state():
    d=load('_data/state-rates.json')
    tpl=open(os.path.join(ROOT,'_tools/templates/state-tax-data.tpl.js'),encoding='utf8').read()
    out=tpl.replace('/*ST*/',json.dumps(d['states'],separators=(',',':'),ensure_ascii=False)).replace('/*STMETA*/',js({'year':d['meta']['year'],'reviewed':d['meta']['reviewed']}))
    open(os.path.join(ROOT,'js/state-tax-data.js'),'w',encoding='utf8').write(out); print('wrote js/state-tax-data.js for',len(d['states']),'jurisdictions, tax year',d['meta']['year'])
def validate():
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import check_rates
    e1,w1=check_rates.validate_federal(load('_data/federal-rates.json')); e2,w2=check_rates.validate_state(load('_data/state-rates.json'))
    for w in w1+w2: print('  warn ',w)
    if e1+e2:
        for e in e1+e2: print('  ERROR',e)
        sys.exit('Build stopped: fix the errors above. Nothing was written.')
if __name__=='__main__': validate(); build_federal(); build_state()
