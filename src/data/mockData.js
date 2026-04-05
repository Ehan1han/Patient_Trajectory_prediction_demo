// Mock data for Trial Enrichment Workspace demo
// Study: ARTEMIS-01 — Prognostic enrichment for early lung cancer detection trial

export const studyMeta = {
  id: 'ARTEMIS-01',
  title: 'ARTEMIS-01: AI-Enriched Early Lung Cancer Detection',
  objective: 'Evaluate whether AI risk-score enrichment improves detection yield in a LDCT-based early detection trial',
  indication: 'Non-Small Cell Lung Cancer (NSCLC) — Early Detection',
  targetCondition: 'Primary lung malignancy (NSCLC)',
  studyType: 'Early Diagnosis',
  phase: 'Phase II/III',
  population: 'High-risk adults 50–80 yrs, ≥20 pack-year smoking history',
  primaryEndpoint: 'Incidence of confirmed NSCLC within 36 months',
  enrichmentStrategy: 'AI-derived lung cancer risk score (ARTEMIS-RS v2.1)',
  cohortMode: 'Hybrid',
  riskHorizon: '36 months',
  threshold: 65,
  lastAnalysis: '2026-03-28 14:22 UTC',
  version: 'Protocol v3.1',
  currentScenario: 'Base case — 65th pctile',
};

export const studyIntentPrompt = `We are designing a Phase II/III clinical trial for early detection of lung cancer. We want to identify high-risk adults aged 50–80 with significant smoking history who haven't previously been diagnosed with lung cancer. The trial will use LDCT screening on an enriched cohort selected by an AI risk model. The primary goal is to show that selecting patients based on predicted future risk improves the event density of the trial compared to NLST-style broad enrollment.`;

export const agentInterpretation = [
  {
    id: 'objective',
    label: 'Study Objective',
    value: 'Demonstrate that AI-based risk enrichment increases NSCLC incidence rate within 36 months among LDCT-screened adults vs. standard eligibility',
    confidence: 'High',
    accepted: true,
    ambiguous: false,
  },
  {
    id: 'condition',
    label: 'Target Condition',
    value: 'Primary lung malignancy — non-small cell lung cancer (any stage)',
    confidence: 'High',
    accepted: true,
    ambiguous: false,
  },
  {
    id: 'population',
    label: 'Intended Population',
    value: 'Adults aged 50–80 with ≥20 pack-year smoking history; active or recently quit (within 15 years)',
    confidence: 'High',
    accepted: true,
    ambiguous: false,
  },
  {
    id: 'exclusions',
    label: 'Exclusions',
    value: 'Prior lung cancer diagnosis; other active malignancy within 5 years; ESRD or hepatic failure; CT chest within prior 6 months',
    confidence: 'Moderate',
    accepted: false,
    ambiguous: true,
    ambiguityNote: '"Other active malignancy" — scope uncertain. Does this include DCIS or low-grade skin cancer?',
  },
  {
    id: 'enrichment',
    label: 'Enrichment Intent',
    value: 'Select top-scoring patients by predicted 3-year lung cancer incidence probability using AI trajectory model',
    confidence: 'High',
    accepted: true,
    ambiguous: false,
  },
  {
    id: 'horizon',
    label: 'Forecast Horizon',
    value: '36 months',
    confidence: 'High',
    accepted: true,
    ambiguous: false,
  },
  {
    id: 'endpoints',
    label: 'Candidate Endpoints',
    value: 'Biopsy-confirmed NSCLC incidence (primary); stage I/II at diagnosis; time to diagnosis; cancer-specific mortality; false-positive workup burden',
    confidence: 'Moderate',
    accepted: false,
    ambiguous: true,
    ambiguityNote: 'Multiple endpoint candidates — user should select primary vs secondary in Endpoint Studio.',
  },
  {
    id: 'assumptions',
    label: 'Key Assumptions',
    value: 'Event rates from retrospective RWD (N=142,800). Prospective rates may differ ±15–20%. Risk model validated on 6 academic health systems; external validation pending.',
    confidence: 'Low',
    accepted: false,
    ambiguous: true,
    ambiguityNote: 'Validation scope is limited. Consider flagging for protocol committee review.',
  },
];

