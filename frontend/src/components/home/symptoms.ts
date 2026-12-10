// Shared symptom list for the Home hero pill bar and the pile-doctor section.
// Advice follows public composting guidance (Cornell, Texas A&M, StopWaste, Purdue).

export interface Symptom {
  value: string;
  label: string;
  slotLabel: string;
  title: string;
  cause: string;
  fix: string;
}

export const SYMPTOMS: Symptom[] = [
  {
    value: "ammonia",
    label: "Smells like ammonia",
    slotLabel: "Photo: bin",
    title: "Smells like ammonia",
    cause: "Too many greens, so extra nitrogen is escaping as ammonia.",
    fix: "Mix in dry browns like leaves or torn cardboard, then turn it.",
  },
  {
    value: "rotten",
    label: "Smells like rotten eggs",
    slotLabel: "Photo: soggy",
    title: "Smells like rotten eggs",
    cause: "Airless pockets where sulphur compounds are building up.",
    fix: "Turn the pile to let air back in, and add coarse dry browns.",
  },
  {
    value: "sour",
    label: "Smells sour",
    slotLabel: "Photo: sour",
    title: "Smells sour",
    cause: "Acids building up from wet, compacted greens.",
    fix: "Turn it, mix in dry browns, and keep it fluffy instead of soggy.",
  },
  {
    value: "flies",
    label: "Flies or maggots",
    slotLabel: "Photo: flies",
    title: "Flies or maggots",
    cause: "Food scraps left exposed on the surface.",
    fix: "Bury fresh scraps 15 cm deep and always cover with browns.",
  },
  {
    value: "ants",
    label: "Ants",
    slotLabel: "Photo: ants",
    title: "Ants",
    cause: "Too dry and undisturbed, which ants love for nesting.",
    fix: "Water it, turn it, and keep it as damp as a wrung sponge.",
  },
  {
    value: "cold",
    label: "Not getting warm",
    slotLabel: "Photo: cool",
    title: "Not getting warm",
    cause: "Too small, too dry, or short on nitrogen to heat up.",
    fix: "Build it at least a cubic metre, add fresh greens, and dampen it.",
  },
  {
    value: "wet",
    label: "Slimy and wet",
    slotLabel: "Photo: wet",
    title: "Slimy and wet",
    cause: "Too wet, so air can't get in.",
    fix: "Mix in dry leaves or torn cardboard, then turn it.",
  },
  {
    value: "dry",
    label: "Dry and dusty",
    slotLabel: "Photo: dry",
    title: "Dry and dusty",
    cause: "Too little water, so the microbes have stalled.",
    fix: "Water it layer by layer as you turn it.",
  },
];

export function getSymptom(value: string): Symptom {
  return SYMPTOMS.find((s) => s.value === value) ?? SYMPTOMS[6];
}
