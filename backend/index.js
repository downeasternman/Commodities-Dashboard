const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// FX rates to USD (representative mid-market)
// ---------------------------------------------------------------------------
const fxToUsd = {
  USD: 1,
  CAD: 0.74,
  EUR: 1.09,
  GBP: 1.27,
  KRW: 0.00075,
  JPY: 0.0067,
  SGD: 0.75,
  CNY: 0.14,
  AED: 0.2723,
  SAR: 0.2667,
  BRL: 0.20,
  MXN: 0.058,
  NGN: 0.00065,
  ZAR: 0.055,
  INR: 0.012,
  AUD: 0.65,
};

// ---------------------------------------------------------------------------
// Comprehensive global product prices
// Each entry: country-level, product-level, with local price + currency + unit
// ---------------------------------------------------------------------------
const products = [
  // ---- NORTH AMERICA ----
  // USA
  { id: 'us_wti',         country: 'United States', region: 'NorthAmerica', product: 'Crude (WTI)',     localPrice: 78.90, localCurrency: 'USD', unit: '/bbl',   changePct1D: 1.6  },
  { id: 'us_gasoline',    country: 'United States', region: 'NorthAmerica', product: 'Gasoline (RBOB)', localPrice: 2.48,  localCurrency: 'USD', unit: '/gal',   changePct1D: 0.9  },
  { id: 'us_ulsd',        country: 'United States', region: 'NorthAmerica', product: 'Diesel (ULSD)',   localPrice: 2.45,  localCurrency: 'USD', unit: '/gal',   changePct1D: 3.8  },
  { id: 'us_propane',     country: 'United States', region: 'NorthAmerica', product: 'Propane',         localPrice: 0.78,  localCurrency: 'USD', unit: '/gal',   changePct1D: -0.5 },
  { id: 'us_kerosene',    country: 'United States', region: 'NorthAmerica', product: 'Kerosene',        localPrice: 2.62,  localCurrency: 'USD', unit: '/gal',   changePct1D: 1.2  },
  { id: 'us_heating_oil', country: 'United States', region: 'NorthAmerica', product: 'Heating Oil',     localPrice: 2.58,  localCurrency: 'USD', unit: '/gal',   changePct1D: 2.1  },
  { id: 'us_natgas',      country: 'United States', region: 'NorthAmerica', product: 'Natural Gas',     localPrice: 2.15,  localCurrency: 'USD', unit: '/MMBtu', changePct1D: -1.4 },
  { id: 'us_jet',         country: 'United States', region: 'NorthAmerica', product: 'Jet Fuel',        localPrice: 2.55,  localCurrency: 'USD', unit: '/gal',   changePct1D: 1.8  },

  // Canada
  { id: 'ca_wcs',         country: 'Canada', region: 'NorthAmerica', product: 'Crude (WCS)',     localPrice: 88.20, localCurrency: 'CAD', unit: '/bbl',   changePct1D: 1.1  },
  { id: 'ca_gasoline',    country: 'Canada', region: 'NorthAmerica', product: 'Gasoline',        localPrice: 1.72,  localCurrency: 'CAD', unit: '/L',     changePct1D: 0.6  },
  { id: 'ca_diesel',      country: 'Canada', region: 'NorthAmerica', product: 'Diesel',          localPrice: 1.68,  localCurrency: 'CAD', unit: '/L',     changePct1D: 1.9  },
  { id: 'ca_propane',     country: 'Canada', region: 'NorthAmerica', product: 'Propane',         localPrice: 0.65,  localCurrency: 'CAD', unit: '/L',     changePct1D: -0.3 },
  { id: 'ca_kerosene',    country: 'Canada', region: 'NorthAmerica', product: 'Kerosene',        localPrice: 1.85,  localCurrency: 'CAD', unit: '/L',     changePct1D: 2.4  },
  { id: 'ca_heating_oil', country: 'Canada', region: 'NorthAmerica', product: 'Heating Oil',     localPrice: 1.75,  localCurrency: 'CAD', unit: '/L',     changePct1D: 1.5  },
  { id: 'ca_natgas',      country: 'Canada', region: 'NorthAmerica', product: 'Natural Gas',     localPrice: 2.80,  localCurrency: 'CAD', unit: '/GJ',    changePct1D: -2.0 },

  // ---- EUROPE ----
  // UK
  { id: 'uk_brent',       country: 'United Kingdom', region: 'Europe', product: 'Crude (Brent)',   localPrice: 65.10, localCurrency: 'GBP', unit: '/bbl',   changePct1D: 2.1  },
  { id: 'uk_petrol',      country: 'United Kingdom', region: 'Europe', product: 'Petrol',          localPrice: 1.45,  localCurrency: 'GBP', unit: '/L',     changePct1D: 0.4  },
  { id: 'uk_diesel',      country: 'United Kingdom', region: 'Europe', product: 'Diesel',          localPrice: 1.52,  localCurrency: 'GBP', unit: '/L',     changePct1D: 1.1  },
  { id: 'uk_kerosene',    country: 'United Kingdom', region: 'Europe', product: 'Kerosene',        localPrice: 0.68,  localCurrency: 'GBP', unit: '/L',     changePct1D: 0.7  },
  { id: 'uk_lpg',         country: 'United Kingdom', region: 'Europe', product: 'LPG / Propane',   localPrice: 0.72,  localCurrency: 'GBP', unit: '/L',     changePct1D: -0.2 },
  { id: 'uk_natgas',      country: 'United Kingdom', region: 'Europe', product: 'Natural Gas',     localPrice: 78.50, localCurrency: 'GBP', unit: '/therm', changePct1D: 3.2  },

  // Netherlands / ARA hub
  { id: 'nl_gasoline',    country: 'Netherlands', region: 'Europe', product: 'Gasoline (ARA)',  localPrice: 2.12, localCurrency: 'EUR', unit: '/L',   changePct1D: -1.3 },
  { id: 'nl_gasoil',      country: 'Netherlands', region: 'Europe', product: 'Gasoil (ARA)',    localPrice: 1.92, localCurrency: 'EUR', unit: '/L',   changePct1D: 0.8  },
  { id: 'nl_propane',     country: 'Netherlands', region: 'Europe', product: 'Propane (ARA)',   localPrice: 540,  localCurrency: 'EUR', unit: '/MT',  changePct1D: 1.5  },
  { id: 'nl_naphtha',     country: 'Netherlands', region: 'Europe', product: 'Naphtha (ARA)',   localPrice: 620,  localCurrency: 'EUR', unit: '/MT',  changePct1D: 0.3  },

  // Germany
  { id: 'de_diesel',      country: 'Germany', region: 'Europe', product: 'Diesel',      localPrice: 1.65, localCurrency: 'EUR', unit: '/L', changePct1D: 0.5 },
  { id: 'de_heating_oil', country: 'Germany', region: 'Europe', product: 'Heating Oil',  localPrice: 0.98, localCurrency: 'EUR', unit: '/L', changePct1D: 1.8 },

  // ---- ASIA ----
  // South Korea
  { id: 'kr_gasoline',    country: 'South Korea', region: 'Asia', product: 'Gasoline',  localPrice: 1730, localCurrency: 'KRW', unit: '/L',     changePct1D: 0.8  },
  { id: 'kr_diesel',      country: 'South Korea', region: 'Asia', product: 'Diesel',    localPrice: 1580, localCurrency: 'KRW', unit: '/L',     changePct1D: 1.2  },
  { id: 'kr_propane',     country: 'South Korea', region: 'Asia', product: 'Propane',   localPrice: 1280, localCurrency: 'KRW', unit: '/L',     changePct1D: -0.6 },
  { id: 'kr_kerosene',    country: 'South Korea', region: 'Asia', product: 'Kerosene',  localPrice: 1420, localCurrency: 'KRW', unit: '/L',     changePct1D: 0.4  },
  { id: 'kr_lpg',         country: 'South Korea', region: 'Asia', product: 'LPG',       localPrice: 1050, localCurrency: 'KRW', unit: '/L',     changePct1D: -1.1 },
  { id: 'kr_natgas',      country: 'South Korea', region: 'Asia', product: 'LNG',       localPrice: 14.20, localCurrency: 'USD', unit: '/MMBtu', changePct1D: 2.5  },

  // Japan
  { id: 'jp_gasoline',    country: 'Japan', region: 'Asia', product: 'Gasoline',  localPrice: 175,  localCurrency: 'JPY', unit: '/L',     changePct1D: 0.3  },
  { id: 'jp_diesel',      country: 'Japan', region: 'Asia', product: 'Diesel',    localPrice: 162,  localCurrency: 'JPY', unit: '/L',     changePct1D: 0.9  },
  { id: 'jp_kerosene',    country: 'Japan', region: 'Asia', product: 'Kerosene',  localPrice: 118,  localCurrency: 'JPY', unit: '/L',     changePct1D: 1.4  },
  { id: 'jp_propane',     country: 'Japan', region: 'Asia', product: 'Propane',   localPrice: 195,  localCurrency: 'JPY', unit: '/L',     changePct1D: -0.8 },
  { id: 'jp_lng',         country: 'Japan', region: 'Asia', product: 'LNG (JKM)', localPrice: 13.80, localCurrency: 'USD', unit: '/MMBtu', changePct1D: 2.1  },

  // Singapore
  { id: 'sg_gasoline',    country: 'Singapore', region: 'Asia', product: 'Gasoline (MOPS)', localPrice: 96.50,  localCurrency: 'SGD', unit: '/bbl', changePct1D: 0.6  },
  { id: 'sg_gasoil',      country: 'Singapore', region: 'Asia', product: 'Gasoil (MOPS)',   localPrice: 105.20, localCurrency: 'SGD', unit: '/bbl', changePct1D: 1.3  },
  { id: 'sg_jet',         country: 'Singapore', region: 'Asia', product: 'Jet/Kero (MOPS)', localPrice: 102.80, localCurrency: 'SGD', unit: '/bbl', changePct1D: 0.9  },
  { id: 'sg_fo180',       country: 'Singapore', region: 'Asia', product: 'Fuel Oil 180cst', localPrice: 430,    localCurrency: 'USD', unit: '/MT',  changePct1D: -0.4 },
  { id: 'sg_propane',     country: 'Singapore', region: 'Asia', product: 'Propane (FEI)',    localPrice: 560,    localCurrency: 'USD', unit: '/MT',  changePct1D: 0.7  },

  // China
  { id: 'cn_gasoline',    country: 'China', region: 'Asia', product: 'Gasoline',  localPrice: 8.25, localCurrency: 'CNY', unit: '/L', changePct1D: 0.2  },
  { id: 'cn_diesel',      country: 'China', region: 'Asia', product: 'Diesel',    localPrice: 7.65, localCurrency: 'CNY', unit: '/L', changePct1D: 0.6  },
  { id: 'cn_lpg',         country: 'China', region: 'Asia', product: 'LPG',       localPrice: 5200, localCurrency: 'CNY', unit: '/MT', changePct1D: -0.9 },

  // India
  { id: 'in_gasoline',    country: 'India', region: 'Asia', product: 'Petrol',    localPrice: 104.61, localCurrency: 'INR', unit: '/L', changePct1D: 0.0  },
  { id: 'in_diesel',      country: 'India', region: 'Asia', product: 'Diesel',    localPrice: 87.62,  localCurrency: 'INR', unit: '/L', changePct1D: 0.0  },
  { id: 'in_lpg',         country: 'India', region: 'Asia', product: 'LPG',       localPrice: 803,    localCurrency: 'INR', unit: '/14.2kg', changePct1D: 0.0 },
  { id: 'in_kerosene',    country: 'India', region: 'Asia', product: 'Kerosene',  localPrice: 52.00,  localCurrency: 'INR', unit: '/L', changePct1D: 0.0  },

  // Australia
  { id: 'au_petrol',      country: 'Australia', region: 'Asia', product: 'Petrol ULP',  localPrice: 1.92, localCurrency: 'AUD', unit: '/L', changePct1D: 1.1 },
  { id: 'au_diesel',      country: 'Australia', region: 'Asia', product: 'Diesel',      localPrice: 1.98, localCurrency: 'AUD', unit: '/L', changePct1D: 0.7 },
  { id: 'au_lpg',         country: 'Australia', region: 'Asia', product: 'LPG',         localPrice: 0.95, localCurrency: 'AUD', unit: '/L', changePct1D: -0.3 },

  // ---- MIDDLE EAST ----
  // UAE
  { id: 'ae_gasoline',    country: 'UAE',          region: 'MiddleEast', product: 'Gasoline (Super 98)', localPrice: 2.71, localCurrency: 'AED', unit: '/L',   changePct1D: 0.0  },
  { id: 'ae_diesel',      country: 'UAE',          region: 'MiddleEast', product: 'Diesel',              localPrice: 2.81, localCurrency: 'AED', unit: '/L',   changePct1D: 0.0  },
  { id: 'ae_dubai',       country: 'UAE',          region: 'MiddleEast', product: 'Crude (Dubai)',        localPrice: 80.10, localCurrency: 'USD', unit: '/bbl', changePct1D: 1.9  },

  // Saudi Arabia
  { id: 'sa_gasoline',    country: 'Saudi Arabia',  region: 'MiddleEast', product: 'Gasoline 91',  localPrice: 2.18,  localCurrency: 'SAR', unit: '/L',   changePct1D: 0.0  },
  { id: 'sa_diesel',      country: 'Saudi Arabia',  region: 'MiddleEast', product: 'Diesel',       localPrice: 1.44,  localCurrency: 'SAR', unit: '/L',   changePct1D: 0.0  },
  { id: 'sa_propane',     country: 'Saudi Arabia',  region: 'MiddleEast', product: 'Propane (CP)', localPrice: 560,   localCurrency: 'USD', unit: '/MT',  changePct1D: 0.7  },

  // ---- LATIN AMERICA ----
  // Brazil
  { id: 'br_gasoline',    country: 'Brazil',  region: 'LatinAmerica', product: 'Gasoline',  localPrice: 5.79, localCurrency: 'BRL', unit: '/L', changePct1D: 0.3  },
  { id: 'br_diesel',      country: 'Brazil',  region: 'LatinAmerica', product: 'Diesel S10', localPrice: 5.60, localCurrency: 'BRL', unit: '/L', changePct1D: 0.5  },
  { id: 'br_lpg',         country: 'Brazil',  region: 'LatinAmerica', product: 'LPG',       localPrice: 102,  localCurrency: 'BRL', unit: '/13kg', changePct1D: 0.0 },

  // Mexico
  { id: 'mx_magna',       country: 'Mexico',  region: 'LatinAmerica', product: 'Magna (Regular)',  localPrice: 22.15, localCurrency: 'MXN', unit: '/L', changePct1D: 0.1  },
  { id: 'mx_diesel',      country: 'Mexico',  region: 'LatinAmerica', product: 'Diesel',           localPrice: 23.50, localCurrency: 'MXN', unit: '/L', changePct1D: 0.2  },
  { id: 'mx_lpg',         country: 'Mexico',  region: 'LatinAmerica', product: 'LP Gas',           localPrice: 13.80, localCurrency: 'MXN', unit: '/L', changePct1D: -0.4 },

  // ---- AFRICA ----
  // Nigeria
  { id: 'ng_pms',         country: 'Nigeria',       region: 'Africa', product: 'PMS (Petrol)',  localPrice: 617,   localCurrency: 'NGN', unit: '/L', changePct1D: 0.0  },
  { id: 'ng_diesel',      country: 'Nigeria',       region: 'Africa', product: 'AGO (Diesel)',  localPrice: 1150,  localCurrency: 'NGN', unit: '/L', changePct1D: 1.5  },
  { id: 'ng_kerosene',    country: 'Nigeria',       region: 'Africa', product: 'DPK (Kerosene)', localPrice: 1100, localCurrency: 'NGN', unit: '/L', changePct1D: 0.8  },
  { id: 'ng_lpg',         country: 'Nigeria',       region: 'Africa', product: 'LPG',           localPrice: 1050,  localCurrency: 'NGN', unit: '/kg', changePct1D: 2.0  },

  // South Africa
  { id: 'za_petrol',      country: 'South Africa',  region: 'Africa', product: 'Petrol 95 ULP', localPrice: 22.82, localCurrency: 'ZAR', unit: '/L', changePct1D: 0.4  },
  { id: 'za_diesel',      country: 'South Africa',  region: 'Africa', product: 'Diesel 50ppm',  localPrice: 21.30, localCurrency: 'ZAR', unit: '/L', changePct1D: 0.6  },
  { id: 'za_lpg',         country: 'South Africa',  region: 'Africa', product: 'LPG',           localPrice: 28.50, localCurrency: 'ZAR', unit: '/kg', changePct1D: -0.5 },
];