export const kpiData = {
  candidateN: 142800,
  baselineN: 35600,
  enrichedN: 31450,
  baselineEventRate: 0.028,
  enrichedEventRate: 0.071,
  uplift: 153.6,
  medianTimeToEvent: 22.4,
  monthlyAccrual: 312,
  generalizabilityScore: 74,
  endpointFeasibilityScore: 82,
};

// Eligibility funnel
export const funnelData = [
  { stage: 'Source population', n: 142800, pct: 100 },
  { stage: 'Age 50–80', n: 98400, pct: 68.9 },
  { stage: '≥20 pack-year history', n: 61200, pct: 42.9 },
  { stage: 'No prior lung cancer', n: 54300, pct: 38.0 },
  { stage: 'Active smoker or quit <15y', n: 44100, pct: 30.9 },
  { stage: 'No conflicting comorbidity', n: 38900, pct: 27.2 },
  { stage: 'Data completeness ≥80%', n: 35600, pct: 24.9 },
  { stage: 'Eligible (pre-enrichment)', n: 35600, pct: 24.9 },
  { stage: 'Risk score ≥65th pctile', n: 31450, pct: 22.0 },
];

// Threshold performance curve
export const thresholdCurve = Array.from({ length: 51 }, (_, i) => {
  const pct = 50 + i;
  const n = Math.round(35600 * Math.pow(1 - (pct - 50) / 110, 1.4));
  const eventRate = 0.028 + (pct - 50) * 0.00086;
  const uplift = ((eventRate / 0.028) - 1) * 100;
  const accrual = Math.round(n / 113);
  const repScore = Math.max(40, 92 - (pct - 50) * 0.58);
  return {
    pct,
    n: Math.max(800, n),
    eventRate: +eventRate.toFixed(4),
    uplift: +uplift.toFixed(1),
    accrual: Math.max(8, accrual),
    repScore: +repScore.toFixed(1),
  };
});

// Risk score distribution
export const riskDistribution = Array.from({ length: 20 }, (_, i) => {
  const pctile = (i + 1) * 5;
  const count = Math.round(35600 * (pctile <= 65
    ? 0.055 * Math.exp(-0.01 * pctile)
    : 0.045 * Math.exp(0.01 * (pctile - 65))));
  return { pctile: `${pctile - 4}–${pctile}th`, count, selected: pctile >= 65 };
});

// Cumulative incidence
export const cumulativeIncidence = Array.from({ length: 37 }, (_, m) => ({
  month: m,
  baseline: +(1 - Math.exp(-0.028 / 12 * m)).toFixed(4),
  enriched: +(1 - Math.exp(-0.071 / 12 * m)).toFixed(4),
}));

// Accrual projection
export const accrualData = Array.from({ length: 37 }, (_, m) => ({
  month: m,
  cumulative: Math.min(3000, Math.round(312 * m * (1 + 0.02 * Math.log(m + 1)))),
  target: 3000,
}));

// Site data
export const siteData = [
  { site: 'Memorial Cancer Center', region: 'Northeast', eligible: 4820, monthly: 48, screenFail: 0.32 },
  { site: 'Pacific Medical Institute', region: 'West', eligible: 3940, monthly: 39, screenFail: 0.29 },
  { site: 'Midwest Oncology Network', region: 'Midwest', eligible: 3610, monthly: 36, screenFail: 0.35 },
  { site: 'Southern Research Consortium', region: 'South', eligible: 3280, monthly: 33, screenFail: 0.41 },
  { site: 'Mountain West Academic', region: 'West', eligible: 2940, monthly: 29, screenFail: 0.28 },
  { site: 'Great Lakes Health System', region: 'Midwest', eligible: 2710, monthly: 27, screenFail: 0.37 },
  { site: 'Atlantic Academic Medical', region: 'Northeast', eligible: 2480, monthly: 25, screenFail: 0.31 },
  { site: 'Gulf Coast Clinical Network', region: 'South', eligible: 2190, monthly: 22, screenFail: 0.44 },
  { site: 'Rocky Mountain Institute', region: 'West', eligible: 1870, monthly: 19, screenFail: 0.30 },
  { site: 'New England Research Hub', region: 'Northeast', eligible: 1610, monthly: 16, screenFail: 0.26 },
];

