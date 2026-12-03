# Asthma patient guide review packet

December 3, 2026 · Baseline `1ef6224c18e2436a62cc51c7e404b6cfe1540c8c` · Candidate guide version 3

The English guide at `/patients/asthma` is a free educational draft awaiting qualified clinical review. The candidate preserves the existing draft availability and noindex rules. Its approval, reviewer identity, and review date remain unset. The handout is designed for patients with asthma and people helping with their care, using US patient education sources.

## Claims and evidence

All linked documents were opened on December 3, 2026. The wording and schematic are original. The source publishers have no role in this guide’s approval.

| Claim ID | Guide location and claim | Evidence and limitation |
| --- | --- | --- |
| AST-01 | Summary and breathing section. Airways carry air and can become narrower when their lining swells or the surrounding muscles tighten. | See “What is asthma?” and the airway narrowing explanation under “Asthma attacks.” The drawings illustrate relative opening width and carry no anatomical measurements. [MedlinePlus overview](https://medlineplus.gov/asthma.html) · [NHLBI attacks](https://www.nhlbi.nih.gov/health/asthma/attacks) |
| AST-02 | Breathing section. Symptoms can come and go and may include cough, chest tightness, shortness of breath, or a whistling sound called wheezing. | See “What are the symptoms of asthma?” The list gives examples for education. [MedlinePlus overview](https://medlineplus.gov/asthma.html) |
| AST-03 | Changes section. Triggers can start or worsen symptoms and can include smoke, colds, pollen, or exercise. Cough can occur at night. | See “What causes asthma?” and “What are the symptoms of asthma?” Triggers vary. The visit prompt invites a discussion of patterns with the care team. [MedlinePlus overview](https://medlineplus.gov/asthma.html) |
| AST-04 | Breathing test section. Spirometry measures how much air a person blows out and how fast. Testing may compare efforts before and after an inhaled airway-opening medicine. | See “Lung function tests.” Preparation and interpretation depend on the testing service and care team. [NHLBI diagnosis](https://www.nhlbi.nih.gov/health/asthma/diagnosis) |
| AST-05 | Inhaler section and care-team questions. Relievers can ease symptoms and controllers can help prevent symptoms. The purpose and use of each prescribed inhaler should be clear to the patient. | See “Quick-relief medicines,” “Long-term control medicines,” and the inhaler technique guidance. A question about a spacer defers device compatibility and technique to the team. [NHLBI treatment and action plan](https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan) |
| AST-06 | Action plan section and teach-back. A written plan made with the care team covers warning signs, medicine instructions, and when to get help. | See “Create an asthma action plan.” The teach-back checks recall of plan contents. [NHLBI treatment and action plan](https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan) |
| AST-07 | Emergency section. Severe or quickly worsening difficulty breathing can be an emergency. Follow the action plan for urgent help and seek emergency care if a severe attack continues after prescribed relief medicine. | See “What to do during an asthma attack” and “When to call 9-1-1.” This is a language revision of the existing advice. The linked US resource supplies geographic context. Qualified review of urgency, local wording, reader comprehension, and any risk that someone interprets the advice as a reason to wait takes priority. [NHLBI attacks](https://www.nhlbi.nih.gov/health/asthma/attacks) |

MedlinePlus in Spanish is linked as a separate external resource. The guide retains the English canonical URL without a LungLearn Spanish variant or hreflang alternate. A bilingual reviewer and clinical reviewer are required before creating an eligible Spanish edition, with equivalent claim IDs, a separate version, and explicit verification of urgent wording. [Asma en MedlinePlus](https://medlineplus.gov/spanish/asthma.html)

## Implementation and checks

- The existing guide slug, section anchors, public directory, and withdrawal checks carry through to the handout. Other guides keep their current format.
- The guide provides a short opening explanation, a jump link to emergency information, sourced sections, an illustrated airway comparison with a written equivalent, questions for a care visit, and a printable teach-back example.
- The handout uses the browser’s print control and print stylesheet. The version and update date appear on paper, alongside the editorial status, references, and full source URLs. The screen navigation and print control are hidden in print.
- The focused `npm test -- tests/reference-editorial.test.tsx` run passed 6 tests, covering source mapping, accessible illustration markup, English canonical and noindex behavior, and withdrawal integrity.
- Chromium exercised the guest route at 1440, 390, and 320 CSS pixels. Keyboard activation opened print and followed the emergency jump. The accessible figure name, teach-back jump, 16 px diagram labels, and horizontal reflow passed. Scoped axe WCAG 2 and 2.1 A/AA checks reported zero violations on desktop and mobile after making the Spanish-language resource link distinguishable without relying on color.
- Chromium generated a tagged three-page letter PDF from dark mode. Visual and extracted-text checks confirmed legible text, intact page breaks, the source URLs, printed diagram labels, and clean output without navigation controls. Manual screen-reader sessions, physical iOS and Android devices, and patient comprehension testing remain pending.

## Review queue

1. Have a qualified clinician compare the exact version 3 wording with the evidence above, starting with AST-07 and the distinction between controller and relief plans.
2. Have a patient educator test the questions, diagram and teach-back with English-speaking patients and caregivers. Clinical review and hands-on usability results still need to be recorded.
3. Record credentials, exact reviewed version, approval evidence, approval date and review deadline using the repository’s medical review workflow before claiming approval or enabling indexing.
4. Continue with the other existing guides after the handout pattern and review process are validated.
