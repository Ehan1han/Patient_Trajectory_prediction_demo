// Mock data for Patient Audit Studio
// Patient: PT-29481 — James R. Holloway

export const mockPatient = {
  id: 'PT-29481',
  mrn: 'MRN-884-2197',
  name: 'J.R. Holloway',
  age: 67,
  sex: 'Male',
  dob: '1958-11-14',
  race: 'White / Non-Hispanic',
  site: 'Memorial Cancer Center',
  region: 'Northeast',
  followUpYears: 5.2,
  dataRecency: '2026-03-01',
  cohortTags: ['ARTEMIS-01', 'Enriched (65th pctile)', 'High-risk'],
  riskScore: 83,
  riskPercentile: 83,
  targetCondition: 'Incident NSCLC',
  horizon: '36 months',
  modelVersion: 'ARTEMIS-RS v2.1',
  anchorDate: '2026-03-01',
  reasonSurfaced: 'High predicted risk — 83rd percentile NSCLC score',
  cohortProvenance: {
    cohort: 'ARTEMIS-01 Enriched Cohort',
    scenario: 'Base case — 65th pctile',
    threshold: '65th percentile (Hybrid mode)',
    targetCondition: 'Incident NSCLC within 36 months',
    endpoint: 'Confirmed NSCLC incidence (primary)',
    reason: 'High risk — 83rd pctile score, COPD + heavy smoker + GGO on prior CT',
  },
};

export const majorDiagnoses = [
  { code: 'J44.1', label: 'COPD (moderate)', since: '2018-04' },
  { code: 'I10', label: 'Hypertension', since: '2015-09' },
  { code: 'E11.9', label: 'Type 2 Diabetes', since: '2019-06' },
  { code: 'I25.10', label: 'CAD — stent placed', since: '2020-08' },
  { code: 'F17.210', label: 'Tobacco use disorder', since: '2014-01' },
  { code: 'Z87.891', label: 'Hx: tobacco use (quit attempt 2021)', since: '2021-03' },
];

export const medications = [
  { name: 'Tiotropium (Spiriva)', class: 'LAMA', since: '2018-05', active: true },
  { name: 'Metformin 1000mg', class: 'Biguanide', since: '2019-07', active: true },
  { name: 'Lisinopril 10mg', class: 'ACE inhibitor', since: '2015-10', active: true },
  { name: 'Aspirin 81mg', class: 'Antiplatelet', since: '2020-09', active: true },
  { name: 'Atorvastatin 40mg', class: 'Statin', since: '2020-09', active: true },
  { name: 'Albuterol PRN', class: 'SABA', since: '2018-05', active: true },
  { name: 'Sertraline 50mg', class: 'SSRI', since: '2022-01', active: false },
];