// Subgroup retention
export const subgroupRetention = [
  { group: 'Male', baselinePct: 58.2, enrichedPct: 61.4, drift: +3.2 },
  { group: 'Female', baselinePct: 41.8, enrichedPct: 38.6, drift: -3.2 },
  { group: 'Age 50–59', baselinePct: 28.4, enrichedPct: 22.1, drift: -6.3 },
  { group: 'Age 60–69', baselinePct: 38.7, enrichedPct: 41.2, drift: +2.5 },
  { group: 'Age 70–80', baselinePct: 32.9, enrichedPct: 36.7, drift: +3.8 },
  { group: 'White', baselinePct: 72.1, enrichedPct: 74.8, drift: +2.7 },
  { group: 'Black/African American', baselinePct: 12.4, enrichedPct: 10.1, drift: -2.3 },
  { group: 'Hispanic/Latino', baselinePct: 8.3, enrichedPct: 7.2, drift: -1.1 },
  { group: 'Asian', baselinePct: 4.8, enrichedPct: 5.6, drift: +0.8 },
  { group: 'Other/Unknown', baselinePct: 2.4, enrichedPct: 2.3, drift: -0.1 },
  { group: 'COPD comorbidity', baselinePct: 34.2, enrichedPct: 41.8, drift: +7.6 },
  { group: 'Diabetes comorbidity', baselinePct: 22.1, enrichedPct: 23.4, drift: +1.3 },
  { group: 'Current smoker', baselinePct: 48.3, enrichedPct: 52.1, drift: +3.8 },
  { group: 'Former smoker', baselinePct: 51.7, enrichedPct: 47.9, drift: -3.8 },
  { group: 'Medicare/Medicaid', baselinePct: 44.8, enrichedPct: 42.3, drift: -2.5 },
  { group: 'Commercial insurance', baselinePct: 55.2, enrichedPct: 57.7, drift: +2.5 },
];

// Cohort demographics
export const ageHistogram = [
  { bin: '50–54', baseline: 9.8, enriched: 7.2 },
  { bin: '55–59', baseline: 18.6, enriched: 14.9 },
  { bin: '60–64', baseline: 21.4, enriched: 22.1 },
  { bin: '65–69', baseline: 19.8, enriched: 21.4 },
  { bin: '70–74', baseline: 16.3, enriched: 18.8 },
  { bin: '75–80', baseline: 14.1, enriched: 15.6 },
];

export const comorbidityData = [
  { name: 'COPD', baseline: 34.2, enriched: 41.8 },
  { name: 'Hypertension', baseline: 58.1, enriched: 60.3 },
  { name: 'Diabetes T2', baseline: 22.1, enriched: 23.4 },
  { name: 'CAD', baseline: 14.8, enriched: 16.2 },
  { name: 'Asthma', baseline: 11.3, enriched: 9.8 },
  { name: 'CKD', baseline: 9.4, enriched: 10.1 },
  { name: 'Atrial Fib', baseline: 8.2, enriched: 9.4 },
  { name: 'Obesity (BMI≥35)', baseline: 27.4, enriched: 25.8 },
  { name: 'Depression', baseline: 18.6, enriched: 17.2 },
  { name: 'Anxiety', baseline: 14.2, enriched: 12.8 },
];

