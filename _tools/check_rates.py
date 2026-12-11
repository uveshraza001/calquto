#!/usr/bin/env python3
"""Sanity checks for the rate files. Run before publishing: python3 _tools/check_rates.py
Exit code 1 if anything is wrong. Catches typos (a missing digit, a bracket out of order) that would put a wrong number on every calculator."""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATUSES=('single','married','hoh','mfs')
def validate_federal(d):
    errs=[];warn=[];prev=None
    for y in sorted(d['years'],key=int):
        v=d['years'][y]
        if v.get('status')!='final': warn.append('%s is a draft and is not published'%y); continue
        def holes(x):
            if x is None: return True
            if isinstance(x,dict): return any(holes(i) for i in x.values())
            if isinstance(x,list): return any(holes(i) for i in x)
            return False
        for k in ('std','wageBase','brackets','gains','k401','catch50','catch60','hsa'):
            if v.get(k) is None or holes(v.get(k)): errs.append('%s: %s has missing values. Fill every number from the IRS and SSA sources.'%(y,k))
        if errs: continue
        for s in STATUSES:
            b=v['brackets'].get(s,[])
            if len(b)!=6: errs.append('%s %s: expected 6 bracket thresholds, found %d'%(y,s,len(b)))
            if b!=sorted(b) or len(set(b))!=len(b): errs.append('%s %s: thresholds are not strictly increasing'%(y,s))
            if not v['std'].get(s): errs.append('%s: missing standard deduction for %s'%(y,s))
        if v['std']['married']!=2*v['std']['single']: warn.append('%s: married standard deduction is not exactly twice single (check)'%y)
        if prev:
            def chg(a,b,label,lo=0,hi=.10):
                r=b/a-1
                if not(lo<=r<=hi): warn.append('%s: %s changed %.1f%% from the prior year (expected %d%% to %d%%), please verify'%(y,label,r*100,lo*100,hi*100))
            chg(prev['std']['single'],v['std']['single'],'single standard deduction',0,.08)
            chg(prev['wageBase'],v['wageBase'],'Social Security wage base',0,.10)
            chg(prev['k401'],v['k401'],'401(k) limit',0,.10)
            for s in STATUSES: chg(prev['brackets'][s][0],v['brackets'][s][0],'%s first bracket'%s,0,.08)
        prev=v
    return errs,warn
def validate_state(d):
    errs=[];warn=[];S=d['states']
    if len(S)!=51: errs.append('expected 51 jurisdictions (50 states + DC), found %d'%len(S))
    for c,s in S.items():
        for key in ('s','m'):
            b=s.get(key)
            if not b: continue
            th=[x[0] for x in b]; rt=[x[1] for x in b]
            if th[0]!=0: errs.append('%s %s: first bracket must start at 0'%(c,key))
            if th!=sorted(th) or len(set(th))!=len(th): errs.append('%s %s: thresholds not strictly increasing'%(c,key))
            if rt!=sorted(rt): warn.append('%s %s: rates are not rising (check)'%(c,key))
            if max(rt)>15 or min(rt)<0: errs.append('%s %s: rate outside 0-15%%'%(c,key))
        for key in ('sd','pe','cr'):
            if key in s and (len(s[key])!=2 or min(s[key])<0): errs.append('%s: bad %s'%(c,key))
    return errs,warn
if __name__=='__main__':
    bad=0
    for name,fn in (('federal-rates.json',validate_federal),('state-rates.json',validate_state)):
        d=json.load(open(os.path.join(ROOT,'_data',name),encoding='utf8')); e,w=fn(d)
        print('%s: %d error(s), %d warning(s)'%(name,len(e),len(w)))
        for x in e: print('  ERROR',x)
        for x in w: print('  warn ',x)
        bad+=len(e)
    sys.exit(1 if bad else 0)
