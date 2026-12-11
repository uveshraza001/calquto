#!/usr/bin/env python3
"""Exit code 0 = federal data is up to date for the year that matters now. Exit code 3 = an update is due.
From October onward the IRS has published next year's figures, so next year is required. Used by the yearly reminder job."""
import datetime,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open(os.path.join(ROOT,'_data/federal-rates.json'),encoding='utf8'))
now=datetime.date.today(); need=now.year+1 if now.month>=11 else now.year
final=sorted(int(y) for y,v in d['years'].items() if v.get('status')=='final')
if need in final: print('Federal rates are up to date: have %s, need %s.'%(final,need)); sys.exit(0)
print('Federal tax figures for %s are due. Latest final year in the data is %s.\nRun: python3 _tools/add_federal_year.py %s'%(need,final[-1] if final else 'none',need)); sys.exit(3)
