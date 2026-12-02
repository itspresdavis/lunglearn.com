import { isPubliclyReadable } from "@/lib/editorial";
import type { EditorialRecord, Reference } from "@/lib/editorial";

const diseaseDraft: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const gina: Reference = {
  title: "Global Strategy for Asthma Management and Prevention",
  source: "Global Initiative for Asthma",
  url: "https://ginasthma.org/",
  accessed: "2026-11-23",
  note: "Use the current strategy report. This entry is not a reproduction of it.",
};

const gold: Reference = {
  title: "Global Strategy for Prevention, Diagnosis and Management of COPD",
  source: "Global Initiative for Chronic Obstructive Lung Disease",
  url: "https://goldcopd.org/",
  accessed: "2026-11-23",
};

const berlin: Reference = {
  title: "Acute respiratory distress syndrome: the Berlin definition",
  source: "The ARDS Definition Task Force. JAMA",
  url: "https://doi.org/10.1001/jama.2012.5669",
  published: "2012",
};

const openstax: Reference = {
  title: "Anatomy and Physiology 2e, The Lungs",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs",
  accessed: "2026-11-23",
};

export type Disease = {
  slug: string;
  title: string;
  synonyms: string[];
  systems: string[];
  categories: string[];
  definition: string;
  epidemiology: string | null;
  etiology: string;
  risks: string[];
  pathophysiology: string;
  signs: string[];
  diagnostics: string;
  labs: string;
  abg: string | null;
  pft: string | null;
  imaging: string;
  management: string;
  respiratoryCare: string;
  complications: string[];
  prognosis: string;
  differential: string[];
  anatomy: string[];
  medications: string[];
  lessons: string[];
  references: Reference[];
  editorial: EditorialRecord;
};

function disease({
  editorial = { ...diseaseDraft, corrections: [] },
  ...entry
}: Omit<Disease, "editorial"> & { editorial?: EditorialRecord }): Disease {
  return { ...entry, editorial };
}

