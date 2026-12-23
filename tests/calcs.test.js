// Hand-worked expectations for every calculator. Run: node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const { compute } = require("../site/assets/calcs.js");
const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test("etsy-fee: $25 item + $5 shipping, US rates, no offsite ads", () => {
  const r = compute("etsy-fee", { price: 25, shipping_charged: 5, item_cost: 6, ship_cost: 4.5, txn_pct: 6.5, proc_pct: 3, proc_fixed: 0.25, listing_fee: 0.2, offsite_pct: 0, target_margin: 40 });
  near(r.fees, 3.30); near(r.profit, 16.20); near(r.margin, 0.54, 0.0001);
  near(r.break_even_price, 7.10); near(r.target_price, 16.68);
});
test("etsy-fee: offsite ads 15% and the $100 cap", () => {
  near(compute("etsy-fee", { price: 25, shipping_charged: 5, item_cost: 6, ship_cost: 4.5, txn_pct: 6.5, proc_pct: 3, proc_fixed: 0.25, listing_fee: 0.2, offsite_pct: 15 }).profit, 11.70);
  const big = compute("etsy-fee", { price: 1000, shipping_charged: 0, item_cost: 0, ship_cost: 0, txn_pct: 0, proc_pct: 0, proc_fixed: 0, listing_fee: 0, offsite_pct: 15 });
  near(big.fees, 100);
});
test("cleaning-price", () => {
  const r = compute("cleaning-price", { hours: 3, pay: 30, supplies: 8, miles: 12, mileage_rate: 0.725, other: 0, margin: 20, card_fee: 2.9, sqft: 1800 });
  near(r.cost, 106.70); near(r.price, 138.39); assert.strictEqual(r.rounded, 140); near(r.profit, 29.24); near(r.hourly, 39.75); near(r.per_sqft, 0.0778, 0.0001);
});
test("cake-price", () => {
  const r = compute("cake-price", { ingredients: 12, packaging: 3, hours: 2.5, wage: 20, overhead: 2, margin: 30, card_fee: 2.9, servings: 12 });
  near(r.cost, 67); near(r.price, 99.85); assert.strictEqual(r.rounded, 100); near(r.profit, 30.10); near(r.per_serving, 8.33);
});
test("pet-rate", () => {
  const r = compute("pet-rate", { minutes: 30, travel_minutes: 10, pay: 25, supplies: 0.5, miles: 3, mileage_rate: 0.725, margin: 15, app_fee: 0, visits: 10 });
  near(r.cost, 19.34); near(r.price, 22.76); assert.strictEqual(r.rounded, 23); near(r.weekly_gross, 230); near(r.weekly_keep, 203.25); near(r.hourly, 30.49);
});
test("reseller-profit", () => {
  const r = compute("reseller-profit", { sale_price: 45, shipping_charged: 0, item_cost: 8, fee_pct: 13.25, fee_fixed: 0.4, ship_cost: 0, other: 0, target_margin: 50 });
  near(r.fees, 6.36); near(r.profit, 30.64); near(r.roi, 3.83); near(r.margin, 0.681, 0.001); near(r.break_even, 9.68); near(r.target_price, 22.86);
});
test("freelance-rate", () => {
  const r = compute("freelance-rate", { take_home: 60000, expenses: 6000, tax_pct: 25, billable_hours: 25, weeks_off: 6 });
  near(r.revenue, 86000); assert.strictEqual(r.billable, 1150); near(r.rate, 74.78); assert.strictEqual(r.rounded, 75); assert.strictEqual(r.day_rate, 600); near(r.monthly, 7166.67);
});
test("driver-earnings", () => {
  const r = compute("driver-earnings", { earnings: 250, hours: 12, miles: 280, gas_price: 3.5, mpg: 28, wear_per_mile: 0.1, other: 0, mileage_rate: 0.725 });
  near(r.car_cost, 63); near(r.net, 187); near(r.gross_hourly, 20.83); near(r.net_hourly, 15.58); near(r.per_mile, 0.89); near(r.deduction, 203);
});
test("photo-session", () => {
  const r = compute("photo-session", { shoot_hours: 1, edit_hours: 3, admin_hours: 1, miles: 20, mileage_rate: 0.725, costs: 8, hourly: 50, margin: 30, card_fee: 2.9 });
  near(r.cost, 272.5); near(r.price, 406.11); assert.strictEqual(r.rounded, 410); near(r.hourly_real, 75.12);
});
test("salon-price", () => {
  const r = compute("salon-price", { minutes: 90, product: 18, rent_week: 275, hours_week: 32, pay: 45, margin: 25, card_fee: 2.6 });
  near(r.rent_per_hour, 8.59); near(r.cost, 98.39); near(r.price, 135.90); assert.strictEqual(r.rounded, 140); near(r.profit, 37.97);
});
test("markup-margin: $20 cost, $30 price, 40% target margin, 50% target markup", () => {
  // profit = 30 − 20 = 10; markup = 10 ÷ 20 = 50%; margin = 10 ÷ 30 = 33.33%
  // price for 40% margin = 20 ÷ (1 − 0.40) = 33.33; that markup = 0.40 ÷ 0.60 = 66.67%
  // price for 50% markup = 20 × 1.50 = 30; that margin = 0.50 ÷ 1.50 = 33.33%
  const r = compute("markup-margin", { cost: 20, price: 30, target_margin: 40, target_markup: 50 });
  near(r.profit, 10); near(r.markup, 0.5, 0.0001); near(r.margin, 0.3333, 0.0001);
  near(r.price_for_margin, 33.33); near(r.markup_for_margin, 0.6667, 0.0001);
  near(r.price_for_markup, 30); near(r.margin_for_markup, 0.3333, 0.0001);
});
test("markup-margin: $12 cost, $15 price, 25% both ways", () => {
  // profit = 15 − 12 = 3; markup = 3 ÷ 12 = 25%; margin = 3 ÷ 15 = 20%
  // price for 25% margin = 12 ÷ 0.75 = 16; markup = 0.25 ÷ 0.75 = 33.33%
  // price for 25% markup = 12 × 1.25 = 15; margin = 0.25 ÷ 1.25 = 20%
  const r = compute("markup-margin", { cost: 12, price: 15, target_margin: 25, target_markup: 25 });
  near(r.profit, 3); near(r.markup, 0.25, 0.0001); near(r.margin, 0.2, 0.0001);
  near(r.price_for_margin, 16); near(r.markup_for_margin, 0.3333, 0.0001);
  near(r.price_for_markup, 15); near(r.margin_for_markup, 0.2, 0.0001);
});
test("markup-margin guards: 100% margin, zero or negative cost give NaN", () => {
  const r = compute("markup-margin", { cost: 0, price: 10, target_margin: 100, target_markup: -100 });
  assert.ok(Number.isNaN(r.markup)); assert.ok(Number.isNaN(r.price_for_margin)); assert.ok(Number.isNaN(r.markup_for_margin));
  assert.ok(Number.isNaN(r.price_for_markup)); assert.ok(Number.isNaN(r.margin_for_markup));
  near(r.margin, 1, 0.0001); // 10 − 0 = 10; 10 ÷ 10 = 100%
  const neg = compute("markup-margin", { cost: -5, price: 10, target_margin: 30, target_markup: 30 });
  assert.ok(Number.isNaN(neg.profit)); assert.ok(Number.isNaN(neg.price_for_margin)); assert.ok(Number.isNaN(neg.price_for_markup));
});
test("break-even: $3,000 fixed, $50 price, $20 cost, no card fee", () => {
  // contribution = 50 × (1 − 0) − 20 = 30; ratio = 30 ÷ 50 = 60%
  // units = 3000 ÷ 30 = 100; revenue = 100 × 50 = 5,000; per day = 100 ÷ 25 = 4
  // target units = (3000 + 1500) ÷ 30 = 150; revenue = 150 × 50 = 7,500
  const r = compute("break-even", { fixed_costs: 3000, price: 50, var_cost: 20, card_fee: 0, target_profit: 1500, days: 25 });
  near(r.contribution, 30); near(r.cm_ratio, 0.6, 0.0001); assert.strictEqual(r.units, 100); near(r.revenue, 5000);
  near(r.per_day, 4); assert.strictEqual(r.target_units, 150); near(r.target_revenue, 7500);
});
test("break-even: $2,000 fixed, $25 price, $10 cost, 3% card fee (rounds up)", () => {
  // contribution = 25 − 25 × 0.03 − 10 = 25 − 0.75 − 10 = 14.25; ratio = 14.25 ÷ 25 = 57%
  // units = 2000 ÷ 14.25 = 140.35 → 141; revenue = 141 × 25 = 3,525; per day = 141 ÷ 26 = 5.42
  // target units = 3000 ÷ 14.25 = 210.53 → 211; revenue = 211 × 25 = 5,275
  const r = compute("break-even", { fixed_costs: 2000, price: 25, var_cost: 10, card_fee: 3, target_profit: 1000, days: 26 });
  near(r.contribution, 14.25); near(r.cm_ratio, 0.57, 0.0001); assert.strictEqual(r.units, 141); near(r.revenue, 3525);
  near(r.per_day, 5.42); assert.strictEqual(r.target_units, 211); near(r.target_revenue, 5275);
});
test("break-even guards: price at or below cost, zero price give NaN; exact division doesn't round up", () => {
  const loss = compute("break-even", { fixed_costs: 1000, price: 10, var_cost: 10, card_fee: 0, target_profit: 0, days: 30 });
  assert.ok(Number.isNaN(loss.units)); assert.ok(Number.isNaN(loss.revenue)); assert.ok(Number.isNaN(loss.contribution));
  assert.ok(Number.isNaN(compute("break-even", { fixed_costs: 1000, price: 0, var_cost: 0 }).units));
  // 700 ÷ (25 − 1 − 10 = 14) = exactly 50 units, not 51
  assert.strictEqual(compute("break-even", { fixed_costs: 700, price: 25, var_cost: 10, card_fee: 4, target_profit: 0, days: 0 }).units, 50);
});
test("cookie-price: 24 drop cookies, 1.5 hrs at $20, 25% margin, 2.9% card fee", () => {
  // dozens = 24 ÷ 12 = 2; batch cost = 9 + 1.5 × 20 + 1.5 + 2.50 × 2 = 9 + 30 + 1.5 + 5 = 45.50
  // cost per dozen = 45.50 ÷ 2 = 22.75; per cookie = 22.75 ÷ 12 = 1.8958
  // price = 22.75 ÷ (1 − 0.25 − 0.029 = 0.721) = 31.553 → rounded up to 32; per cookie = 32 ÷ 12 = 2.6667
  // profit per dozen = 32 × 0.971 − 22.75 = 31.072 − 22.75 = 8.322
  // real hourly = (32 × 0.971 × 2 − 9 − 5 − 1.5) ÷ 1.5 = (62.144 − 15.5) ÷ 1.5 = 31.096
  const r = compute("cookie-price", { batch_cookies: 24, ingredients: 9, packaging_dozen: 2.5, hours: 1.5, wage: 20, overhead: 1.5, margin: 25, card_fee: 2.9 });
  near(r.cost_batch, 45.5); near(r.cost_dozen, 22.75); near(r.cost_cookie, 1.8958, 0.0001); near(r.price, 31.55);
  assert.strictEqual(r.rounded, 32); near(r.per_cookie, 2.67); near(r.profit, 8.32); near(r.hourly_real, 31.10);
});
test("cookie-price: 36 decorated cookies, 6 hrs at $18, 30% margin, cash", () => {
  // dozens = 3; batch cost = 15 + 6 × 18 + 3 + 4 × 3 = 15 + 108 + 3 + 12 = 138; per dozen = 138 ÷ 3 = 46
  // price = 46 ÷ 0.70 = 65.714 → 66; per cookie = 66 ÷ 12 = 5.50; profit = 66 − 46 = 20
  // real hourly = (66 × 3 − 15 − 12 − 3) ÷ 6 = (198 − 30) ÷ 6 = 28
  const r = compute("cookie-price", { batch_cookies: 36, ingredients: 15, packaging_dozen: 4, hours: 6, wage: 18, overhead: 3, margin: 30, card_fee: 0 });
  near(r.cost_batch, 138); near(r.cost_dozen, 46); near(r.price, 65.71); assert.strictEqual(r.rounded, 66);
  near(r.per_cookie, 5.5); near(r.profit, 20); near(r.hourly_real, 28);
});
test("cookie-price guards: zero cookies, negative cost, impossible margin give NaN", () => {
  const base = { batch_cookies: 24, ingredients: 9, packaging_dozen: 2.5, hours: 1.5, wage: 20, overhead: 1.5, margin: 25, card_fee: 2.9 };
  assert.ok(Number.isNaN(compute("cookie-price", { ...base, batch_cookies: 0 }).rounded));
  assert.ok(Number.isNaN(compute("cookie-price", { ...base, ingredients: -1 }).cost_dozen));
  assert.ok(Number.isNaN(compute("cookie-price", { ...base, margin: 98 }).price));
});
test("guards: impossible margins give NaN instead of a wrong price", () => {
  assert.ok(Number.isNaN(compute("cake-price", { ingredients: 10, margin: 99, card_fee: 5 }).price));
});
