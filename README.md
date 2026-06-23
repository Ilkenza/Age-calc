# Age Calculator

A small website that calculates **exactly how many years, months and days old you are** from your date of birth. It also includes a landing page (hero, features, FAQ) around the calculator itself.

## Features

- ⚡ Instant result — everything is calculated locally in the browser (vanilla JavaScript)
- 🎯 Precise to the day — accounts for leap years and the varying number of days per month
- 🛡️ Validation with clear, per-field error messages:
  - empty field
  - day out of range (1–31)
  - month out of range (1–12)
  - year in the future or before 1900
  - non-existent date (e.g. `Apr 31` or `Feb 29` in a non-leap year)
  - date of birth in the future
- 🎂 Next birthday — days remaining and the weekday it falls on
- 📊 Extra stats — total months, weeks, days and hours lived
- ✨ UX niceties — digit-only inputs, auto-advance between fields, backspace to previous field, count-up number animations, reset button
- 🔒 Private — no server, no database, no tracking

## Running it

No build step. Just open `index.html` in a browser.

Optionally, a local server:

```bash
# Python
python -m http.server 8000

# or Node
npx serve
```

Then open `http://localhost:8000`.

## Structure

```
Age calculator/
├── index.html    # markup: navbar, hero, calculator, features, FAQ, footer
├── styles.css    # design (dark plum "sunset" theme, coral→pink accent, Montserrat)
└── script.js     # age calculation + input validation
```

## How the calculation works

The difference is computed like you would on paper: days, months and years are subtracted. If the current day is smaller than the birth day, days are "borrowed" from the previous month; the same applies to months from the year. This yields exact years/months/days instead of a rounded result.
