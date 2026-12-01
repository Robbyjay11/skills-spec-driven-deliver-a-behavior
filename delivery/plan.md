| Scenario ID | Requirement | Code to change | Unit test name | Gherkin scenario |
|---|---|---|---|---|
| 001-US3-AS1 | 001-FR-011: For a 16-year-old dependent with known privacy facts and no confidential communication request, allow routine claims and hide sensitive claims. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js`; fail closed for unknown, negative, or non-whole ages and unknown privacy flags. | 001-US3-AS1: allows routine claims and hides sensitive claims for a 16-year-old | none |
| 001-US3-AS2 | 001-FR-011: Hide routine claims when a 9-year-old dependent's confidential communication request status is unknown. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js` with fail-closed handling for an unknown confidential flag. | 001-US3-AS2: hides a routine claim when confidential status is unknown | none |
| 001-US3-AS3 | 001-FR-011: Hide every claim for a 9-year-old dependent with a confidential communication request, so the result matches a dependent with no claims. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js`; return false for every claim when confidential is true. | 001-US3-AS3: hides all claims for a confidential 9-year-old | A confidential child looks like a child with no claims |
| 001-US3-AS4 | 001-FR-012: A sensitive adolescent claim must not change any field of the dependent claim list response compared with the routine claim alone. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js`; list filtering and list projection remain in `src/claim-status.js` and require no code change. Add unit coverage for the complete list response. | 001-US3-AS4: sensitive adolescent claim leaves no trace in the list | A sensitive adolescent claim leaves no trace in the list |
| 001-US3-AS5 | 001-FR-012: Adult dependent claims must be private; listing with claims or no claims must produce identical responses carrying the adult privacy message. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js` to hide every claim when age is 18 or older. Add unit coverage for complete list responses with and without claims. | 001-US3-AS5: adult dependent privacy message does not reveal claims | An adult dependent's privacy message reveals no claims |
| 001-US3-AS6 | 001-FR-013: A hidden direct lookup must return the same 404 status and body as a nonexistent claim; only authenticated subscribers may list or look up dependent claims. | Replace the `canViewDependentClaim` stub in `src/claim-visibility.js`; direct-lookup filtering already exists in `src/claim-status.js` and requires no code change. Add unit coverage for hidden and nonexistent lookups plus subscriber authentication behavior. | 001-US3-AS6: hidden direct lookup matches nonexistent claim | A hidden claim looks like a claim that does not exist |

## Conflicts or open questions

- No conflict was found between the approved proposal, design, tasks, member claim privacy spec, Gherkin feature, and `src/claim-status.js`.
- Gherkin has no scenarios tagged `001-US3-AS1` or `001-US3-AS2`, so both entries use `none`.
- Gherkin does not explicitly cover the authenticated-subscriber checks or the other fail-closed cases required by 001-FR-011 and 001-FR-013 (unknown/negative/non-whole age, unknown sensitivity, unauthenticated/non-subscriber callers). These must be covered by unit tests unless the requirement's acceptance coverage is expanded in Gherkin.

## Human review

- Reviewed by: Tester
- Decision: Approved for test-first implementation
- Checked: one row per scenario ID; only `src/claim-visibility.js` changes; no spec or feature edits
