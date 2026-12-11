# State income tax rates update

Source: /tmp/fixture_changed.html
Tax year in data: 2026 -> 2026

**2 jurisdiction(s) changed** out of 51.

- **Colorado (CO)**
  - s: `[[0, 4.4]]` -> `[[0, 4.25]]`
  - m: `null` -> `[[0, 4.4]]`
- **Ohio (OH)**
  - s: `[[0, 0], [26050, 2.75]]` -> `[[0, 0], [26050, 2.5]]`
  - m: `null` -> `[[0, 0], [26050, 2.75]]`


Review the changes above against the state revenue department, then merge. The site rebuilds from `_data/state-rates.json`.