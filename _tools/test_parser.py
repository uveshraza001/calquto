#!/usr/bin/env python3
"""Round-trip test for the state table parser: renders the current data in the layout of the Tax Foundation table
(12 columns, footnote letters in names, "- State" continuation rows, "credit" suffixes, "n.a." cells), parses it back,
and checks that the result equals the data. Run: python3 _tools/test_parser.py
This proves the parsing logic; it cannot prove the live page layout, which is why the updater fails loudly on any surprise."""
import json,os,sys,subprocess,tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(ROOT,'_tools'))
import update_state_rates as U
D=json.load(open(os.path.join(ROOT,'_data/state-rates.json'),encoding='utf8'))['states']
ov=json.load(open(os.path.join(ROOT,'_tools/state-overrides.json'),encoding='utf8'))
def money(v): return '${:,}'.format(v)
def pct(v): return '%.2f%%'%v
def render():
    rows=[]
    for c,s in D.items():
        name=s['n']; S=[b for b in s.get('s',[])]; M=[b for b in s.get('m',s.get('s',[]))]
        if len(S)>1 and S[0]==[0,0]: S=S[1:]
        if len(M)>1 and M[0]==[0,0]: M=M[1:]
        if c=='WA': S=[];M=[]
        def cell(k,i):
            if k=='sd' and 'sd' in s: return money(s['sd'][i])
            if k=='pe' and 'pe' in s: return money(s['pe'][i])
            if k=='pe' and 'cr' in s and c not in ('UT',) and 'sd' in s: return money(s['cr'][i])+' credit'
            if k=='sd' and 'cr' in s and 'sd' not in s: return money(s['cr'][i])+' credit'
            return 'n.a.'
        n=max(len(S),len(M),1)
        for i in range(n):
            r=['<td>%s</td>'%(('<b>%s (a, b)</b>'%name) if i==0 else '- '+name)]
            if c=='WA' and i==0: r+=['<td>Capital gains income only</td>']+['<td></td>']*10
            elif not S: r+=['<td>none</td>','<td></td>','<td></td>','<td>none</td>','<td></td>','<td></td>']+['<td>n.a.</td>']*4+['<td></td>']
            else:
                a=S[i] if i<len(S) else None; b=M[i] if i<len(M) else None
                r+=['<td>%s</td>'%(pct(a[1]) if a else ''),'<td>%s</td>'%('>' if a else ''),'<td>%s</td>'%(money(a[0]) if a else ''),
                    '<td>%s</td>'%(pct(b[1]) if b else ''),'<td>%s</td>'%('>' if b else ''),'<td>%s</td>'%(money(b[0]) if b else '')]
                r+=['<td>%s</td>'%(cell('sd',0) if i==0 else ''),'<td>%s</td>'%(cell('sd',1) if i==0 else ''),'<td>%s</td>'%(cell('pe',0) if i==0 else ''),'<td>%s</td>'%(cell('pe',1) if i==0 else ''),'<td></td>']
            rows.append('<tr>%s</tr>'%''.join(r))
    return '<html><body><table><tr><th>State</th><th>Single (rates)</th><th></th><th></th><th>Married</th><th></th><th></th><th>Std</th><th></th><th>PE</th><th></th><th></th></tr>%s</table></body></html>'%''.join(rows)
def main():
    parsed=U.parse(render()); bad=0
    for c,s in D.items():
        p=parsed[c]; exp={k:v for k,v in s.items() if k in ('n','s','m','sd','pe','cr')}
        if c=='WA': exp={'n':s['n']}
        got={k:v for k,v in p.items()}
        if c=='WA': got={'n':got['n']}
        if c=='UT': got.pop('cr',None)
        if got!=exp: bad+=1; print('MISMATCH',c,'\n  expected',exp,'\n  got     ',got)
    print('parser round-trip: %d/%d jurisdictions match'%(len(D)-bad,len(D)))
    sys.exit(1 if bad else 0)

if __name__=='__main__': main()
