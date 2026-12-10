// Client-side ESTIMATE of landfill-diversion benefits.
// Every constant is ported from scripts/carbon_ledger.py (IPCC 2006 Vol 5, US EPA WARM v15)
// and scripts/optimize.py (RS_PER_KG). The backend has no carbon endpoint yet.

export const DOC_DEFAULTS: Record<string, number> = {
  food_waste: 0.15,
  yard_waste: 0.2,
  paper_cardboard: 0.4,
  wood_sawdust: 0.43,
  general_organic: 0.18,
};

const FOOD = ["vegetable_scraps", "veg_scraps", "fruit_waste", "banana_peel", "citrus_peels", "onion_peels", "apple_pomace", "bread_crusts", "cooked_rice", "tea_waste", "coffee_grounds", "eggshell"];
const YARD = ["grass_clippings", "grass", "flower_wastes", "weeds_fresh", "dry_leaves", "pine_needles", "straw", "corn_cobs", "peanut_shells"];

export function docCategory(id: string): keyof typeof DOC_DEFAULTS {
  const k = id.toLowerCase();
  if (FOOD.includes(k)) return "food_waste";
  if (YARD.includes(k)) return "yard_waste";
  if (k === "cardboard" || k === "newspaper") return "paper_cardboard";
  if (k === "sawdust" || k === "wood_ash" || k === "coconut_coir") return "wood_sawdust";
  return "general_organic";
}

export const FACTORS = {
  GWP_CH4: 28,
  GWP_N2O: 265,
  DOC_F: 0.5,
  F_CH4: 0.5,
  C_TO_CH4: 16 / 12,
  MCF: 0.8,
  OX: 0.1,
  FUGITIVE_CH4_PER_KG: 0.004,
  FUGITIVE_N2O_PER_KG: 0.0003,
  FINISHED_FRACTION: 0.5,
  SOIL_CREDIT_PER_KG: 0.2,
  FERT_OFFSET_PER_KG: 0.035,
  KG_CO2E_PER_KM: 0.192,
  KG_CO2E_PER_TREE: 60,
  RS_PER_KG: 22.5,
} as const;

export interface Estimate {
  wasteKgMo: number;
  wasteKgYr: number;
  finishedKgMo: number;
  landfillCh4KgMo: number;
  landfillCo2eMo: number;
  fugitiveCo2eMo: number;
  soilCreditMo: number;
  fertOffsetMo: number;
  netCo2eMo: number;
  netCo2eYr: number;
  rsMo: number;
  rsYr: number;
  kmYr: number;
  treesYr: number;
}

export function estimate(masses: Record<string, number>): Estimate {
  const F = FACTORS;
  let waste = 0;
  let ch4 = 0;
  for (const [id, m] of Object.entries(masses)) {
    if (!(m > 0)) continue;
    waste += m;
    ch4 += m * DOC_DEFAULTS[docCategory(id)] * F.DOC_F * F.F_CH4 * F.C_TO_CH4 * F.MCF * (1 - F.OX);
  }
  const landfill = ch4 * F.GWP_CH4;
  const fugitive = waste * (F.FUGITIVE_CH4_PER_KG * F.GWP_CH4 + F.FUGITIVE_N2O_PER_KG * F.GWP_N2O);
  const finished = waste * F.FINISHED_FRACTION;
  const soil = finished * F.SOIL_CREDIT_PER_KG;
  const fert = finished * F.FERT_OFFSET_PER_KG;
  const net = landfill - fugitive + soil + fert;
  return {
    wasteKgMo: waste,
    wasteKgYr: waste * 12,
    finishedKgMo: finished,
    landfillCh4KgMo: ch4,
    landfillCo2eMo: landfill,
    fugitiveCo2eMo: fugitive,
    soilCreditMo: soil,
    fertOffsetMo: fert,
    netCo2eMo: net,
    netCo2eYr: net * 12,
    rsMo: finished * F.RS_PER_KG,
    rsYr: finished * F.RS_PER_KG * 12,
    kmYr: (net * 12) / F.KG_CO2E_PER_KM,
    treesYr: (net * 12) / F.KG_CO2E_PER_TREE,
  };
}

export interface Preset {
  id: string;
  label: string;
  blurb: string;
  masses: Record<string, number>;
}

export const PRESETS: Preset[] = [
  {
    id: "family",
    label: "Family kitchen",
    blurb: "Family of four, about 30 kg a month",
    masses: { vegetable_scraps: 15, banana_peel: 3, tea_waste: 3, coffee_grounds: 2, eggshell: 1, cooked_rice: 4 },
  },
  {
    id: "society",
    label: "Apartment society",
    blurb: "About 40 flats, shared pit",
    masses: { vegetable_scraps: 220, cooked_rice: 40, flower_wastes: 30, dry_leaves: 60, tea_waste: 20 },
  },
  {
    id: "restaurant",
    label: "Restaurant",
    blurb: "Busy kitchen, mostly wet scraps",
    masses: { vegetable_scraps: 400, cooked_rice: 90, bread_crusts: 30, citrus_peels: 20, onion_peels: 25, coffee_grounds: 30 },
  },
];