// Timeline events — all dates relative to anchor 2026-03-01
// months from 2020-01 (relative = month offset from 2020-01-01)
export const timelineEvents = [
  // Diagnoses
  { id: 'e1', type: 'diagnosis', date: '2015-09', rel: -52, dur: 114, label: 'Hypertension', code: 'I10', lane: 'diagnoses', detail: 'Essential hypertension documented on routine visit. BP 148/92.' },
  { id: 'e2', type: 'diagnosis', date: '2018-04', rel: -21, dur: 83, label: 'COPD (moderate)', code: 'J44.1', lane: 'diagnoses', detail: 'GOLD Stage II COPD. FEV1/FVC 0.62. FEV1 62% predicted. Spirometry-confirmed.' },
  { id: 'e3', type: 'diagnosis', date: '2019-06', rel: -9, dur: 71, label: 'Type 2 Diabetes', code: 'E11.9', lane: 'diagnoses', detail: 'HbA1c 7.4% at diagnosis. Initiated metformin.' },
  { id: 'e4', type: 'diagnosis', date: '2020-08', rel: 7, dur: 2, label: 'CAD — stent placed', code: 'I25.10', lane: 'diagnoses', detail: 'NSTEMI. Percutaneous coronary intervention — drug-eluting stent to LAD.' },
  // Procedures
  { id: 'e5', type: 'procedure', date: '2020-08', rel: 7, dur: 1, label: 'PCI — DES to LAD', code: '92928', lane: 'procedures', detail: 'Successful percutaneous coronary intervention with drug-eluting stent placement.' },
  // Labs
  { id: 'e6', type: 'lab', date: '2021-06', rel: 17, dur: 1, label: 'CEA mildly elevated (3.8)', code: 'CEA', lane: 'labs', detail: 'Serum CEA 3.8 ng/mL (ref <3.0). Nonspecific; repeat recommended.' },
  { id: 'e7', type: 'lab', date: '2022-09', rel: 32, dur: 1, label: 'CEA 4.6 (trending up)', code: 'CEA', lane: 'labs', detail: 'CEA 4.6 ng/mL. Trending upward. Pulmonology referral placed.' },
  { id: 'e8', type: 'lab', date: '2024-02', rel: 49, dur: 1, label: 'PFTs — FEV1 58% pred.', code: 'PFT', lane: 'labs', detail: 'FEV1/FVC 0.59. FEV1 58% predicted. Mild progression of COPD.' },
  // Imaging
  { id: 'e9', type: 'imaging', date: '2022-10', rel: 33, dur: 2, label: 'CT chest — 6mm GGO, RUL', code: 'CT', lane: 'imaging', detail: 'CT chest: 6mm ground-glass opacity, right upper lobe. Fleischner Society: 6-month follow-up CT recommended.' },
  { id: 'e10', type: 'imaging', date: '2023-04', rel: 39, dur: 2, label: 'CT chest — 7mm GGO, stable', code: 'CT', lane: 'imaging', detail: 'Follow-up CT: GGO stable at 7mm. No new lesions. Continue surveillance annually.' },
  { id: 'e11', type: 'imaging', date: '2024-04', rel: 51, dur: 3, label: 'CT chest — 9mm GGO, mild growth', code: 'CT', lane: 'imaging', detail: 'Annual CT: GGO now 9mm, mild growth. Pulmonologist recommends PET-CT and biopsy consideration.' },
  // Medications
  { id: 'e12', type: 'medication', date: '2018-05', rel: -20, dur: 82, label: 'Spiriva (tiotropium)', code: 'MED', lane: 'medications', detail: 'Tiotropium 18mcg/day initiated for moderate COPD management.' },
  { id: 'e13', type: 'medication', date: '2021-03', rel: 14, dur: 6, label: 'Varenicline (cessation attempt)', code: 'MED', lane: 'medications', detail: 'Varenicline initiated. Patient reports 60 pack-year history. Quit attempt unsuccessful at 6 months.' },
  // Encounters
  { id: 'e14', type: 'encounter', date: '2021-01', rel: 12, dur: 1, label: 'Pulmonology referral', lane: 'encounters', detail: 'Referred to pulmonology for COPD management and elevated CEA.' },
  { id: 'e15', type: 'encounter', date: '2024-06', rel: 53, dur: 2, label: 'Pulmonology follow-up (GGO)', lane: 'encounters', detail: 'Discussion of 9mm GGO growth. PET-CT ordered. Low-dose CT screening protocol initiated.' },
  // NLP phenotypes
  { id: 'e16', type: 'phenotype', date: '2022-01', rel: 24, dur: 4, label: 'NLP: heavy smoker — confirmed', code: 'NLP', lane: 'phenotypes', detail: 'Note-derived: "60 pack-year history, active smoker." Extracted from pulmonology note 2022-01-14.' },
  { id: 'e17', type: 'phenotype', date: '2024-05', rel: 52, dur: 3, label: 'NLP: dyspnea on exertion', code: 'NLP', lane: 'phenotypes', detail: 'Extracted from primary care note: "progressive dyspnea on exertion, worsening over 3 months."' },
];