// Endpoint data
export const endpoints = [
  {
    id: 'ep1',
    name: 'Confirmed NSCLC within 36 months',
    tag: 'primary',
    type: 'Clinical outcome',
    baselineEventRate: 2.8,
    enrichedEventRate: 7.1,
    medianTimeToReadout: 22.4,
    ascertainmentConfidence: 'High',
    dataCompleteness: 91,
    ssImplication: 'Target N=3,000; powered at 80% for HR=0.75',
    followUpBurden: 'Moderate — 36-month active follow-up',
    enrichmentImpact: true,
    operationalPracticality: 'High',
    missingness: 9,
    caution: null,
    description: 'Incidence of biopsy-confirmed NSCLC (any stage) within 36 months of enrollment.',
    rationale: 'Clinically meaningful, directly measurable, and most sensitive to enrichment. The primary trial objective depends on this endpoint being adequately powered.',
    recommended: true,
    recommendedRole: 'Primary',
    whyRecommended: 'Highest event-rate uplift at current threshold. Strong ascertainment. Adequate data completeness. Direct alignment with study objective.',
  },
  {
    id: 'ep2',
    name: 'Stage I/II NSCLC at diagnosis',
    tag: 'secondary',
    type: 'Clinical outcome',
    baselineEventRate: 1.6,
    enrichedEventRate: 4.2,
    medianTimeToReadout: 24.8,
    ascertainmentConfidence: 'High',
    dataCompleteness: 88,
    ssImplication: 'Requires ~N=5,200 for 80% power',
    followUpBurden: 'Moderate',
    enrichmentImpact: true,
    operationalPracticality: 'High',
    missingness: 12,
    caution: null,
    description: 'Proportion of lung cancers diagnosed at early (resectable) stage.',
    rationale: 'Supports early detection narrative. Powered within the main trial if primary is adequately sized.',
    recommended: true,
    recommendedRole: 'Secondary',
    whyRecommended: 'Strong policy relevance. Well-ascertained. Adds early-stage detection signal to support trial narrative.',
  },
  {
    id: 'ep3',
    name: 'Cancer-specific mortality (5-year)',
    tag: 'secondary',
    type: 'Clinical outcome',
    baselineEventRate: 0.9,
    enrichedEventRate: 2.1,
    medianTimeToReadout: 52,
    ascertainmentConfidence: 'Moderate',
    dataCompleteness: 76,
    ssImplication: 'Very large N required; 5+ yr follow-up',
    followUpBurden: 'High — 5-year active follow-up',
    enrichmentImpact: true,
    operationalPracticality: 'Low',
    missingness: 24,
    caution: 'Long follow-up; ascertainment gaps in cause-of-death data',
    description: 'Death attributable to lung cancer within 5 years of enrollment.',
    rationale: 'Gold-standard survival endpoint, but operationally impractical for this trial design.',
    recommended: false,
    recommendedRole: 'Exploratory',
    whyRecommended: null,
  },
  {
    id: 'ep4',
    name: 'False-positive workup burden',
    tag: 'secondary',
    type: 'Operational',
    baselineEventRate: 18.4,
    enrichedEventRate: 14.2,
    medianTimeToReadout: 12,
    ascertainmentConfidence: 'High',
    dataCompleteness: 94,
    ssImplication: 'Well-powered within main trial',
    followUpBurden: 'Low — 12-month assessment',
    enrichmentImpact: false,
    operationalPracticality: 'High',
    missingness: 6,
    caution: null,
    description: 'Rate of invasive diagnostic procedures (biopsy, bronchoscopy) in patients without confirmed cancer.',
    rationale: 'Safety and operational quality endpoint. Enrichment may reduce false positives by selecting higher pre-test probability patients.',
    recommended: true,
    recommendedRole: 'Secondary',
    whyRecommended: 'High practicality. Strong data completeness. Useful for regulatory benefit-risk narrative.',
  },
  {
    id: 'ep5',
    name: 'Time to confirmed diagnosis',
    tag: 'exploratory',
    type: 'Surrogate',
    baselineEventRate: 2.8,
    enrichedEventRate: 7.1,
    medianTimeToReadout: 18,
    ascertainmentConfidence: 'Moderate',
    dataCompleteness: 83,
    ssImplication: 'Adequately powered if primary is powered',
    followUpBurden: 'Low',
    enrichmentImpact: true,
    operationalPracticality: 'Moderate',
    missingness: 17,
    caution: null,
    description: 'Time from enrollment to receipt of pathology-confirmed NSCLC diagnosis.',
    rationale: 'Useful for characterizing screening efficiency.',
    recommended: true,
    recommendedRole: 'Exploratory',
    whyRecommended: 'Low incremental burden. Provides time-to-event context for primary endpoint.',
  },
  {
    id: 'ep6',
    name: 'Interval cancer rate',
    tag: 'exploratory',
    type: 'Operational',
    baselineEventRate: 0.4,
    enrichedEventRate: 0.3,
    medianTimeToReadout: 24,
    ascertainmentConfidence: 'Low',
    dataCompleteness: 61,
    ssImplication: 'Low event rate — underpowered for standalone endpoint',
    followUpBurden: 'Moderate',
    enrichmentImpact: false,
    operationalPracticality: 'Low',
    missingness: 39,
    caution: 'Very low event rate; poor data completeness (61%). Not recommended as standalone endpoint.',
    description: 'Lung cancer diagnosed between scheduled screening intervals.',
    rationale: 'Potentially useful but extremely rare event; data quality insufficient.',
    recommended: false,
    recommendedRole: null,
    whyRecommended: null,
  },
];

