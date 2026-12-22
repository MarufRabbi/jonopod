# Simulation rules

The deterministic game starts in April 2027, corresponding to Boishakh 1434. Turns represent whole Bangla months. The Gregorian month shown contains the start of each Bangla month. This convention avoids implying an exact daily calendar or lunar festival dates.

## Units and scores

Money uses crore taka. Population uses lakh people, where 1 lakh is 100,000. The simulation has five district accounts. The reported population sums these accounts and public trust is the unweighted average. Each social indicator is an integer between 0 and 100. Employment measures access to work. Connectivity represents transport and handling capacity. Environment represents water and ecological resilience. Culture represents continuity of local practices and paid participation. Wellbeing combines health and access to education. Public trust represents confidence in decisions. Display percentages are normalized game scores. None are statistics about actual residents.

## Monthly sequence

1. Projects and decisions deduct one-time costs immediately. Each district can build one project at a time and complete each type once. A decision schedules its second effect two turns later.
2. Closing a month settles forecast income less upkeep and active policies. District service costs start at 12 each, with another 1 per completed project. A deficit exhausts the treasury, suspends policies and reduces trust by 5 in all five districts.
3. The date advances. Completed work and follow-ups change the district scores. Log entries give the selected option, story outcome, project, weather or milestone.
4. The previous shipment changes local conditions. Every third turn a load of 60 or more adds 1 employment at origin and 1 wellbeing at destination. A load under 32 reduces destination trust by 1. Subsidized heavy freight wears down environmental resilience.
5. Weather for the coming month is sampled once per district using a 32-bit linear congruential generator seeded at 1434. A disruption reduces trust and can reduce wellbeing. The risk combines a fictional district baseline, a six-season adjustment, Rajshahi summer heat, environment and an optional protection policy. It is bounded at 3–88 percent. Community grants add trust and cultural participation. Sustained wellbeing can add employment. Poor environmental conditions drain wellbeing.
6. Population is multiplied by 1 + (employment + wellbeing − 102) / 24000 and rounded to 0.001 lakh. This abstracts growth and migration into a single local pressure estimate. There is no national demographic forecast.
7. When the previous story has been resolved, a new story becomes available on an even turn. All 15 stories recur in order. At most one eligible campaign objective pays Tk 30 crore per month. The freight objective uses the month just settled. The other scores use the updated values after weather and local effects. Play can continue beyond chapter eight.

## Freight economics

Each playable district ships to one other. A destination switch costs 8. Potential output starts at 12 plus 54% of employment and 16% of wellbeing, plus season and storage adjustments. Handling capacity starts at 53% of the sum of both endpoints’ connectivity. Weather subtracts 18 at origin and 12 at destination. Monsoon subtracts another 7. Freight subsidies add 12.

The load is the lower of output and capacity, rounded and bounded to 4–100. The sender earns a fifth of the load rounded to the nearest crore minus a stylized distance fee, with at least 1 crore earned. The recipient earns one crore for every full 13 units received. Distance fees are the ceiling of atlas distance divided by 240. Curves illustrate connections and are schematic. Local base income is the rounded sum of jobs, wellbeing and culture divided by 22.

One of the other 59 districts can hold Dhaka’s supply contract. Reviewing terms is free. Signing or replacing the contract costs 12. Seasonal goods earn 7 during peak months and 3 outside the peak. Year-round goods earn 4. Product lists and delivery periods live in docs/data.js and docs/places.js. These are simplified assumptions for play.

## Balancing notes

Starting cash is 300 and the initial monthly surplus is 47. Early investments can be concentrated or spread across districts. Transport and cooperatives can put pressure on the environment. The budget becomes easier over a long campaign. No real policy conclusion follows from a game run. Play speed only schedules the same monthly transition. The source of truth is docs/engine.js.