// Future conditions (rollout-derived)
export const futureConditions = [
  {
    id: 'fc1',
    condition: 'Incident NSCLC within 36 months',
    type: 'target',
    probability: 12.3,
    positiveRollouts: 184,
    totalRollouts: 1500,
    medianTTE: 14.2,
    p25TTE: 8.4,
    p75TTE: 22.1,
    uncertainty: 'Moderate',
    severity: 'Stage I–II likely (68% of positive rollouts)',
    enrichmentRelevant: true,
  },
  {
    id: 'fc2',
    condition: 'COPD exacerbation requiring hospitalization',
    type: 'secondary',
    probability: 34.8,
    positiveRollouts: 522,
    totalRollouts: 1500,
    medianTTE: 8.6,
    p25TTE: 4.1,
    p75TTE: 18.3,
    uncertainty: 'Low',
    severity: 'Moderate severity (52% moderate, 48% severe)',
    enrichmentRelevant: false,
  },
  {
    id: 'fc3',
    condition: 'Advanced-stage lung lesion (≥T2)',
    type: 'secondary',
    probability: 7.1,
    positiveRollouts: 107,
    totalRollouts: 1500,
    medianTTE: 19.8,
    p25TTE: 12.1,
    p75TTE: 28.4,
    uncertainty: 'High',
    severity: 'Stage II–III predominant',
    enrichmentRelevant: true,
  },
  {
    id: 'fc4',
    condition: 'Cardiac event (ACS / decompensation)',
    type: 'secondary',
    probability: 18.2,
    positiveRollouts: 273,
    totalRollouts: 1500,
    medianTTE: 11.4,
    p25TTE: 5.8,
    p75TTE: 20.2,
    uncertainty: 'Moderate',
    severity: 'NSTEMI / decompensation mix',
    enrichmentRelevant: false,
  },
  {
    id: 'fc5',
    condition: 'Pulmonary biopsy or surgical workup',
    type: 'operational',
    probability: 28.4,
    positiveRollouts: 426,
    totalRollouts: 1500,
    medianTTE: 6.2,
    p25TTE: 3.0,
    p75TTE: 12.8,
    uncertainty: 'Low',
    severity: 'Diagnostic (transthoracic biopsy most common)',
    enrichmentRelevant: true,
  },
];

// TTE histogram for target condition
export const tteHistogram = [
  { bin: '0–3 mo', count: 12 },
  { bin: '3–6 mo', count: 18 },
  { bin: '6–9 mo', count: 26 },
  { bin: '9–12 mo', count: 31 },
  { bin: '12–15 mo', count: 28 },
  { bin: '15–18 mo', count: 22 },
  { bin: '18–21 mo', count: 19 },
  { bin: '21–24 mo', count: 14 },
  { bin: '24–30 mo', count: 9 },
  { bin: '30–36 mo', count: 5 },
];

// Pathway clusters
export const pathwayClusters = [
  {
    id: 'c1',
    label: 'Diagnostic escalation',
    description: 'GGO grows → PET-CT → biopsy → NSCLC confirmed',
    prevalence: 48,
    rolloutCount: 89,
    medianTTE: 11.4,
    targetEvent: 'NSCLC confirmed',
    color: '#3370e8',
  },
  {
    id: 'c2',
    label: 'Acute respiratory presentation',
    description: 'COPD exacerbation → CT incidental finding → expedited workup',
    prevalence: 28,
    rolloutCount: 51,
    medianTTE: 8.2,
    targetEvent: 'NSCLC confirmed',
    color: '#7c3aed',
  },
  {
    id: 'c3',
    label: 'Gradual clinical deterioration',
    description: 'Slow decline, late presentation — symptoms drive workup',
    prevalence: 14,
    rolloutCount: 26,
    medianTTE: 24.8,
    targetEvent: 'NSCLC confirmed',
    color: '#0891b2',
  },
  {
    id: 'c4',
    label: 'Screening-detected (LDCT)',
    description: 'Protocol LDCT catch — no symptomatic presentation',
    prevalence: 10,
    rolloutCount: 18,
    medianTTE: 14.6,
    targetEvent: 'NSCLC confirmed',
    color: '#059669',
  },
];

