# Skill Taxonomy Source & Licensing

## Source Standards
- **ESCO v1.1 (European Skills, Competences, Qualifications and Occupations)**: Skill identifiers and URIs in `src/data/taxonomy.ts` are modeled on ESCO open skill concepts.
  - **License**: Creative Commons Attribution 4.0 International (CC BY 4.0) — European Commission.
- **O*NET-SOC 2019 Occupation Taxonomy**: Career occupation codes (`15-1254.00`, `15-2051.01`, `15-1252.00`, `15-2051.00`) align with U.S. Department of Labor O*NET technology occupations.
  - **License**: Creative Commons Attribution 4.0 International (CC BY 4.0).

## Adaptation Notes
Skill proficiency is normalized to a 5-point rubric (`0 = Unfamiliar`, `1 = Awareness`, `2 = Guided Practice`, `3 = Independent`, `4 = Production Mastery`) and paired with India-first entry compensation bands in INR LPA.
