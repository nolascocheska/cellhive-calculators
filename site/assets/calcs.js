/* Cellhive calculators: pure functions (no DOM), shared by the site and the Node tests. */
(function (root) {
  "use strict";
  const pct = (v) => (Number(v) || 0) / 100;
  const n = (v) => Number(v) || 0;
  const ceilTo = (v, step) => (isFinite(v) && v > 0 ? Math.ceil(v / step - 1e-9) * step : NaN);
  const safeDiv = (a, b) => (b ? a / b : NaN);

  const CALCS = {
    // ------------------------------------------------------------ Etsy fees
    "etsy-fee": (i) => {
      const order = n(i.price) + n(i.shipping_charged);
      const rate = pct(i.txn_pct) + pct(i.proc_pct);
      const offsite = Math.min(order * pct(i.offsite_pct), 100); // Etsy caps the Offsite Ads fee at $100 per order
      const fixed = n(i.listing_fee) + n(i.proc_fixed);
      const fees = order * rate + offsite + fixed;
      const profit = order - fees - n(i.item_cost) - n(i.ship_cost);
      const r = rate + pct(i.offsite_pct);
      const breakEvenOrder = (fixed + n(i.item_cost) + n(i.ship_cost)) / (1 - r);
      const targetOrder = (fixed + n(i.item_cost) + n(i.ship_cost)) / (1 - r - pct(i.target_margin));
      return {
        fees, fees_pct: safeDiv(fees, order), profit, margin: safeDiv(profit, order),
        break_even_price: breakEvenOrder - n(i.shipping_charged),
        target_price: 1 - r - pct(i.target_margin) > 0 ? targetOrder - n(i.shipping_charged) : NaN,
      };
    },
    // ------------------------------------------------------------ House cleaning price
    "cleaning-price": (i) => {
      const travel = n(i.miles) * n(i.mileage_rate);
      const cost = n(i.hours) * n(i.pay) + n(i.supplies) + travel + n(i.other);
      const denom = 1 - pct(i.margin) - pct(i.card_fee);
      const price = denom > 0 ? cost / denom : NaN;
      const rounded = ceilTo(price, 5);
      const keep = rounded * (1 - pct(i.card_fee));
      return {
        cost, price, rounded, profit: keep - cost,
        hourly: safeDiv(keep - n(i.supplies) - travel - n(i.other), n(i.hours)),
        per_sqft: n(i.sqft) ? rounded / n(i.sqft) : NaN,
      };
    },
    // ------------------------------------------------------------ Cake price
    "cake-price": (i) => {
      const labor = n(i.hours) * n(i.wage);
      const cost = n(i.ingredients) + n(i.packaging) + labor + n(i.overhead);
      const denom = 1 - pct(i.margin) - pct(i.card_fee);
      const price = denom > 0 ? cost / denom : NaN;
      const rounded = ceilTo(price, 1);
      return {
        labor, cost, price, rounded, profit: rounded * (1 - pct(i.card_fee)) - cost,
        per_serving: n(i.servings) ? rounded / n(i.servings) : NaN,
      };
    },
    // ------------------------------------------------------------ Dog walking / pet sitting rate
    "pet-rate": (i) => {
      const hours = (n(i.minutes) + n(i.travel_minutes)) / 60;
      const travel = n(i.miles) * n(i.mileage_rate);
      const cost = hours * n(i.pay) + n(i.supplies) + travel;
      const denom = 1 - pct(i.margin) - pct(i.app_fee);
      const price = denom > 0 ? cost / denom : NaN;
      const rounded = ceilTo(price, 1);
      const keepPerVisit = rounded * (1 - pct(i.app_fee));
      return {
        cost, price, rounded,
        weekly_gross: rounded * n(i.visits),
        weekly_keep: (keepPerVisit - n(i.supplies) - travel) * n(i.visits),
        hourly: safeDiv(keepPerVisit - n(i.supplies) - travel, hours),
      };
    },
    // ------------------------------------------------------------ Reseller profit
    "reseller-profit": (i) => {
      const order = n(i.sale_price) + n(i.shipping_charged);
      const fees = order * pct(i.fee_pct) + n(i.fee_fixed);
      const costs = n(i.item_cost) + n(i.ship_cost) + n(i.other);
      const profit = order - fees - costs;
      const r = pct(i.fee_pct);
      return {
        fees, profit, roi: safeDiv(profit, n(i.item_cost)), margin: safeDiv(profit, order),
        break_even: r < 1 ? (n(i.fee_fixed) + costs) / (1 - r) - n(i.shipping_charged) : NaN,
        target_price: 1 - r - pct(i.target_margin) > 0 ? (n(i.fee_fixed) + costs) / (1 - r - pct(i.target_margin)) - n(i.shipping_charged) : NaN,
      };
    },
    // ------------------------------------------------------------ Freelance hourly rate
    "freelance-rate": (i) => {
      const tax = pct(i.tax_pct);
      const profitNeeded = tax < 1 ? n(i.take_home) / (1 - tax) : NaN;
      const revenue = profitNeeded + n(i.expenses);
      const weeks = Math.max(0, 52 - n(i.weeks_off));
      const billable = n(i.billable_hours) * weeks;
      const rate = safeDiv(revenue, billable);
      return { revenue, monthly: revenue / 12, billable, rate, rounded: ceilTo(rate, 5), day_rate: ceilTo(rate, 5) * 8 };
    },
    // ------------------------------------------------------------ Rideshare / delivery earnings
    "driver-earnings": (i) => {
      const gas = n(i.mpg) ? (n(i.miles) / n(i.mpg)) * n(i.gas_price) : 0;
      const wear = n(i.miles) * n(i.wear_per_mile);
      const net = n(i.earnings) - gas - wear - n(i.other);
      return {
        gross_hourly: safeDiv(n(i.earnings), n(i.hours)), net, net_hourly: safeDiv(net, n(i.hours)),
        per_mile: safeDiv(n(i.earnings), n(i.miles)), car_cost: gas + wear, deduction: n(i.miles) * n(i.mileage_rate),
      };
    },
    // ------------------------------------------------------------ Photography session price
    "photo-session": (i) => {
      const hours = n(i.shoot_hours) + n(i.edit_hours) + n(i.admin_hours);
      const travel = n(i.miles) * n(i.mileage_rate);
      const cost = hours * n(i.hourly) + travel + n(i.costs);
      const denom = 1 - pct(i.margin) - pct(i.card_fee);
      const price = denom > 0 ? cost / denom : NaN;
      const rounded = ceilTo(price, 5);
      const keep = rounded * (1 - pct(i.card_fee));
      return { hours, cost, price, rounded, hourly_real: safeDiv(keep - travel - n(i.costs), hours) };
    },
    // ------------------------------------------------------------ Salon service price
    "salon-price": (i) => {
      const hours = n(i.minutes) / 60;
      const rentPerHour = safeDiv(n(i.rent_week), n(i.hours_week)) || 0;
      const cost = hours * (n(i.pay) + rentPerHour) + n(i.product);
      const denom = 1 - pct(i.margin) - pct(i.card_fee);
      const price = denom > 0 ? cost / denom : NaN;
      const rounded = ceilTo(price, 5);
      return { rent_per_hour: rentPerHour, cost, price, rounded, profit: rounded * (1 - pct(i.card_fee)) - cost };
    },
    // ------------------------------------------------------------ Markup vs. margin
    "markup-margin": (i) => {
      const cost = n(i.cost), price = n(i.price);
      const m = pct(i.target_margin), k = pct(i.target_markup);
      const ok = cost >= 0 && price >= 0;
      const profit = ok ? price - cost : NaN;
      return {
        profit,
        markup: cost > 0 ? profit / cost : NaN,
        margin: price > 0 ? profit / price : NaN,
        price_for_margin: cost >= 0 && m < 1 ? cost / (1 - m) : NaN,
        markup_for_margin: m < 1 ? m / (1 - m) : NaN,
        price_for_markup: cost >= 0 && k > -1 ? cost * (1 + k) : NaN,
        margin_for_markup: k > -1 ? k / (1 + k) : NaN,
      };
    },
    // ------------------------------------------------------------ Break-even (units and revenue)
    "break-even": (i) => {
      const fixed = n(i.fixed_costs), price = n(i.price), target = n(i.target_profit);
      const contribution = price * (1 - pct(i.card_fee)) - n(i.var_cost);
      const ok = fixed >= 0 && price > 0 && contribution > 0 && n(i.var_cost) >= 0 && pct(i.card_fee) >= 0;
      const wholeUnits = (v) => Math.ceil(v - 1e-9); // you can't sell part of a unit
      const units = ok ? wholeUnits(fixed / contribution) : NaN;
      const targetUnits = ok && target >= 0 ? wholeUnits((fixed + target) / contribution) : NaN;
      return {
        contribution: ok ? contribution : NaN, cm_ratio: ok ? contribution / price : NaN,
        units, revenue: units * price, per_day: n(i.days) > 0 ? units / n(i.days) : NaN,
        target_units: targetUnits, target_revenue: targetUnits * price,
      };
    },
    // ------------------------------------------------------------ Cookie price (per dozen)
    "cookie-price": (i) => {
      const batch = n(i.batch_cookies), dozens = batch / 12;
      const costs = [n(i.ingredients), n(i.packaging_dozen), n(i.hours), n(i.wage), n(i.overhead)];
      const card = pct(i.card_fee), denom = 1 - pct(i.margin) - card;
      const ok = batch > 0 && costs.every((c) => c >= 0) && card >= 0 && denom > 0;
      if (!ok) return { cost_batch: NaN, cost_dozen: NaN, cost_cookie: NaN, price: NaN, rounded: NaN, per_cookie: NaN, profit: NaN, hourly_real: NaN };
      const cost_batch = n(i.ingredients) + n(i.hours) * n(i.wage) + n(i.overhead) + n(i.packaging_dozen) * dozens;
      const cost_dozen = cost_batch / dozens;
      const price = cost_dozen / denom;
      const rounded = ceilTo(price, 1);
      const keepBatch = rounded * (1 - card) * dozens;
      return {
        cost_batch, cost_dozen, cost_cookie: cost_dozen / 12, price, rounded,
        per_cookie: rounded / 12, profit: rounded * (1 - card) - cost_dozen,
        hourly_real: safeDiv(keepBatch - n(i.ingredients) - n(i.packaging_dozen) * dozens - n(i.overhead), n(i.hours)),
      };
    },
  };

  const api ={ compute: (id, inputs) => CALCS[id](inputs), ids: Object.keys(CALCS) };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CellhiveCalcs = api;
})(typeof window !== "undefined" ? window : globalThis);