// Eligibility rules
export const eligibilityRules = {
  inclusion: [
    {
      id: 'inc1', domain: 'Demographics', title: 'Age 50–80 years',
      description: 'Patient age at enrollment between 50 and 80 years',
      source: 'EHR / Claims', window: 'At enrollment',
      confidence: 'High', computability: 0.98,
      attritionN: 44400, attritionPct: 31.1,
      params: [{ label: 'Min age', value: '50' }, { label: 'Max age', value: '80' }],
    },
    {
      id: 'inc2', domain: 'Medications / History', title: '≥20 pack-year smoking history',
      description: 'Documented tobacco use of at least 20 pack-years in problem list, social history, or tobacco screening',
      source: 'EHR structured + NLP', window: 'Any prior',
      confidence: 'Moderate', computability: 0.81,
      attritionN: 37200, attritionPct: 26.1,
      params: [{ label: 'Min pack-years', value: '20' }],
    },
    {
      id: 'inc3', domain: 'Diagnosis History', title: 'Active or recent smoker',
      description: 'Current smoker OR quit within 15 years of enrollment',
      source: 'EHR structured + NLP', window: 'Within 15 years',
      confidence: 'Moderate', computability: 0.77,
      attritionN: 17100, attritionPct: 12.0,
      params: [{ label: 'Max years since quit', value: '15' }],
    },
    {
      id: 'inc4', domain: 'Utilization History', title: '≥2 primary care encounters in 24 months',
      description: 'Minimum engagement with the healthcare system to support follow-up',
      source: 'Claims / EHR', window: 'Prior 24 months',
      confidence: 'High', computability: 0.96,
      attritionN: 5200, attritionPct: 3.6,
      params: [{ label: 'Min encounters', value: '2' }, { label: 'Lookback', value: '24 months' }],
    },
  ],
  exclusion: [
    {
      id: 'exc1', domain: 'Diagnosis History', title: 'Prior lung cancer diagnosis',
      description: 'Any ICD-10 code for primary lung malignancy (C33, C34.x) at any time prior',
      source: 'EHR / Claims', window: 'Any prior',
      confidence: 'High', computability: 0.95,
      attritionN: 6900, attritionPct: 4.8,
      params: [],
    },
    {
      id: 'exc2', domain: 'Diagnosis History', title: 'Other active malignancy',
      description: 'Active or recent (within 5 years) non-skin malignancy likely to confound endpoint',
      source: 'EHR / Claims', window: 'Within 5 years',
      confidence: 'Moderate', computability: 0.83,
      attritionN: 2800, attritionPct: 1.9,
      params: [{ label: 'Lookback', value: '5 years' }],
    },
    {
      id: 'exc3', domain: 'Comorbidities', title: 'End-stage renal or hepatic disease',
      description: 'ESRD or liver failure (Child-Pugh C) based on diagnosis codes or lab patterns',
      source: 'EHR / Labs', window: 'Current',
      confidence: 'Moderate', computability: 0.79,
      attritionN: 1240, attritionPct: 0.9,
      params: [],
    },
    {
      id: 'exc4', domain: 'Temporal Constraints', title: 'CT chest within prior 6 months',
      description: 'Exclude patients with recent chest imaging — may already be under surveillance',
      source: 'Procedures / Orders', window: 'Prior 6 months',
      confidence: 'High', computability: 0.91,
      attritionN: 3100, attritionPct: 2.2,
      params: [{ label: 'Lookback', value: '6 months' }],
    },
  ],
};

