#!/usr/bin/env python3
"""Start the yearly federal update. Usage: python3 _tools/add_federal_year.py 2028
Adds an empty DRAFT year to _data/federal-rates.json. Fill in every number from the official sources below,
change "status" to "final", then run:  python3 _tools/check_rates.py && python3 _tools/build_rates.py
The checker blocks the build if any number is missing or looks out of line with the prior year.
We deliberately do not guess or auto-inflate figures: a wrong tax number would appear on every calculator."""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
y=sys.argv[1] if len(sys.argv)>1 else None
if not y or not y.isdigit(): sys.exit('Usage: python3 _tools/add_federal_year.py 2028')
p=os.path.join(ROOT,'_data/federal-rates.json'); d=json.load(open(p,encoding='utf8'))
if y in d['years']: sys.exit('%s already exists in federal-rates.json'%y)
S=('single','married','hoh','mfs')
d['years'][y]={'status':'draft','std':{s:None for s in S},'wageBase':None,'brackets':{s:[None]*6 for s in S},'gains':{s:[None,None] for s in S},'k401':None,'catch50':None,'catch60':None,'hsa':{'self':None,'family':None}}
json.dump(d,open(p,'w',encoding='utf8'),indent=1)
print('Added draft year %s. Fill these from the sources, in order:\n'%y)
print(' 1. Brackets (6 thresholds per status), standard deduction, long-term capital gains breakpoints (0%/15% and 15%/20% limits):')
print('    IRS Revenue Procedure with the yearly inflation adjustments, published each October or November.')
print('    Search: "IRS releases tax inflation adjustments for tax year %s" on irs.gov/newsroom.'%y)
print(' 2. Social Security wage base: Social Security Administration cost-of-living announcement (October), ssa.gov/oact/cola/cbb.html')
print(' 3. 401(k) limit, catch-up limits: IRS notice "401(k) limit increases for %s" (October or November), irs.gov/newsroom.'%y)
print(' 4. HSA limits: IRS Revenue Procedure on HSA limits (usually May of the prior year).')
print(' 5. Update "meta.reviewed" and "meta.sources" at the top of the file.')
print('\nThen set the year\'s "status" to "final" and run: python3 _tools/check_rates.py && python3 _tools/build_rates.py')
