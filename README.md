# Gas Stash

A super simple app that tells you, in one glance, if a delivery offer is worth it after gas, and whether you're making or losing money each day.

It runs in the browser on your **phone** and your **laptop**, works **offline**, and can be installed like an app. Your numbers are saved **on your device only**. It is not linked to any delivery company.

## How it works

1. Type the **pay** and the **miles** in the two big boxes.
2. It turns **green (GOOD)** or **red (NOT WORTH IT)** right away, as you type. No extra tap.
   - Big number: **what you keep after gas**.
   - Under it: pay per mile and the gas cost.
3. Tap **Log it** (or press Enter) to add the trip to today's total. This part is optional.

**Today** shows what you kept after gas, big and **green if you made money** or **red if you lost money**. Tap ✕ on a trip to delete it. **Past days** lists each earlier day's total in green or red.

### The math

- Gas cost = miles ÷ your MPG × gas price
- You keep = pay − gas cost
- Green when the offer pays at least your **$ per mile target** and you still keep money after gas.

### Settings (set once)

Tap **⚙** at the top right:

- **Your car's MPG** (starts at 25)
- **Gas price** per gallon (starts at $3.00)
- **$ per mile target** (starts at **$2.00 a mile**, a common starting rule; change it to your own number)
- Set MPG to **0** if you deliver by bike (no gas).
- **Delete all trips** wipes your saved history.

## Open the app

### Option A: a web link for your phone and laptop (GitHub Pages)

This gives you a link like `https://asav-collab.github.io/gas-stash/` that works on both.

1. On GitHub, open this repository and go to **Settings > General**, scroll to **Danger Zone**, and **Change visibility** to **Public** (free GitHub Pages needs a public repo).
2. Go to **Settings > Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and **/ (root)**, and press **Save**.

After a minute or two the link works.

**Install it:** open the link in Chrome, then tap the menu (⋮) > **Add to Home screen** / **Install app**. On iPhone use Safari > Share > **Add to Home Screen**.

### Option B: on your laptop with no setup

Download the repo (**Code > Download ZIP**), unzip it, and double-click `index.html`. It works right away, and saves your trips in that browser.

## For developers

No build step. Plain HTML, CSS and JavaScript.

- `index.html` - the page
- `styles.css` - the look (dark theme, big text)
- `js/calc.js` - the math (gas, kept, per mile, day totals)
- `js/app.js` - the screen and saving
- `sw.js` - offline copy (bump `VERSION` when you change files)

Run the tests with `npm test` (Node 18+).