// Sample rollouts
export const rollouts = Array.from({ length: 20 }, (_, i) => {
  const positive = i < 12;
  const cluster = pathwayClusters[Math.floor(Math.random() * (positive ? 4 : 1))];
  return {
    id: `R-${String(i + 1).padStart(4, '0')}`,
    positive,
    tte: positive ? +(6 + Math.random() * 26).toFixed(1) : null,
    cluster: positive ? cluster.label : 'No target event',
    clusterColor: positive ? cluster.color : '#94a3b8',
    precursors: positive
      ? ['GGO growth on CT', 'CEA trend up', 'PET-CT ordered'].slice(0, 1 + Math.floor(Math.random() * 3))
      : ['No significant escalation'],
    confidence: positive ? ['High', 'Moderate', 'Moderate', 'Low'][Math.floor(Math.random() * 4)] : 'High',
    weight: +(0.5 + Math.random() * 0.5).toFixed(3),
  };
});

// Rollout timeline events — simulated future sequences for each rollout
// Each rollout gets a sequence of events that would appear on the timeline after the anchor
export const rolloutTimelines = {
  'R-0001': [
    { id: 'rf1', type: 'imaging', date: '+3 mo', relFromAnchor: 3, dur: 2, label: 'CT surveillance ordered', lane: 'imaging', detail: 'Low-dose CT ordered per screening protocol.' },
    { id: 'rf2', type: 'imaging', date: '+6 mo', relFromAnchor: 6, dur: 3, label: 'GGO growth 9mm→12mm', lane: 'imaging', detail: 'Follow-up CT: GGO increased to 12mm. PET-CT recommended.' },
    { id: 'rf3', type: 'procedure', date: '+8 mo', relFromAnchor: 8, dur: 2, label: 'PET-CT positive', lane: 'procedures', detail: 'PET-CT shows FDG-avid lesion in RUL. SUVmax 4.2. Biopsy recommended.' },
    { id: 'rf4', type: 'procedure', date: '+10 mo', relFromAnchor: 10, dur: 1, label: 'Transthoracic biopsy', lane: 'procedures', detail: 'CT-guided percutaneous biopsy of RUL lesion.' },
    { id: 'rf5', type: 'diagnosis', date: '+11 mo', relFromAnchor: 11, dur: 2, label: 'NSCLC confirmed — Stage IA', lane: 'diagnoses', detail: 'Pathology: adenocarcinoma, well-differentiated. Stage IA (T1bN0M0). Target event.' },
  ],
  'R-0002': [
    { id: 'rf6', type: 'diagnosis', date: '+2 mo', relFromAnchor: 2, dur: 3, label: 'COPD exacerbation', lane: 'diagnoses', detail: 'Severe COPD exacerbation requiring hospitalization.' },
    { id: 'rf7', type: 'imaging', date: '+3 mo', relFromAnchor: 3, dur: 2, label: 'CT chest — incidental mass', lane: 'imaging', detail: 'CT during hospitalization: new 15mm solid nodule, LUL. Incidental finding.' },
    { id: 'rf8', type: 'procedure', date: '+4 mo', relFromAnchor: 4, dur: 2, label: 'PET-CT positive', lane: 'procedures', detail: 'PET-CT: FDG-avid solid nodule LUL. SUVmax 5.8.' },
    { id: 'rf9', type: 'diagnosis', date: '+6 mo', relFromAnchor: 6, dur: 2, label: 'NSCLC confirmed — Stage IB', lane: 'diagnoses', detail: 'Biopsy: squamous cell carcinoma. Stage IB. Expedited workup pathway.' },
  ],
  'R-0003': [
    { id: 'rf10', type: 'imaging', date: '+6 mo', relFromAnchor: 6, dur: 2, label: 'CT surveillance — stable GGO', lane: 'imaging', detail: 'GGO stable at 9mm. Continue annual surveillance.' },
    { id: 'rf11', type: 'imaging', date: '+18 mo', relFromAnchor: 18, dur: 3, label: 'CT — GGO growth to 14mm', lane: 'imaging', detail: 'Annual CT: GGO now 14mm with new solid component. Suspicious.' },
    { id: 'rf12', type: 'procedure', date: '+20 mo', relFromAnchor: 20, dur: 2, label: 'Bronchoscopy + biopsy', lane: 'procedures', detail: 'Bronchoscopic biopsy of RUL lesion with solid component.' },
    { id: 'rf13', type: 'diagnosis', date: '+22 mo', relFromAnchor: 22, dur: 2, label: 'NSCLC confirmed — Stage IIA', lane: 'diagnoses', detail: 'Adenocarcinoma with micropapillary features. Stage IIA. Gradual decline pathway.' },
  ],
  'R-0004': [
    { id: 'rf14', type: 'imaging', date: '+4 mo', relFromAnchor: 4, dur: 2, label: 'LDCT screening — nodule detected', lane: 'imaging', detail: 'Protocol LDCT: 8mm solid nodule RML. New finding, not present on prior.' },
    { id: 'rf15', type: 'imaging', date: '+7 mo', relFromAnchor: 7, dur: 3, label: 'Follow-up CT — growth confirmed', lane: 'imaging', detail: '3-month follow-up: nodule 11mm, growing. PET ordered.' },
    { id: 'rf16', type: 'procedure', date: '+9 mo', relFromAnchor: 9, dur: 2, label: 'PET-CT + biopsy', lane: 'procedures', detail: 'PET-positive. Same-session biopsy performed.' },
    { id: 'rf17', type: 'diagnosis', date: '+10 mo', relFromAnchor: 10, dur: 2, label: 'NSCLC confirmed — Stage IA', lane: 'diagnoses', detail: 'Screening-detected adenocarcinoma. Early stage. Best prognosis pathway.' },
  ],
  // Negative rollouts — no target event
  'R-0013': [
    { id: 'rf18', type: 'imaging', date: '+6 mo', relFromAnchor: 6, dur: 2, label: 'CT surveillance — stable', lane: 'imaging', detail: 'GGO stable at 9mm. No suspicious changes.' },
    { id: 'rf19', type: 'imaging', date: '+18 mo', relFromAnchor: 18, dur: 2, label: 'Annual CT — stable', lane: 'imaging', detail: 'Annual surveillance CT: GGO unchanged. No new findings.' },
    { id: 'rf20', type: 'encounter', date: '+24 mo', relFromAnchor: 24, dur: 3, label: 'Routine follow-up — no events', lane: 'encounters', detail: 'No significant escalation over 36-month horizon.' },
  ],
};