export const screenFailDrivers = [
  { criterion: 'Age out of range', n: 44400, pct: 31.1 },
  { criterion: 'Insufficient pack-years', n: 37200, pct: 26.1 },
  { criterion: 'Not current/recent smoker', n: 17100, pct: 12.0 },
  { criterion: 'Prior lung cancer Dx', n: 6900, pct: 4.8 },
  { criterion: 'Insufficient encounters', n: 5200, pct: 3.6 },
  { criterion: 'Recent CT chest', n: 3100, pct: 2.2 },
  { criterion: 'Other active malignancy', n: 2800, pct: 2.0 },
];

// Hybrid cohort layers
export const hybridLayers = [
  { layer: 'Source population', n: 142800, type: 'source', description: 'All patients in data asset with ≥1 encounter in prior 36 months' },
  { layer: 'Base clinical eligibility', n: 61200, type: 'base', description: 'Age 50–80, ≥20 pack-year history, sufficient encounter history' },
  { layer: 'Protocol exclusions applied', n: 35600, type: 'eligible', description: 'No prior lung Dx, no recent CT, no disqualifying comorbidity' },
  { layer: 'Risk score applied (≥65th pctile)', n: 31450, type: 'enriched', description: 'ARTEMIS-RS v2.1 score ≥65th percentile within eligible set' },
];

// Comparison scenarios
export const scenarios = [
  {
    id: 'baseline',
    label: 'Protocol-eligible (pre-enrichment)',
    threshold: null,
    cohortMode: 'Rules only',
    n: 35600,
    eventRate: 2.8,
    accrualMonthly: 315,
    timeToEnroll: 9.5,
    generalizability: 92,
    endpointFeasibility: 71,
    color: '#64748b',
  },
  {
    id: 'enriched65',
    label: 'Hybrid — 65th pctile (current)',
    threshold: 65,
    cohortMode: 'Hybrid',
    n: 31450,
    eventRate: 7.1,
    accrualMonthly: 312,
    timeToEnroll: 9.6,
    generalizability: 74,
    endpointFeasibility: 82,
    color: '#3370e8',
    active: true,
  },
  {
    id: 'enriched75',
    label: 'Hybrid — 75th pctile',
    threshold: 75,
    cohortMode: 'Hybrid',
    n: 18200,
    eventRate: 9.4,
    accrualMonthly: 181,
    timeToEnroll: 16.6,
    generalizability: 61,
    endpointFeasibility: 86,
    color: '#7c3aed',
  },
  {
    id: 'futureRiskOnly',
    label: 'Future risk only — 65th pctile',
    threshold: 65,
    cohortMode: 'Future risk only',
    n: 22800,
    eventRate: 8.2,
    accrualMonthly: 226,
    timeToEnroll: 13.3,
    generalizability: 64,
    endpointFeasibility: 79,
    color: '#0891b2',
  },
];
