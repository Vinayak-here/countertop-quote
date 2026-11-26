# Answers

- **Name:** Vinayak Patil
- **Email** (the one you applied with): vinayakvinni16@gmail.com
- **Phone** (optional): 7349587144

A few sentences each is plenty.

## 1. What did you need to research, and how did you do it?

I didn't know how countertop shops price a job, so I looked at public cost guides and fabricator write-ups to learn how a quote is built, not just the final number. What I learned:

- Stone is priced per square foot installed (stone, cutting and installation together). Granite, quartz and marble sit at different price levels.
- Shops bill whole square feet, so the area is rounded up.
- The basic "eased" edge is included. Fancier edge profiles (bevel, bullnose, ogee) cost extra per linear foot, and only on edges you can see. Edges against a wall aren't shaped, so they aren't charged.
- Sink cutouts and rounded corners are charged per piece.
- A standard kitchen counter is 25½" deep (24" cabinet + 1½" overhang).
- On an L or U, the corner square must only be counted once.

Include a link or two.

Sources:
- https://homeguide.com/costs/granite-countertops-cost
- https://slabwise.com/guides/how-to-price-specialty-cutouts-in-stone-countertops


## 2. How did you decide what to charge for, and how?

I followed the way shops itemize a quote, so the customer can see where the total comes from. Every line shows quantity × rate:

| Item | How it's charged | Default rate |
|---|---|---|
| Material (Granite / Quartz / Marble) | per sq ft installed, rounded up | $55 / $65 / $90 |
| Edge profile | per linear foot of exposed edge only | Eased included; Bevel $5, Bullnose $15, Ogee $20 |
| Sink cutout | each | $200 |
| Rounded corner | each | $40 |


How the numbers are worked out:
- **Area:** each shape is turned into its list of corner points, and the area is calculated with the shoelace formula. This works for any outline, so the corner of an L or U is never counted twice. (For a 144" × 96" L that's 38 sq ft, not 43.)
- **Exposed edge:** the code walks around the outline and skips edges that sit on a wall: the back wall always, the left wall for L and U, and the right wall for U.
- **Prices** are mid-range US figures. Every shop's prices differ, so they live on the backend in `appsettings.json` and are served by `GET /api/price-list`. A shop can change prices or add a material without touching the frontend. The frontend does the maths so the price updates instantly while drawing.

The rounded-corner price is my estimate; I couldn't find a published figure.


## 3. How did you use AI? Where did it help, and how did you lead it?


I used Claude as a pair programmer and tutor. I worked in phases and ran, tested and committed each one before moving on:
1. Understanding the starter (how the React app, Vite proxy, .NET API and EF Core fit together)
2. Rectangle drawing and square footage
3. Pricing, with the price list moved to the backend
4. L and U shapes
5. Saving the design

**Where it helped:** explaining the starter codebase quickly, researching how shops price counters, and suggesting the shoelace formula for area.

**How I led it:**
- I kept the scope to what the brief asked for, because I wanted it done well and submitted quickly.
- I decided that prices should come from the backend instead of being hard-coded in the frontend.
- I checked every phase in the browser, with `dotnet test` and `npm run build`. That caught a real bug: the model change hadn't been saved, so EF generated an empty migration. I fixed the model and regenerated the migration.


## 4. What would you ask an industry expert to check or improve this?

- Are my default rates realistic, and does a shop separate material from fabrication/install in a quote?
- Is a minimum job charge normal for small jobs like a bathroom vanity?
- How should backsplash be priced: per linear foot or per square foot?
- What does a rounded corner really cost?
- When does a long run need a seam, and should seams be charged?
- Which mistakes on quotes cost shops the most money, so the app can warn about them?

## 5. What did you leave out, and what would you work on next?


**Left out:** angled legs, bumpouts and freehand shapes (optional in the brief); backsplash; choosing which edges are against a wall (walls are assumed by shape); different depths per leg; seams and slab count; cooktop and faucet cutouts.

**Next:**
1. Let the user click an edge to mark it as against a wall or exposed, instead of assuming.
2. Backsplash and cooktop cutouts as extra quote lines.
3. Slab count and seam warnings for runs longer than a slab (~110–130").
4. A price-list table in the database with an admin page, instead of a config file.
5. Unit tests for the geometry and pricing functions.

## How to run it


Needs the .NET 8 SDK (or newer) and Node 20.19+ or 22.12+. No new packages were added.

In two terminals, from the project folder:

    cd backend/CounterQuote.Api
    dotnet run

    cd frontend
    npm install
    npm run dev

Then open http://localhost:5173. The API applies the new migration on start.

On Windows, if `dotnet tool restore` says a file "came from another computer", run `Get-ChildItem -Recurse -File | Unblock-File` in the project folder.

Docker also works: `docker compose up --build`.

## What we should know to evaluate it

- **Try first:** open a job, switch between Straight, L-shape and U-shape, change the lengths, then change the material, edge, sinks and rounded corners. The drawing and quote update live. Click **Save**, reload the page, and the design is still there. The jobs list shows each job's quote total.
- **Easy to miss:**
  - Prices come from the API (`GET /api/price-list`). Change a rate in `backend/CounterQuote.Api/appsettings.json`, restart the API, and the quote changes with no frontend change.
  - Impossible sizes, like an L leg shorter than the depth, show a warning.
- **Known problems:**
  - Walls are assumed by shape: the back wall always, plus the side walls for L and U.
  - All legs share one depth.
  - Switching shape resets the lengths to defaults.

## Screenshots

- `screenshots/1-l-shape.png`: L-shaped counter
- `screenshots/2-u-shape.png`: U-shaped counter
- `screenshots/3-straight.png`: straight counter
- `screenshots/4-new-job.png`: creating a new job
- `screenshots/5-jobs-list.png`: jobs list with saved quote totals
- `screenshots/6-material-dropdown.png`: materials loaded from the API price list
- `screenshots/7-custom-size.png`: counter redrawn after changing its size
- `screenshots/8-quote.png`: options and the itemized quote