// Default rollout timeline for rollouts without specific data
export const defaultPositiveRolloutTimeline = [
  { id: 'rfd1', type: 'imaging', date: '+4 mo', relFromAnchor: 4, dur: 2, label: 'CT surveillance', lane: 'imaging', detail: 'Surveillance CT ordered.' },
  { id: 'rfd2', type: 'imaging', date: '+8 mo', relFromAnchor: 8, dur: 3, label: 'Imaging escalation', lane: 'imaging', detail: 'New or growing finding on follow-up imaging.' },
  { id: 'rfd3', type: 'procedure', date: '+11 mo', relFromAnchor: 11, dur: 2, label: 'Diagnostic workup', lane: 'procedures', detail: 'Diagnostic procedure performed based on imaging.' },
  { id: 'rfd4', type: 'diagnosis', date: '+14 mo', relFromAnchor: 14, dur: 2, label: 'Target event confirmed', lane: 'diagnoses', detail: 'Target condition confirmed via pathology.' },
];

export const defaultNegativeRolloutTimeline = [
  { id: 'rfn1', type: 'imaging', date: '+6 mo', relFromAnchor: 6, dur: 2, label: 'CT — stable', lane: 'imaging', detail: 'Surveillance imaging shows stability.' },
  { id: 'rfn2', type: 'encounter', date: '+18 mo', relFromAnchor: 18, dur: 2, label: 'Routine follow-up', lane: 'encounters', detail: 'Routine clinical follow-up. No escalation.' },
  { id: 'rfn3', type: 'encounter', date: '+36 mo', relFromAnchor: 36, dur: 2, label: 'End of horizon — no event', lane: 'encounters', detail: 'No target event within observation horizon.' },
];