// ---------------------------------------------------------------------------
// Unit conversion to US standards ("freedom units")
//   Liquids  → /gal   (1 gal = 3.78541 L)
//   Crude    → /bbl   (already standard)
//   Gas      → /MMBtu
//   Bulk MT  → /gal   (using approximate product densities)
//   Bulk kg  → /gal
// ---------------------------------------------------------------------------
const LITERS_PER_GAL = 3.78541;

// Approximate gallons-per-metric-ton by product type (varies by density)
const MT_TO_GAL = {
  propane: 520,
  lpg:     520,
  naphtha: 330,
  fueloil: 264,
  default: 330,
};

function classifyForDensity(productName) {
  const l = productName.toLowerCase();
  if (l.includes('propane') || l.includes('lp gas')) return 'propane';
  if (l.includes('lpg'))      return 'lpg';
  if (l.includes('naphtha'))  return 'naphtha';
  if (l.includes('fuel oil')) return 'fueloil';
  return 'default';
}

// Approximate kg-per-liter by product (for /kg → /gal conversion)
const KG_PER_LITER = {
  propane: 0.493,
  lpg:     0.51,
  default: 0.51,
};

function convertToUsdFreedomUnits(localPrice, localCurrency, unit, productName) {
  const fxRate = fxToUsd[localCurrency] || 1;
  const priceUsd = localPrice * fxRate; // price in USD but still in original unit

  const u = unit.toLowerCase();

  // Already US units
  if (u === '/gal')   return { priceUsd: +priceUsd.toFixed(4), usdUnit: '/gal' };
  if (u === '/bbl')   return { priceUsd: +priceUsd.toFixed(4), usdUnit: '/bbl' };
  if (u === '/mmbtu') return { priceUsd: +priceUsd.toFixed(4), usdUnit: '/MMBtu' };

  // Per liter → per gallon  (multiply by liters-per-gallon)
  if (u === '/l') {
    return {
      priceUsd: +(priceUsd * LITERS_PER_GAL).toFixed(4),
      usdUnit: '/gal',
    };
  }

  // Per GJ → per MMBtu  (1 GJ = 0.947817 MMBtu → price * (1/0.947817))
  if (u === '/gj') {
    return {
      priceUsd: +(priceUsd / 0.947817).toFixed(4),
      usdUnit: '/MMBtu',
    };
  }

  // Per therm → per MMBtu  (10 therms = 1 MMBtu → price * 10)
  if (u === '/therm') {
    return {
      priceUsd: +(priceUsd * 10).toFixed(4),
      usdUnit: '/MMBtu',
    };
  }

  // Per metric ton → per gallon
  if (u === '/mt') {
    const key = classifyForDensity(productName);
    const galPerMt = MT_TO_GAL[key] || MT_TO_GAL.default;
    return {
      priceUsd: +(priceUsd / galPerMt).toFixed(4),
      usdUnit: '/gal',
    };
  }

  // Per kg → per gallon  (kg/L density * L/gal = kg/gal)
  if (u === '/kg') {
    const l = productName.toLowerCase();
    const density = l.includes('propane') ? KG_PER_LITER.propane
                  : l.includes('lpg') || l.includes('lp gas') ? KG_PER_LITER.lpg
                  : KG_PER_LITER.default;
    const kgPerGal = density * LITERS_PER_GAL;
    return {
      priceUsd: +(priceUsd * kgPerGal).toFixed(4),
      usdUnit: '/gal',
    };
  }

  // Per-cylinder (e.g. /14.2kg, /13kg) → per gallon
  const cylinderMatch = unit.match(/\/([\d.]+)kg/i);
  if (cylinderMatch) {
    const totalKg = parseFloat(cylinderMatch[1]);
    const l = productName.toLowerCase();
    const density = l.includes('lpg') || l.includes('lp gas') || l.includes('propane')
      ? KG_PER_LITER.lpg : KG_PER_LITER.default;
    const kgPerGal = density * LITERS_PER_GAL;
    const totalGal = totalKg / kgPerGal;
    return {
      priceUsd: +(priceUsd / totalGal).toFixed(4),
      usdUnit: '/gal',
    };
  }

  // Fallback: just do currency conversion, keep original unit
  return { priceUsd: +priceUsd.toFixed(4), usdUnit: unit };
}

