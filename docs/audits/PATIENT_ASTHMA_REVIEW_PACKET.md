# Asthma patient guide review packet

December 3, 2026 · Candidate guide version 4

Version 3 was prepared from `1ef6224c18e2436a62cc51c7e404b6cfe1540c8c`. The version 4 source and phrasing check started from PR #34 head `173c1ac7008c956a6cb516e5c833c9b895f37b9c`.

The English guide at `/patients/asthma` is a free educational draft awaiting qualified clinical review. The candidate preserves the existing draft availability and noindex rules. Its approval, reviewer identity, and review date remain unset. The handout is designed for patients with asthma and people helping with their care, using US patient education sources.

## Claims and evidence

The four English patient sources and the Spanish external resource were reopened on December 3, 2026. MedlinePlus displays a January 24, 2024 update for its English asthma overview. The three NHLBI asthma pages display April 17, 2024. The wording and schematic are original. The source publishers have no role in this guide’s approval.

| Claim ID | Guide location and claim | Evidence and limitation |
| --- | --- | --- |
| AST-01 | Summary and breathing section. Airways carry air and can become narrower when their lining swells or the surrounding muscles tighten. | See “What is asthma?” and the airway narrowing explanation under “Asthma attacks.” The drawings illustrate relative opening width and carry no anatomical measurements. [MedlinePlus overview](https://medlineplus.gov/asthma.html) · [NHLBI attacks](https://www.nhlbi.nih.gov/health/asthma/attacks) |
| AST-02 | Breathing section. Symptoms can come and go and may include cough, chest tightness, shortness of breath, or a whistling sound called wheezing. | See “What are the symptoms of asthma?” The list gives examples for education. [MedlinePlus overview](https://medlineplus.gov/asthma.html) |
| AST-03 | Changes section. Triggers can start or worsen symptoms and can include smoke, colds, pollen, or exercise. Cough can occur at night. | See “What causes asthma?” and “What are the symptoms of asthma?” Triggers vary. The visit prompt invites a discussion of patterns with the care team. [MedlinePlus overview](https://medlineplus.gov/asthma.html) |
| AST-04 | Breathing test section. Spirometry measures how much air a person blows out and how fast. Testing may compare efforts before and after an inhaled airway-opening medicine. | See “Lung function tests” and its “Bronchodilator responsiveness tests” entry. The MedlinePlus “What happens during lung function tests?” section describes the mouthpiece and coached exhalation. Preparation and interpretation depend on the testing service and care team. [NHLBI diagnosis](https://www.nhlbi.nih.gov/health/asthma/diagnosis) · [MedlinePlus lung function tests](https://medlineplus.gov/lab-tests/lung-function-tests/) |
| AST-05 | Inhaler section and care-team questions. Relievers can ease asthma symptoms quickly. Controllers help prevent symptoms over time. The care team explains how each prescribed inhaler fits into the plan. | See “Quick-relief medicines,” “Long-term control medicines,” and the technique paragraph under “Quick-relief medicines.” The MedlinePlus spacer article’s opening explains why spacers can help with metered-dose inhalers. The candidate leaves individual inhaler roles, device compatibility, and technique to the care team. [NHLBI treatment and action plan](https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan) · [MedlinePlus inhaler and spacer](https://medlineplus.gov/ency/patientinstructions/000042.htm) |
| AST-06 | Action plan section and teach-back. A written plan made with the care team covers warning signs, medicine instructions, and when to get help. | See “Create an asthma action plan.” The teach-back checks recall of plan contents. [NHLBI treatment and action plan](https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan) |
| AST-07 | Emergency section. During an attack, very hard breathing and symptoms that prescribed quick-relief medicine is failing to ease each call for immediate emergency help. The handout identifies 911 as the US emergency number and points patients to their written action plan. | The NHLBI page opens with a callout that joins the two reasons with “or.” See also “Have a plan for asthma attacks” and its “When to go to the ER” subsection. MedlinePlus “What are the treatments for asthma?” corroborates that a severe attack unrelieved by short-term medicine requires emergency care. Version 4 makes either reason sufficient and states the geography. Urgent wording remains the first priority for qualified review. [NHLBI attacks](https://www.nhlbi.nih.gov/health/asthma/attacks) · [MedlinePlus overview](https://medlineplus.gov/asthma.html) |

MedlinePlus in Spanish is linked as a separate external resource. The guide retains the English canonical URL without a LungLearn Spanish variant or hreflang alternate. A bilingual reviewer and clinical reviewer are required before creating an eligible Spanish edition, with equivalent claim IDs, a separate version, and explicit verification of urgent wording. [Asma en MedlinePlus](https://medlineplus.gov/spanish/asthma.html)

## Implementation and checks

- The existing guide slug, section anchors, public directory, and withdrawal checks carry through to the handout. Other guides keep their current format.
- The guide provides a short opening explanation, a jump link to emergency information, sourced sections, an illustrated airway comparison with a written equivalent, questions for a care visit, and a printable teach-back example.
- The handout uses the browser’s print control and print stylesheet. The version and update date appear on paper, alongside the editorial status, references, and full source URLs. The screen navigation and print control are hidden in print.
- On version 3, the focused `npm test -- tests/reference-editorial.test.tsx` run passed 6 tests covering source mapping, accessible illustration markup, English canonical and noindex behavior, and withdrawal integrity.
- On version 3, Chromium exercised the guest route at 1440, 390, and 320 CSS pixels. Keyboard activation opened print and followed the emergency jump. The accessible figure name, teach-back jump, 16 px diagram labels, and horizontal reflow passed. Scoped axe WCAG 2 and 2.1 A/AA checks reported zero violations on desktop and mobile after making the Spanish-language resource link distinguishable without relying on color.
- On version 3, Chromium generated a tagged three-page letter PDF from dark mode. Visual and extracted-text checks confirmed legible text, intact page breaks, the source URLs, printed diagram labels, and clean output without navigation controls. Manual screen-reader sessions, physical iOS and Android devices, and patient comprehension testing remain pending.
- On version 4, all 7 focused reference tests passed. A new test checks that the guest route displays both emergency reasons, identifies the US number, and links the NHLBI attack source.
- On version 4, Chromium repeated the route, keyboard, accessibility, responsive, and print checks. The emergency section showed both reasons and the US number at the stable anchor, and appears together on page 2 of the tagged three-page letter handout. Scoped axe reported zero violations at 1440 and 390 CSS pixels.

## Review queue

1. Have a qualified clinician compare the exact version 4 wording with the evidence above, starting with AST-07 and the distinction between controller and relief plans.
2. Have a patient educator test the questions, diagram and teach-back with English-speaking patients and caregivers. Clinical review and hands-on usability results still need to be recorded.
3. Record credentials, exact reviewed version, approval evidence, approval date and review deadline using the repository’s medical review workflow before claiming approval or enabling indexing.
4. Continue with the other existing guides after the handout pattern and review process are validated.