// Counterfactual mock data
export const counterfactualMutations = [
  { id: 'm1', type: 'add', category: 'Imaging', label: 'Add: Low-dose CT screening (baseline)', detail: 'Introduce LDCT at month −6 from anchor', timing: '−6 months' },
  { id: 'm2', type: 'add', category: 'Medication', label: 'Add: Smoking cessation (successful)', detail: 'Mark cessation as successful at month 0', timing: 'Anchor' },
  { id: 'm3', type: 'remove', category: 'Diagnosis', label: 'Remove: COPD diagnosis', detail: 'Counterfactual: patient without COPD history', timing: 'Historical' },
];

export const counterfactualResults = {
  reference: {
    probability: 12.3,
    medianTTE: 14.2,
    positiveRollouts: 184,
    repScore: null,
  },
  mutated: {
    probability: 7.8,
    medianTTE: 18.6,
    positiveRollouts: 117,
    delta: -4.5,
    deltaTTE: +4.4,
    newlyElevated: ['Cardiac event risk (+2.1%)', 'Hospitalization (+3.4%)'],
    reduced: ['NSCLC incidence (−4.5%)', 'Biopsy burden (−8.2%)'],
  },
};

// Cohort patient list (for search from cohort)
export const cohortPatients = [
  { id: 'PT-29481', age: 67, sex: 'M', riskScore: 83, topEvent: 'NSCLC / 36 mo', medTTE: 14.2, uncertainty: 'Moderate', tags: ['COPD', 'Heavy smoker', 'GGO'] },
  { id: 'PT-18832', age: 71, sex: 'F', riskScore: 79, topEvent: 'NSCLC / 36 mo', medTTE: 18.1, uncertainty: 'Low', tags: ['Ex-smoker', 'T2DM'] },
  { id: 'PT-44120', age: 63, sex: 'M', riskScore: 76, topEvent: 'NSCLC / 36 mo', medTTE: 21.4, uncertainty: 'Moderate', tags: ['Active smoker', 'CAD'] },
  { id: 'PT-55671', age: 69, sex: 'M', riskScore: 74, topEvent: 'NSCLC / 36 mo', medTTE: 24.8, uncertainty: 'High', tags: ['Asbestos exposure', 'COPD'] },
  { id: 'PT-33019', age: 58, sex: 'F', riskScore: 72, topEvent: 'NSCLC / 36 mo', medTTE: 17.3, uncertainty: 'Low', tags: ['Active smoker'] },
  { id: 'PT-61440', age: 74, sex: 'M', riskScore: 71, topEvent: 'NSCLC / 36 mo', medTTE: 19.9, uncertainty: 'Moderate', tags: ['COPD', 'Ex-smoker', 'Emphysema'] },
  { id: 'PT-27809', age: 66, sex: 'F', riskScore: 70, topEvent: 'NSCLC / 36 mo', medTTE: 22.6, uncertainty: 'Moderate', tags: ['T2DM', 'Heavy smoker'] },
  { id: 'PT-48234', age: 60, sex: 'M', riskScore: 68, topEvent: 'NSCLC / 36 mo', medTTE: 26.1, uncertainty: 'High', tags: ['Active smoker', 'Pulm. nodule'] },
];