// Derive USD price in US units for every product
const productsWithUsd = products.map((p) => {
  const { priceUsd, usdUnit } = convertToUsdFreedomUnits(
    p.localPrice, p.localCurrency, p.unit, p.product,
  );
  return {
    ...p,
    priceUsd,
    usdUnit,
  };
});

// Build region summaries from actual product data
const regionKeys = ['NorthAmerica', 'Europe', 'Asia', 'MiddleEast', 'LatinAmerica', 'Africa'];
const regionLabels = {
  NorthAmerica: 'North America',
  Europe: 'Europe',
  Asia: 'Asia-Pacific',
  MiddleEast: 'Middle East',
  LatinAmerica: 'Latin America',
  Africa: 'Africa',
};

function buildRegions() {
  return regionKeys.map((key) => {
    const items = productsWithUsd.filter((p) => p.region === key);
    const avg = items.length
      ? +(items.reduce((s, p) => s + p.changePct1D, 0) / items.length).toFixed(2)
      : 0;
    const topMover = items.reduce(
      (best, p) => (Math.abs(p.changePct1D) > Math.abs(best.changePct1D) ? p : best),
      items[0],
    );
    const countries = [...new Set(items.map((p) => p.country))];
    return {
      key,
      label: regionLabels[key],
      avgMove1D: avg,
      topMover: topMover
        ? { id: topMover.id, name: `${topMover.product} – ${topMover.country}`, changePct1D: topMover.changePct1D }
        : undefined,
      countries,
    };
  });
}

function buildTicker() {
  return [...productsWithUsd]
    .sort((a, b) => Math.abs(b.changePct1D) - Math.abs(a.changePct1D))
    .slice(0, 8)
    .map((p, i) => ({
      id: String(i + 1),
      text: `${p.product} ${p.country} ${p.changePct1D >= 0 ? '+' : ''}${p.changePct1D}% 1D`,
      region: p.region,
    }));
}

// ---- API routes ----

app.get('/api/regions', (_req, res) => {
  res.json(buildRegions());
});

app.get('/api/products', (req, res) => {
  let data = productsWithUsd;
  if (req.query.region) {
    data = data.filter((p) => p.region === req.query.region);
  }
  if (req.query.country) {
    data = data.filter((p) => p.country === req.query.country);
  }
  if (req.query.product) {
    const q = req.query.product.toLowerCase();
    data = data.filter((p) => p.product.toLowerCase().includes(q));
  }
  res.json(data);
});

app.get('/api/instruments', (_req, res) => {
  res.json(productsWithUsd);
});

app.get('/api/ticker', (_req, res) => {
  res.json(buildTicker());
});

app.get('/api/fx', (_req, res) => {
  res.json(fxToUsd);
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Backend API listening on port ${port}`);
});
