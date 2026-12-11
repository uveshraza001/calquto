# Keeping Calquto's tax rates current

All rates live in two data files. The site's JavaScript is **generated** from them, so nothing else needs editing.

| File | What it holds | How it stays current |
|---|---|---|
| `_data/state-rates.json` | State income tax rates, brackets, deductions, exemptions (50 states + DC) | **Automatic proposal each month.** A GitHub Action fetches the Tax Foundation table, validates it and opens a pull request listing every change. You review and merge. |
| `_data/federal-rates.json` | Federal brackets, standard deductions, capital gains breakpoints, Social Security wage base, 401(k) and HSA limits | **Yearly, about 10 minutes.** A reminder issue opens each November. IRS and SSA publish no data feed, so the numbers are copied in and then machine-checked. |
| `_tools/state-overrides.json` | Per-state notes and special rules (for example Ohio's exemption tiers) | Edit by hand when a state's special rule changes. |

The year a visitor sees switches **by itself** on January 1 (`js/tax-data.js` picks the newest year that has started), so once next year's figures are in the file you do not have to publish on a deadline.

## Every year (federal)
1. `python3 _tools/add_federal_year.py 2028` adds an empty draft year and prints the exact official sources.
2. Fill in the numbers in `_data/federal-rates.json` and set the year's `"status"` to `"final"`.
3. `python3 _tools/check_rates.py` blocks anything missing, out of order or out of line with the prior year.
4. `python3 _tools/build_rates.py` regenerates `js/tax-data.js`. Upload the `js` folder.

## Every month (state), automatic
`.github/workflows/update-rates.yml` runs on the 5th. If rates changed it opens a pull request ("Update state income tax rates") whose description lists each state and the old and new values. Check a couple against the state revenue department, then merge.
Run it by hand any time: `pip install requests beautifulsoup4 && python3 _tools/update_state_rates.py --year auto`
(`--check` shows the report without changing files.)

## Safety built in
* The updater refuses to write if the table layout changes, a state is missing, brackets are out of order, a rate is above 15%, or more than 25 states change at once.
* New figures never go live on their own. A person reviews and merges.
* If a year's figures are missing, calculators fall back to the latest year and show a notice; the state calculator shows its data year.
* `python3 _tools/test_parser.py` proves the parser still reproduces the whole table.

## What is not automatic, and why
Federal figures are not scraped: the IRS publishes them as documents, not data, and a scraper that silently misreads one number would put a wrong tax figure on every calculator. State figures are fetched but never published without review. Local taxes and state payroll premiums are not modeled.

If the site is not hosted from a GitHub repository, skip the workflow and run the scripts yourself (`_tools/update_state_rates.py` monthly, `_tools/add_federal_year.py` each November).