export const diseases: Disease[] = [
  disease({
    slug: "asthma",
    title: "Asthma",
    synonyms: ["Reactive airway disease is not a synonym"],
    systems: ["Respiratory"],
    categories: ["Obstructive", "Airway"],
    definition:
      "Asthma is a chronic airway disease of variable airflow limitation, with symptoms that change over time and in intensity, and with airway hyperresponsiveness and inflammation.",
    epidemiology: null,
    etiology:
      "Many people have an allergic pattern. Others do not. Viral illness, exercise, cold air, workplace exposures, and drugs such as beta blockers or NSAIDs can provoke symptoms in susceptible people. A trigger is not the same thing as the underlying disease.",
    risks: [
      "A personal or family history of atopy",
      "Occupational sensitizers",
      "Uncontrolled symptoms and recent exacerbations, which raise the risk of the next exacerbation",
    ],
    pathophysiology:
      "Inflamed, twitchy airways narrow because smooth muscle constricts, mucosa swells, and mucus occupies the lumen. The narrowing varies. That variability is the point. Between attacks the airway can be nearly normal, which is why a single normal examination does not retire the diagnosis.",
    signs: [
      "Episodic wheeze, cough, chest tightness, or dyspnea",
      "Symptoms that are worse at night or with triggers",
      "A prolonged expiratory phase during an attack",
    ],
    diagnostics:
      "The history of variable symptoms comes first. Spirometry that shows obstruction and a meaningful bronchodilator response supports the diagnosis. A normal spirometry on a quiet day does not erase a convincing history. Bronchial challenge testing is a specialist test, not a bedside one.",
    labs: "No blood test diagnoses asthma. Eosinophils and exhaled nitric oxide are used in specialist assessment. They are not required to recognize an attack.",
    abg: "Mild and moderate attacks usually show a low PaCO2 because the person is breathing hard. A normal or rising PaCO2 in someone who is exhausted is a warning that ventilation is failing. It is not a required finding, and it is not something to wait for.",
    pft: "Obstruction with a bronchodilator response is the classic laboratory picture. Variability means the test can be normal between attacks.",
    imaging:
      "A chest radiograph is often normal. It is used to look for complications and for other diagnoses, not to prove asthma.",
    management:
      "GINA describes inhaled corticosteroids as the foundation of control for most adolescents and adults, with a reliever for symptoms, and a written plan for worsening. This sentence is an orientation to that strategy. It is not a dose, and it is not permission to start or stop a medicine.",
    respiratoryCare:
      "During an attack the therapist watches work of breathing, aeration, and the response to inhaled bronchodilator. Silent chest, falling mental status, and a rising carbon dioxide are more important than the presence of a wheeze. Oxygen is titrated to the saturation range the team has chosen. It is not automatically turned to 100 percent and forgotten.",
    complications: [
      "Respiratory failure",
      "Pneumothorax, uncommon but real",
      "Medication adverse effects, including tremor from beta agonists and the systemic effects of frequent corticosteroids",
    ],
    prognosis:
      "Many people live ordinary lives when the disease is controlled. Deaths still occur, often in people whose recent control was poor. Control is not the same as cure.",
    differential: [
      "COPD",
      "Vocal cord dysfunction",
      "Heart failure",
      "Airway foreign body",
      "Bronchiectasis",
    ],
    anatomy: ["text-lung", "text-alveolus"],
    medications: ["albuterol", "ipratropium", "budesonide"],
    lessons: ["mechanics-of-breathing"],
    references: [gina, openstax],
  }),
  disease({
    slug: "copd",
    title: "Chronic obstructive pulmonary disease",
    synonyms: ["COPD"],
    systems: ["Respiratory"],
    categories: ["Obstructive"],
    definition:
      "COPD is a common, preventable, and treatable disease characterized by persistent respiratory symptoms and airflow limitation from airway or alveolar abnormalities, usually from significant exposure to noxious particles or gases.",
    epidemiology: null,
    etiology:
      "Cigarette smoke is the dominant exposure in many countries. Biomass fuel, occupational dusts, and host factors including severe early-life illness and alpha-1 antitrypsin deficiency also contribute. Smoke exposure is not required for the label, and not everyone who smokes develops the disease.",
    risks: [
      "Tobacco smoke",
      "Indoor and occupational pollutants",
      "Childhood factors that reduce the peak lung function a person ever reaches",
    ],
    pathophysiology:
      "Small airways narrow and are destroyed, and alveolar walls can be lost. Emptying slows. Air is trapped. The work of breathing rises, and ventilation-perfusion mismatch lowers oxygen. Emphysema and chronic bronchitis are overlapping patterns inside this umbrella, not two cleanly separate patients.",
    signs: [
      "Progressive dyspnea",
      "Chronic cough and sputum in many, not all",
      "Wheeze, distant breath sounds, and a barrel chest in advanced disease",
    ],
    diagnostics:
      "Spirometry after a bronchodilator is required for the diagnosis in the GOLD framework: a FEV1/FVC ratio below 0.70. Symptoms and exposures without spirometry are a suspicion, not a diagnosis. The fixed ratio can over-call disease in older adults, which GOLD discusses and which a single textbook sentence should not hide.",
    labs: "A blood count may show secondary erythrocytosis. Alpha-1 antitrypsin testing is considered in specified younger or familial patterns. Arterial blood gas is for selected severe or hospitalized patients, not for every clinic visit.",
    abg: "Chronic disease can show hypoxemia and, later, chronic hypercapnia with a compensated pH. An acute rise in PaCO2 with a falling pH is a different problem from the person's baseline.",
    pft: "Persistent obstruction after bronchodilator. Lung volumes may show hyperinflation. Diffusing capacity falls when alveolar surface is lost.",
    imaging:
      "Radiographs may show hyperinflation and, in emphysema, attenuated vessels. CT characterizes emphysema and looks for other disease. It is not required to make the spirometric diagnosis.",
    management:
      "GOLD organizes care around smoking cessation, vaccination, inhaled bronchodilators, pulmonary rehabilitation, oxygen for people who meet hypoxemia criteria, and noninvasive ventilation for selected exacerbations with acute hypercapnic failure. Inhaled corticosteroids are added for specific exacerbation patterns, not for everyone. Doses and eligibility live in the current report.",
    respiratoryCare:
      "The therapist's work includes the bronchodilator, oxygen titration, noninvasive ventilation when it is used, airway clearance when secretions are a problem, and the discipline not to over-oxygenate a person who chronically retains carbon dioxide. Target saturations are a clinical decision. This page does not set one.",
    complications: [
      "Acute exacerbations",
      "Respiratory failure",
      "Pulmonary hypertension",
      "Weight loss and muscle loss",
      "Coexisting heart disease",
    ],
    prognosis:
      "The disease is progressive in many people and highly variable. Exacerbation history and the severity of obstruction both matter. Neither one is destiny for an individual.",
    differential: [
      "Asthma",
      "Bronchiectasis",
      "Heart failure",
      "Tuberculosis and other chronic infections",
    ],
    anatomy: ["text-lung", "text-alveolus"],
    medications: ["albuterol", "ipratropium", "tiotropium"],
    lessons: ["mechanics-of-breathing"],
    references: [gold, openstax],
  }),
  disease({
    slug: "emphysema",
    title: "Emphysema",
    synonyms: [],
    systems: ["Respiratory"],
    categories: ["Obstructive", "COPD pattern"],
    definition:
      "Emphysema is permanent enlargement of air spaces distal to the terminal bronchiole, with destruction of their walls and without obvious fibrosis.",
    epidemiology: null,
    etiology:
      "The same exposures that drive COPD, especially tobacco smoke, and inherited alpha-1 antitrypsin deficiency, which tends to cause earlier basal-predominant disease.",
    risks: ["Smoking", "Alpha-1 antitrypsin deficiency"],
    pathophysiology:
      "Alveolar walls disappear. Surface for gas exchange shrinks. Radial traction on small airways is lost, so they collapse on exhalation. The lung becomes highly compliant and poorly elastic. Air trapping follows.",
    signs: [
      "Dyspnea out of proportion to cough in the classic description",
      "Pursed-lip breathing and a thin body habitus are textbook pictures, not requirements",
    ],
    diagnostics:
      "Emphysema is a structural diagnosis, best seen on CT, usually inside a person who also has COPD on spirometry. Spirometry alone cannot draw the holes in the lung.",
    labs: "Alpha-1 antitrypsin level when the pattern suggests it.",
    abg: "Hypoxemia is common in advanced disease. Hypercapnia is not required for the label.",
    pft: "Obstruction, high lung volumes, and a low diffusing capacity form the classic combination.",
    imaging:
      "CT shows regions of low attenuation. Centrilobular disease is typically upper-lobe in smokers. Panlobular disease is the pattern associated with alpha-1 antitrypsin deficiency.",
    management:
      "Care is the care of COPD, plus specific evaluation for deficiency and, in highly selected people at specialist centers, procedures that remove or bypass destroyed lung. This page does not select those people.",
    respiratoryCare:
      "Teach exhalation that is long enough for a slow time constant, watch for dynamic hyperinflation, and do not chase a normal carbon dioxide in someone whose baseline is not normal.",
    complications: ["Pneumothorax", "Respiratory failure", "Cachexia"],
    prognosis:
      "Destruction that has already happened does not regrow. Removing the exposure slows further injury. Functional decline varies.",
    differential: ["Asthma", "Bronchiectasis", "Constrictive bronchiolitis"],
    anatomy: ["text-alveolus", "text-lung"],
    medications: ["albuterol", "tiotropium"],
    lessons: ["mechanics-of-breathing"],
    references: [gold, openstax],
  }),
  disease({
    slug: "chronic-bronchitis",
    title: "Chronic bronchitis",
    synonyms: [],
    systems: ["Respiratory"],
    categories: ["Obstructive", "COPD pattern"],
    definition:
      "Chronic bronchitis is a clinical definition: cough with sputum on most days, for at least three months, in each of two successive years, when other causes of chronic cough have been considered.",
    epidemiology: null,
    etiology:
      "Ongoing irritation of the bronchi, most often from tobacco smoke.",
    risks: ["Smoking", "Other inhaled irritants"],
    pathophysiology:
      "Submucosal glands enlarge and goblet cells increase. The airway produces more mucus than its cilia can clear. Small-airway inflammation adds obstruction. The definition itself does not require spirometry, but many of these patients also have COPD.",
    signs: [
      "A productive cough meeting the time course",
      "Wheeze and dyspnea when obstruction is also present",
    ],
    diagnostics:
      "The diagnosis is the history, after other causes of chronic cough and sputum have been considered. Spirometry then asks whether COPD is also present.",
    labs: "Sputum studies look for infection when the person is acutely worse. They do not make the chronic diagnosis.",
    abg: null,
    pft: "May be normal, or may show the obstruction of COPD. The clinical definition and the spirometric definition answer different questions.",
    imaging:
      "Used to look for bronchiectasis, mass, and infection. It does not prove chronic bronchitis.",
    management:
      "Remove the irritant. Treat COPD and infection when they are actually present. Routine antibiotics for chronic sputum are not the definition of care.",
    respiratoryCare:
      "Airway clearance has a role when secretions are retained. It is not useful theater for a dry cough.",
    complications: ["Repeated infection", "Progression of obstruction"],
    prognosis:
      "The cough can improve when the exposure stops. Established obstruction is less forgiving.",
    differential: ["Asthma", "Bronchiectasis", "Tuberculosis", "Heart failure"],
    anatomy: ["fma-7394", "text-lung"],
    medications: ["albuterol", "ipratropium"],
    lessons: ["airway-nose-to-alveolus"],
    references: [gold],
  }),
  disease({
    slug: "pneumonia",
    title: "Pneumonia",
    synonyms: ["Lung infection with consolidation"],
    systems: ["Respiratory"],
    categories: ["Infection"],
    definition:
      "Pneumonia is infection of the lung parenchyma. The usual bedside picture is new respiratory symptoms, systemic signs of infection, and a new infiltrate. Each of those can be missing.",
    epidemiology: null,
    etiology:
      "Bacteria, viruses, and less often fungi and other organisms. The likely organism depends on where the infection was acquired and on the person's immune system. This page does not list an empiric antibiotic.",
    risks: [
      "Age",
      "Chronic lung disease",
      "Aspiration",
      "Immunosuppression",
      "Recent viral illness",
    ],
    pathophysiology:
      "Microbes and the inflammatory response fill alveoli with exudate. The filled units still receive some blood, so poorly oxygenated blood passes through them. That is shunt. Fever and the work of breathing raise metabolic demand at the same time.",
    signs: [
      "Cough, fever, dyspnea, and pleuritic pain are common and not required",
      "Focal crackles or bronchial breath sounds",
      "Older adults may present with confusion and no impressive fever",
    ],
    diagnostics:
      "A chest image and the clinical picture. Microbiologic testing is pursued according to severity and the setting. A negative sputum culture does not mean the person is well.",
    labs: "Leukocytosis is common and absent often enough that it cannot rule the disease out. Lactate and blood pressure matter when sepsis is the question.",
    abg: "Hypoxemia is common in significant disease. The PaCO2 depends on whether the person can still ventilate. Respiratory alkalosis is common early. Fatigue reverses that.",
    pft: "Not an acute test. Do not send a dyspneic person to a pulmonary function lab to diagnose pneumonia.",
    imaging:
      "Lobar or patchy consolidation. Radiographs miss some infiltrates that CT shows, and they lag behind clinical recovery. An image is one piece of the judgment.",
    management:
      "Antimicrobial choice, source, and duration are decisions for the treating clinician using local resistance and the current guideline. Supportive care includes oxygen when saturation is low, fluids when perfusion is poor, and ventilation when the person is failing. This entry deliberately contains no drug name as a default regimen.",
    respiratoryCare:
      "Oxygen, ventilatory support, and secretion clearance when secretions are actually a problem. Position and oral care matter in people who cannot protect the airway. A nebulizer does not treat alveolar pus.",
    complications: [
      "Sepsis",
      "Empyema and parapneumonic effusion",
      "Respiratory failure",
      "Acute respiratory distress syndrome",
    ],
    prognosis:
      "Most otherwise healthy adults recover. Mortality rises with age, comorbidity, and shock. A severity score is a research and triage tool, not a sentence.",
    differential: [
      "Heart failure",
      "Pulmonary embolism",
      "Atelectasis",
      "Acute eosinophilic and inflammatory pneumonias",
      "Lung cancer with post-obstructive infection",
    ],
    anatomy: ["text-alveolus", "text-lung", "text-pleura"],
    medications: [],
    lessons: ["oxygen-content-and-delivery"],
    references: [openstax],
  }),
  disease({
    slug: "ards",
    title: "Acute respiratory distress syndrome",
    synonyms: ["ARDS"],
    systems: ["Respiratory"],
    categories: ["Respiratory failure"],
    definition:
      "The Berlin definition describes ARDS as acute hypoxemic respiratory failure, within a week of a known insult, with bilateral opacities not fully explained by effusion, collapse, or nodules, not fully explained by heart failure, and with impaired oxygenation at a minimum PEEP of 5 cm H2O.",
    epidemiology: null,
    etiology:
      "Pneumonia, non-pulmonary sepsis, aspiration, and trauma are common insults. The syndrome is the lung's response. It is not an organism.",
    risks: [
      "A predisposing insult",
      "Shock and multiple transfusions are associated with higher risk in critically ill people",
    ],
    pathophysiology:
      "The alveolar-capillary membrane becomes leaky. Protein-rich fluid floods alveoli. Surfactant is inactivated. Units collapse. The lung that still opens is small, which is why a normal tidal volume can overdistend it. Hypoxemia is largely shunt.",
    signs: [
      "Rapidly worsening dyspnea after an insult",
      "Hypoxemia that resists low amounts of oxygen",
      "Crackles are common and nonspecific",
    ],
    diagnostics:
      "Apply the Berlin criteria rather than the feeling that the film looks bad. The oxygenation bands in that definition are mild, moderate, and severe based on PaO2/FiO2 at PEEP of at least 5. A later definition has been proposed. Know which one a paper or a unit is using.",
    labs: "The blood gas is part of the definition. Other labs chase the cause and the complications.",
    abg: "A low PaO2/FiO2 ratio is required. PaCO2 may be high if dead space and a lung-protective rate cannot clear it. Permissive hypercapnia is a strategy with limits, not a goal in itself.",
    pft: "Not performed in the acute illness.",
    imaging:
      "Bilateral opacities. CT shows dependent consolidation and relatively spared anterior lung in the classic picture. The classic picture is not every patient.",
    management:
      "The ARDS Network trial found lower mortality with 6 mL/kg predicted body weight than with 12 mL/kg in acute lung injury and ARDS. That finding changed practice. It is not a complete protocol: PEEP strategy, prone position, neuromuscular blockade, and extracorporeal support are separate decisions with their own evidence and their own harms. This page does not select them.",
    respiratoryCare:
      "Measure height, calculate predicted body weight, and watch plateau pressure. The therapist is often the person who notices that the ordered volume was based on actual weight. Oxygenation index and P/F ratio are descriptions. They are not buttons.",
    complications: [
      "Barotrauma",
      "Multiple organ failure",
      "ICU-acquired weakness",
      "Secondary infection",
    ],
    prognosis:
      "Mortality remains substantial and depends on severity, cause, and age. Survivors can have lasting physical and cognitive impairment. Survival of the admission is not the end of the illness.",
    differential: [
      "Cardiogenic pulmonary edema",
      "Diffuse alveolar hemorrhage",
      "Acute eosinophilic pneumonia",
      "Bilateral pneumonia without the syndrome",
    ],
    anatomy: ["text-alveolus", "text-lung"],
    medications: [],
    lessons: [
      "introduction-to-invasive-ventilation",
      "oxygen-content-and-delivery",
    ],
    references: [
      berlin,
      {
        title:
          "Ventilation with lower tidal volumes for acute lung injury and ARDS",
        source:
          "Acute Respiratory Distress Syndrome Network. New England Journal of Medicine",
        url: "https://doi.org/10.1056/NEJM200005043421801",
        published: "2000",
      },
    ],
  }),
  disease({
    slug: "pulmonary-fibrosis",
    title: "Pulmonary fibrosis",
    synonyms: ["Interstitial fibrosis"],
    systems: ["Respiratory"],
    categories: ["Restrictive", "Interstitial"],
    definition:
      "Pulmonary fibrosis is scarring of the lung interstitium that stiffens the lung and thickens the path between air and blood. Idiopathic pulmonary fibrosis is one specific disease inside this larger group, with its own diagnostic criteria.",
    epidemiology: null,
    etiology:
      "Known causes include connective-tissue disease, some drugs, radiation, and chronic hypersensitivity. Idiopathic pulmonary fibrosis has no identified cause by definition and is associated with older age and smoking. Calling every scar idiopathic is a diagnostic error.",
    risks: [
      "Older age and smoking for idiopathic pulmonary fibrosis",
      "A known exposure or systemic disease for other fibrosing diseases",
    ],
    pathophysiology:
      "Collagen replaces the thin alveolar wall. Compliance falls. Lung volumes fall. Diffusion falls. The work of breathing rises, and small exertions desaturate the blood because the cardiac output increases through a reduced capillary bed.",
    signs: [
      "Progressive dyspnea and a dry cough",
      "Fine basal crackles",
      "Clubbing in many people with idiopathic pulmonary fibrosis, not in all",
    ],
    diagnostics:
      "High-resolution CT and, when the image is not definitive, a multidisciplinary discussion that may include biopsy. A therapist does not make this diagnosis from crackles alone.",
    labs: "Serologic testing looks for connective-tissue disease. It does not measure the scar.",
    abg: "Resting hypoxemia comes late. Exertional desaturation comes earlier. PaCO2 is often low until the disease is far along, because the drive to breathe is high.",
    pft: "Restriction and a low diffusing capacity. Spirometry that looks like obstruction should make you question the label or look for combined disease.",
    imaging:
      "Reticular opacities, traction bronchiectasis, and honeycombing in the usual interstitial pattern. Distribution matters and is a radiology judgment.",
    management:
      "Remove a cause when one exists. Antifibrotic drugs for idiopathic pulmonary fibrosis are specialist decisions. Oxygen for documented hypoxemia, rehabilitation, and transplant evaluation for selected people are the supportive frame. None of those is initiated from this paragraph.",
    respiratoryCare:
      "Exertional oximetry, oxygen education, and the recognition that a high respiratory rate with a small tidal volume is the pattern of a stiff lung. Large-volume sighs are not a kindness.",
    complications: [
      "Respiratory failure",
      "Pulmonary hypertension",
      "Acute exacerbations, which can look like ARDS on a scarred lung",
    ],
    prognosis:
      "Idiopathic pulmonary fibrosis is usually progressive. Other fibrosing diseases vary with their cause. Median survival figures from older cohorts should not be quoted to a person as if they were personal.",
    differential: [
      "Heart failure",
      "Hypersensitivity pneumonitis",
      "Sarcoidosis",
      "Asbestosis and other pneumoconioses",
    ],
    anatomy: ["text-alveolus", "text-lung"],
    medications: [],
    lessons: ["mechanics-of-breathing"],
    references: [openstax],
  }),
  disease({
    slug: "pulmonary-embolism",
    title: "Pulmonary embolism",
    synonyms: ["PE"],
    systems: ["Respiratory", "Cardiovascular"],
    categories: ["Vascular"],
    definition:
      "Pulmonary embolism is obstruction of a pulmonary artery, usually by thrombus that has traveled from the deep veins of the legs or pelvis.",
    epidemiology: null,
    etiology:
      "Virchow's triad is the teaching frame: stasis, endothelial injury, and hypercoagulability. Most emboli are thrombus. Fat, air, amniotic fluid, and tumor are different diseases that can occlude the same arteries.",
    risks: [
      "Recent surgery or immobilization",
      "Active cancer",
      "Prior thrombosis",
      "Estrogen therapy and pregnancy",
      "Inherited thrombophilia",
    ],
    pathophysiology:
      "Blocked arteries create dead space: ventilated lung with reduced perfusion. Mediators constrict other vessels. Right-ventricular afterload rises. If the obstruction and the vasoconstriction are large, cardiac output falls and blood pressure falls. Hypoxemia comes from mismatch, from low mixed-venous oxygen when output falls, and sometimes from a right-to-left opening.",
    signs: [
      "Sudden dyspnea, pleuritic pain, and hemoptysis are classic and often absent",
      "Tachycardia",
      "A swollen leg is a clue, not a requirement",
      "Syncope and shock when the right ventricle fails",
    ],
    diagnostics:
      "CT pulmonary angiography is the usual confirmatory test in a person who can receive contrast. Ventilation-perfusion scanning is an alternative. A clinical probability score and, in lower-risk people, D-dimer decide who needs an image. Imaging everyone with a twinge is not the strategy.",
    labs: "D-dimer is useful when negative in a low-probability person. A positive D-dimer is not a diagnosis. Troponin and natriuretic peptides speak to right-ventricular strain, not to the presence of clot.",
    abg: "Hypoxemia and a widened A–a gradient are common. A normal blood gas does not exclude embolism. A low PaCO2 is common because of hyperventilation.",
    pft: "Not an acute diagnostic test. Dead-space fraction can rise. It is not how the diagnosis is made.",
    imaging:
      "A filling defect in a pulmonary artery. Infarct is less common than the textbooks suggest, because the lung has two blood supplies. The bronchial circulation is why infarction is the exception.",
    management:
      "Anticoagulation is the usual treatment once bleeding risk is judged acceptable. Thrombolysis, catheter therapy, and surgical embolectomy are for selected high-risk patients. The choice is not a respiratory therapy order. Oxygen and hemodynamic support are.",
    respiratoryCare:
      "Give oxygen for hypoxemia, prepare for intubation if shock and respiratory failure are arriving, and do not delay anticoagulation while you perfect a ventilator setting. A sudden rise in dead space can show up as a rising PaCO2 or a falling end-tidal carbon dioxide relative to the arterial value.",
    complications: [
      "Recurrent embolism",
      "Right-ventricular failure",
      "Bleeding from treatment",
      "Chronic thromboembolic pulmonary hypertension in a minority",
    ],
    prognosis:
      "Risk ranges from a small embolus in a well person to immediate cardiac arrest. Severity scores exist so that those are not treated as the same event.",
    differential: [
      "Pneumonia",
      "Pneumothorax",
      "Acute coronary syndrome",
      "Pericardial tamponade",
      "Anxiety, only after the dangerous causes have been considered",
    ],
    anatomy: ["fma-50872", "fma-50873", "fma-8612"],
    medications: [],
    lessons: ["oxygen-content-and-delivery"],
    references: [openstax],
  }),
  disease({
    slug: "pneumothorax",
    title: "Pneumothorax",
    synonyms: [],
    systems: ["Respiratory"],
    categories: ["Pleural"],
    definition:
      "A pneumothorax is air in the pleural space. It may be spontaneous, traumatic, or iatrogenic. A tension pneumothorax is a clinical emergency in which pressure in that space collapses the lung and impairs venous return.",
    epidemiology: null,
    etiology:
      "Rupture of a subpleural bleb, a laceration of the chest, a central line, or barotrauma from a ventilator. The cause changes the company the air keeps. The physics of the air is the same.",
    risks: [
      "Tall thin body habitus for primary spontaneous pneumothorax",
      "Underlying lung disease for secondary pneumothorax",
      "Positive-pressure ventilation",
    ],
    pathophysiology:
      "Pleural pressure, normally slightly negative, rises toward atmospheric pressure when air enters. The lung recoils away from the chest wall. If air enters and cannot leave, pressure rises above atmospheric, the mediastinum shifts, and cardiac filling falls. That last sequence is tension.",
    signs: [
      "Sudden pleuritic pain and dyspnea",
      "Reduced breath sounds and hyperresonance on the affected side",
      "Tracheal deviation, distended neck veins, and shock suggest tension and are late",
    ],
    diagnostics:
      "A radiograph or ultrasound in a stable person. In a crashing person with the clinical picture of tension, treatment does not wait for a film.",
    labs: "A blood gas may show hypoxemia. It is not the test that finds the air.",
    abg: "Hypoxemia from shunt through the collapsed lung, and sometimes hypoventilation if the person is exhausted.",
    pft: "Not an acute test.",
    imaging:
      "A visible pleural line with no lung markings beyond it. A supine film can hide air anteriorly. Ultrasound shows absent lung sliding. Absent sliding also happens with a mainstem intubation, so the clinical picture still matters.",
    management:
      "Observation, aspiration, or a chest tube, chosen by size, symptoms, and whether the person is on a ventilator. Tension is decompressed. This page does not describe how to place a needle or a tube.",
    respiratoryCare:
      "If a ventilated patient suddenly becomes hard to ventilate and hypotensive, think about pneumothorax before you increase the tidal volume. Increasing the volume into a tension pneumothorax makes it worse.",
    complications: [
      "Respiratory failure",
      "Tension physiology",
      "Re-expansion pulmonary edema",
      "Recurrence",
    ],
    prognosis:
      "A primary spontaneous pneumothorax in a healthy person often resolves with simple treatment and can recur. Secondary pneumothorax in diseased lung is more dangerous.",
    differential: [
      "Pulmonary embolism",
      "Pleuritis",
      "Myocardial ischemia",
      "Giant bullae, which can be mistaken for pneumothorax on a film",
    ],
    anatomy: ["text-pleura", "text-lung"],
    medications: [],
    lessons: ["mechanics-of-breathing"],
    references: [openstax],
  }),
  disease({
    slug: "pleural-effusion",
    title: "Pleural effusion",
    synonyms: [],
    systems: ["Respiratory"],
    categories: ["Pleural"],
    definition:
      "A pleural effusion is excess fluid in the pleural space. The useful first division is transudate versus exudate, because it points at mechanism.",
    epidemiology: null,
    etiology:
      "Transudates come from pressure imbalances, classically heart failure and cirrhosis. Exudates come from inflammation or injury of the pleural surface: infection, malignancy, infarction, and autoimmune disease among them.",
    risks: ["The risks are the risks of the underlying disease"],
    pathophysiology:
      "Fluid enters faster than lymphatics can clear it. A large effusion compresses lung and can shift the mediastinum. The compressed lung is low in volume. It is not primarily an airway disease.",
    signs: [
      "Dyspnea",
      "Dullness to percussion and reduced breath sounds at the base",
      "A small effusion can be silent",
    ],
    diagnostics:
      "Imaging confirms fluid. Sampling it, when the cause is not already obvious and safe to infer, distinguishes exudate from transudate and may show infection or malignancy. Light's criteria are the usual teaching rules and can misclassify a diuresed heart-failure effusion.",
    labs: "Pleural fluid protein, LDH, cell count, and pH, plus studies aimed at the suspected cause. A blood gas is not the diagnostic test.",
    abg: null,
    pft: "Restriction can be measured later. It is not needed to find the fluid.",
    imaging:
      "Blunting of the costophrenic angle, a meniscus, or, on ultrasound, an echo-free or complex collection. Ultrasound also makes a tap safer.",
    management:
      "Treat the cause. Drain fluid that is infected, that compromises breathing, or that is needed for diagnosis. Draining every effusion is not a goal. This page does not describe thoracentesis.",
    respiratoryCare:
      "Oxygen for hypoxemia, and an understanding that the lung will not inflate just because the ventilator pressure went up if the fluid is still occupying the space. After drainage, re-expansion can itself cause edema.",
    complications: [
      "Infection of the space",
      "Trapped lung",
      "Respiratory failure",
      "Procedure complications, including pneumothorax and bleeding",
    ],
    prognosis:
      "Entirely dependent on the cause. A heart-failure effusion and a malignant effusion are not one disease.",
    differential: [
      "Atelectasis",
      "Elevated hemidiaphragm",
      "Pleural thickening",
      "Consolidation",
    ],
    anatomy: ["text-pleura", "text-lung"],
    medications: [],
    lessons: ["mechanics-of-breathing"],
    references: [openstax],
  }),
  disease({
    slug: "atelectasis",
    title: "Atelectasis",
    synonyms: ["Collapse"],
    systems: ["Respiratory"],
    categories: ["Volume loss"],
    definition:
      "Atelectasis is loss of volume in lung tissue. It may be a whole lung, a lobe, a segment, or a plate of alveoli.",
    epidemiology: null,
    etiology:
      "Airway obstruction with absorption of the gas beyond it, compression by air or fluid, or shallow breathing after surgery. The mechanism matters because the remedy does.",
    risks: [
      "Postoperative pain and shallow breathing",
      "Mucus plugging",
      "A malpositioned endotracheal tube",
    ],
    pathophysiology:
      "Unventilated alveoli still receive some blood. Shunt and hypoxemia follow. If a main bronchus is obstructed, the whole lung collapses toward the hilum and the mediastinum shifts toward the collapse. That shift is the opposite of a large pleural effusion.",
    signs: [
      "Reduced breath sounds over the collapsed area",
      "Tachypnea after surgery",
      "On the ventilator, a sudden rise in pressure or a fall in volume",
    ],
    diagnostics:
      "The radiograph and the clinical setting. Bronchoscopy is both a test and a treatment when a plug or a malpositioned tube is the cause.",
    labs: "No laboratory test makes this diagnosis. A blood gas may show the shunt. It does not show the plug.",
    abg: "Hypoxemia out of proportion to the auscultatory findings can be the clue, especially after surgery.",
    pft: "Not the acute test.",
    imaging:
      "Volume loss: a shift of fissures, crowding of vessels, elevation of a hemidiaphragm, or a white-out with ipsilateral mediastinal shift.",
    management:
      "Open the airway, treat the pain that is preventing a deep breath, and remove compression when compression is the cause. Incentive spirometry has a long tradition and a thinner evidence base than its popularity suggests. It is not a treatment for a mucus plug in a main bronchus.",
    respiratoryCare:
      "Check tube depth before you diagnose a mysterious unilateral collapse. Suction, positioning, and mobilization are the tools. They do not replace bronchoscopy when the plug is out of reach.",
    complications: [
      "Pneumonia in persistently collapsed lung",
      "Respiratory failure",
    ],
    prognosis:
      "Absorption atelectasis from a plug can reverse quickly once the airway is open. Compressive atelectasis reverses when the compression leaves. Scarring does not.",
    differential: [
      "Pneumonia",
      "Pleural effusion",
      "Elevated diaphragm from phrenic injury",
    ],
    anatomy: ["fma-7396", "fma-68418", "text-lung"],
    medications: [],
    lessons: ["airway-nose-to-alveolus"],
    references: [openstax],
  }),
  disease({
    slug: "pulmonary-edema",
    title: "Pulmonary edema",
    synonyms: [],
    systems: ["Respiratory", "Cardiovascular"],
    categories: ["Edema"],
    definition:
      "Pulmonary edema is fluid in the interstitium and alveoli of the lung. It is cardiogenic when high pressure pushes fluid out of capillaries, and noncardiogenic when the membrane leaks at normal pressure.",
    epidemiology: null,
    etiology:
      "Left heart failure and fluid overload cause the high-pressure form. ARDS and other injuries cause the leaky form. They can coexist. Treating every wet lung as if it needed the same diuretic is how people get hurt.",
    risks: [
      "Heart failure",
      "Renal failure and fluid loading",
      "A lung injury capable of causing ARDS",
    ],
    pathophysiology:
      "In the cardiogenic form, pulmonary venous pressure rises, fluid crosses an intact membrane, and it is relatively protein-poor. In the noncardiogenic form the membrane fails and the fluid is protein-rich. Both flood alveoli, inactivate surfactant, and create shunt.",
    signs: [
      "Dyspnea, orthopnea, and pink froth in the dramatic cardiogenic presentation",
      "Crackles",
      "An S3 or a known bad heart supports the cardiogenic side and does not prove it",
    ],
    diagnostics:
      "The history, the image, and an assessment of filling pressure. Echocardiography and, when a catheter is already justified, a wedge pressure separate the two mechanisms. Natriuretic peptides help and mislead.",
    labs: "A blood gas shows hypoxemia. Renal function and electrolytes matter before any diuretic, which this page is not ordering.",
    abg: "Hypoxemia is typical. PaCO2 may be low from the drive to breathe, or high if the person is tiring.",
    pft: "Not acute care.",
    imaging:
      "Perihilar opacities, septal lines, and pleural effusions favor the high-pressure form. Diffuse bilateral edema without those clues can be either. The film is not a wedge pressure.",
    management:
      "Cardiogenic edema is treated by reducing the pressure and supporting oxygenation: the details belong to heart-failure care. Noncardiogenic edema is treated as its cause, often as ARDS. Oxygen and ventilatory support are common to both and do not identify which one you are treating.",
    respiratoryCare:
      "Positive pressure can reduce the work of breathing and, in cardiogenic edema, reduce venous return. That second effect helps a volume-overloaded heart and harms a person who needed that venous return. The machine does not know the difference. The clinician does.",
    complications: [
      "Respiratory failure",
      "The complications of whatever caused the edema",
    ],
    prognosis:
      "Flash pulmonary edema from hypertension can reverse in hours. Edema from a destroyed ventricle or from ARDS does not.",
    differential: [
      "Pneumonia",
      "ARDS",
      "Diffuse alveolar hemorrhage",
      "Chronic interstitial disease",
    ],
    anatomy: ["text-alveolus", "fma-9466"],
    medications: [],
    lessons: ["oxygen-content-and-delivery"],
    references: [openstax, berlin],
  }),
  disease({
    slug: "bronchiectasis",
    title: "Bronchiectasis",
    synonyms: [],
    systems: ["Respiratory"],
    categories: ["Airway", "Suppurative"],
    definition:
      "Bronchiectasis is permanent dilation of bronchi, usually from a cycle of infection and impaired clearance.",
    epidemiology: null,
    etiology:
      "Prior severe infection, immunodeficiency, allergic bronchopulmonary aspergillosis, aspiration, airway obstruction, and cystic fibrosis. A cause is worth seeking because some of them change treatment. Many cases remain idiopathic after a real search.",
    risks: ["The underlying condition"],
    pathophysiology:
      "Dilated airways lose their tapering shape and their ability to clear mucus. Bacteria persist. More inflammation dilates the airway further. It is a structural disease. A course of antibiotics does not restore the wall.",
    signs: [
      "Daily cough with thick sputum",
      "Recurrent infections",
      "Crackles and sometimes wheeze",
      "Hemoptysis",
    ],
    diagnostics:
      "CT is the confirmatory image. Sputum cultures guide later antibiotic choices. Spirometry documents the associated obstruction or mixed defect.",
    labs: "Immunoglobulin levels and other tests are part of the search for a cause, directed by a clinician.",
    abg: null,
    pft: "Often obstruction. Restriction or a mixed picture also occurs.",
    imaging:
      "Bronchi wider than the accompanying artery, lack of tapering, and visible bronchi far out in the lung.",
    management:
      "Airway clearance is a real treatment here, unlike in many other coughs. Antibiotics treat exacerbations. A long-term antibiotic, a mucolytic, or surgery is a specialist decision for selected people. This page does not choose one.",
    respiratoryCare:
      "Teach a clearance method the person will actually do. During an exacerbation, oxygen and, rarely, ventilatory support follow the same principles as other causes of respiratory failure. Hemoptysis is a reason to stop chest percussion, not to do it harder.",
    complications: [
      "Respiratory failure",
      "Massive hemoptysis",
      "Colonization with organisms that are hard to treat",
    ],
    prognosis:
      "Variable. Declining function and frequent exacerbations mark a harder course. The CT finding alone does not.",
    differential: [
      "Chronic bronchitis",
      "COPD",
      "Tuberculosis",
      "Cystic fibrosis",
    ],
    anatomy: ["text-lung"],
    medications: [],
    lessons: ["airway-nose-to-alveolus"],
    references: [openstax],
  }),
  disease({
    slug: "cystic-fibrosis",
    title: "Cystic fibrosis",
    synonyms: ["CF"],
    systems: ["Respiratory", "Digestive"],
    categories: ["Genetic", "Suppurative"],
    definition:
      "Cystic fibrosis is an autosomal-recessive disease of the CFTR protein, which disrupts chloride and bicarbonate transport. Thick secretions obstruct airways, ducts in the pancreas, and other organs.",
    epidemiology: null,
    etiology:
      "Pathogenic variants in both copies of CFTR. Newborn screening finds most affected infants in places that screen. A negative screen years ago is not a perfect shield, and adult diagnoses still occur.",
    risks: [
      "Family history. There is no behavioral risk that causes the disease.",
    ],
    pathophysiology:
      "Airway surface liquid is abnormal. Mucus is hard to clear. Infection becomes chronic. Bronchiectasis follows. Pancreatic insufficiency causes malabsorption. Sweat chloride is high because the sweat duct cannot reabsorb chloride. That last fact is the basis of the diagnostic sweat test.",
    signs: [
      "Chronic productive cough",
      "Poor weight gain",
      "Salty sweat, recurrent sinus disease, and male infertility from absent vas deferens are classic clues",
    ],
    diagnostics:
      "Sweat chloride and CFTR genetic testing, interpreted with the clinical picture. A pulmonary function number is not the diagnosis.",
    labs: "Sweat chloride, genotyping, fecal elastase for pancreatic function, and sputum cultures.",
    abg: "Ordinary until lung disease is advanced.",
    pft: "Progressive obstruction is the usual course. A stable number for one person is more informative than a comparison with someone else.",
    imaging:
      "Bronchiectasis, often upper-lobe predominant, and mucous plugging.",
    management:
      "CFTR modulators have changed the course for people whose variants respond to them. They are not useful for every genotype. Airway clearance, pancreatic enzymes, and infection treatment remain. A modulator is prescribed by a CF clinician. This page does not name a dose.",
    respiratoryCare:
      "Clearance is daily care, not an exacerbation-only event. Infection control between patients matters because organisms spread in clinics. Hemoptysis and pneumothorax are reasons to change the clearance technique, which the CF center should direct.",
    complications: [
      "Respiratory failure",
      "Pneumothorax",
      "Hemoptysis",
      "Diabetes related to CF",
      "Liver disease",
    ],
    prognosis:
      "Survival has lengthened substantially where modern care and modulators are available. It has not lengthened equally everywhere, and it has not made the disease trivial.",
    differential: [
      "Primary ciliary dyskinesia",
      "Non-CF bronchiectasis",
      "Immunodeficiency",
    ],
    anatomy: ["text-lung"],
    medications: [],
    lessons: ["airway-nose-to-alveolus"],
    references: [openstax],
  }),
  disease({
    slug: "pulmonary-hypertension",
    title: "Pulmonary hypertension",
    synonyms: [],
    systems: ["Cardiovascular", "Respiratory"],
    categories: ["Vascular"],
    definition:
      "Pulmonary hypertension means high pressure in the pulmonary arteries. The hemodynamic groups are not one disease. The World Symposium classification separates arterial disease, left-heart disease, lung disease and hypoxia, chronic thromboembolic disease, and unclear or multifactorial mechanisms.",
    epidemiology: null,
    etiology:
      "Depends entirely on the group. Hypoxic lung disease raises pressure one way. A failing left ventricle raises it another way. Chronic clots raise it a third way. A drug aimed at one group can harm a person in another.",
    risks: [
      "The underlying heart or lung disease",
      "Prior pulmonary embolism for the thromboembolic group",
      "Some drugs and connective-tissue diseases for the arterial group",
    ],
    pathophysiology:
      "The right ventricle faces a high afterload. It hypertrophies and, when the load persists, dilates and fails. Cardiac output then falls. In lung disease the high pressure often tracks the destruction or the hypoxia. Treating the number without treating the lung is how the groups get confused.",
    signs: [
      "Dyspnea",
      "Signs of right-heart strain late: edema, a loud P2, elevated neck veins",
    ],
    diagnostics:
      "Echocardiography suggests it. Right-heart catheterization defines it. The definition used at catheterization has been revised over time. Quote the threshold your source is using rather than a number you half remember.",
    labs: "Tests chase the group: blood gas and lung function for lung disease, ventilation-perfusion scan for chronic clot, serology for connective-tissue disease.",
    abg: "Chronic hypoxemia is a cause in one group and a bystander in others.",
    pft: "Used to find the lung disease that may be driving the pressure. A normal lung function test pushes the search elsewhere.",
    imaging:
      "Enlarged pulmonary arteries and right-heart changes. A V/Q scan is more sensitive than CT angiography for chronic thromboembolic disease. That fact surprises people who think CT answers every vascular question.",
    management:
      "Treat the group you actually have. Oxygen for people who are hypoxemic, anticoagulation for chronic thromboembolic disease, and targeted drugs for pulmonary arterial hypertension are not interchangeable. Lung Learn does not list those drugs as a menu.",
    respiratoryCare:
      "Accurate oxygen assessment matters because hypoxia is a driver in lung-disease pulmonary hypertension. So does not escalating a pulmonary vasodilator on a person whose real problem is left-heart filling pressure. The therapist's contribution is the gas, the numbers, and the refusal to blur the groups.",
    complications: [
      "Right-ventricular failure",
      "Syncope",
      "The complications of the underlying disease",
    ],
    prognosis:
      "Pulmonary arterial hypertension remains serious. Pulmonary hypertension from left-heart or lung disease follows that disease. Group assignment is the first prognostic act.",
    differential: [
      "The five groups, which masquerade as each other",
      "Deconditioning and anemia, which cause dyspnea without high pulmonary pressure",
    ],
    anatomy: ["fma-8612", "fma-50872", "fma-50873", "fma-9291"],
    medications: [],
    lessons: ["oxygen-content-and-delivery"],
    references: [openstax],
  }),
];

export function getDisease(slug: string) {
  return publicDiseases().find((disease) => disease.slug === slug);
}

export function publicDiseases() {
  return diseases.filter((disease) =>
    isPubliclyReadable(disease.editorial.status),
  );
}
