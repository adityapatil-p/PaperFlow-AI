# RTMNU CSE Academic Dataset – Data Quality Audit
*Generated on 2026‑10‑24*  

> **Scope** – Audit only. No modifications were made to any source file, database record, or application code.

---

## Executive Summary
**DATA QUALITY: PARTIAL**  

The repository contains a **well‑structured Semester 7 syllabus set (12 JSON files)** and **10 Winter‑2023 PYQ PDFs with metadata**.  
However:

* **Zero approved + verified questions** exist in MongoDB – every extracted question remains `reviewStatus=Pending` / `extractionStatus=Extracted`.  
* **All 89 extracted questions lack unit, Bloom, and CO metadata** (empty strings / defaults).  
* **Semester 1‑6 and 8 have no syllabus, question‑bank, or PYQ artefacts** – only placeholder subject definitions live in code.  
* Two institutional question‑bank PDFs (CNS, BDA) are **referenced only in an index file**; the PDFs themselves are not in the dataset.  
* The six “existing” seed subjects (Data Structures, OS, DBMS, Computer Networks, Software Engineering, CNS) have **seed questions in the DB** but **no unit/Bloom/CO enrichment** and **no syllabus JSON** in the dataset folder.  

Because the generation pipeline filters on `reviewStatus=Approved` **and** `extractionStatus=Verified`, **no subject can currently produce a paper**.  

---

## Overall Statistics

| Metric | Count |
|---|---:|
| Semesters audited | 8 |
| Subjects defined in `academic‑subjects.ts` | 48 (6 *existing* + 42 *placeholders*) |
| Syllabus JSON documents (dataset) | 12 (all Sem 7) |
| Question‑bank PDFs in dataset | 0 (2 referenced only) |
| PYQ PDFs in dataset | 10 (Sem 7 Winter 2023) |
| MongoDB Question records (extracted) | 89 |
| Seed questions (CNS) | 10 |
| **Approved** questions | **0** |
| **Verified** questions | **0** |
| Questions with **unit** populated | 0 |
| Questions with **Bloom** ≠ *Unclassified* | 0 |
| Questions with **CO** ≠ *Unmapped* | 0 |
| Questions with **missing marks** | 9 (Optimization Technique) |
| Duplicate‑question groups detected | 0 (no cross‑year PYQs yet) |
| Cross‑subject contamination | 0 (subjectId filter works) |
| Cross‑semester contamination | 0 |

---

## Subject‑Level Quality

| Sem | Subject (id) | Course Code | Syllabus JSON | QB PDF | PYQ PDF | Extracted Qs | Unit | Bloom | CO | Marks | Provenance | Readiness |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 1 | engineering‑mathematics‑1 | MA101 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 1 | engineering‑physics | PH101 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 1 | engineering‑chemistry | CH101 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 1 | programming‑for‑problem‑solving | CS101 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 2 | engineering‑mathematics‑2 | MA201 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 2 | basic‑electrical‑engineering | EE201 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 2 | engineering‑graphics | ME201 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 2 | communication‑skills | HS201 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 3 | data‑structures | CS301 | ❌ | ❌ | ❌ | 0* | – | – | – | – | seed (6 q) | NOT READY |
| 3 | discrete‑mathematics | MA301 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 3 | digital‑logic | CS302 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 3 | object‑oriented‑programming | CS303 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 3 | linear‑algebra | MA302 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 4 | analysis‑of‑algorithms | CS404 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 4 | automata‑theory | CS405 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 4 | microprocessor | CS406 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 4 | probability‑statistics | MA401 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 5 | operating‑systems | CS401 | ❌ | ❌ | ❌ | 0* | – | – | – | – | seed | NOT READY |
| 5 | dbms | CS402 | ❌ | ❌ | ❌ | 0* | – | – | – | – | seed | NOT READY |
| 5 | compiler‑design | CS503 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 5 | computer‑organization | CS504 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 6 | computer‑networks | CS403 | ❌ | ❌ | ❌ | 0* | – | – | – | – | seed | NOT READY |
| 6 | web‑technologies | CS601 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 6 | machine‑learning | CS602 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 6 | artificial‑intelligence | CS603 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 6 | information‑security | CS604 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 7 | cryptography‑network‑security | BTECHCSE701T | ✅ | ❌ (ref only) | ✅ (official) | 9 | ❌ | ❌ | ❌ | 9/9 | PDF + meta | PARTIALLY READY |
| 7 | cryptography‑network‑security‑lab | BTECHCSE701P | ✅ | ❌ | ❌ | 0 | – | – | – | – | syllabus only | NOT READY |
| 7 | deep‑learning | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 10/10 | PDF + meta | PARTIALLY READY |
| 7 | optimization‑technique | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 1/10 | PDF + meta | PARTIALLY READY |
| 7 | gaming‑architecture | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 10/10 | PDF + meta | PARTIALLY READY |
| 7 | salesforce‑technology | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 8/10 | PDF + meta | PARTIALLY READY |
| 7 | natural‑language‑processing | BTECHCSE703T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 10/10 | PDF + meta | PARTIALLY READY |
| 7 | big‑data‑analytics | BTECHCSE703T | ✅ | ❌ (ref only) | ✅ (3rd) | 9 | ❌ | ❌ | ❌ | 9/9 | PDF + meta | PARTIALLY READY |
| 7 | mobile‑computing | BTECHCSE703T | ✅ | ❌ | ✅ (3rd) | 2 | ❌ | ❌ | ❌ | 2/2 | PDF + meta | PARTIALLY READY |
| 7 | python‑programming | BTECHCSE704T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 10/10 | PDF + meta | PARTIALLY READY |
| 7 | java‑programming | BTECHCSE704T | ✅ | ❌ | ✅ (3rd) | 10 | ❌ | ❌ | ❌ | 10/10 | PDF + meta | PARTIALLY READY |
| 7 | basics‑dbms | BTECHCSE704T | ✅ | ❌ | ❌ | 0 | – | – | – | – | syllabus only | NOT READY |
| 8 | deep‑learning‑advanced | CS801 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 8 | nlp‑advanced | CS802 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |
| 8 | devops | CS803 | ❌ | ❌ | ❌ | 0 | – | – | – | – | placeholder | NOT READY |

\* Seed questions exist in MongoDB for the six “existing” subjects (≈10 each) but they are **not** represented in the dataset folder and carry no unit/Bloom/CO data.

---

## Critical Issues (P0 / P1)

| # | Location / Record | Problem | Expected | Actual | Evidence |
|---|---|---|---|---|---|
| P0‑1 | MongoDB `Question` collection (all 89 extracted) | `reviewStatus=Pending`, `extractionStatus=Extracted` → generation filter (`Approved` + `Verified`) returns empty set | At least a subset `Approved` + `Verified` | 0 approved/verified | `backend/ingestion-report.json` |
| P0‑2 | All 89 extracted questions | `unit=""` (empty) | Unit label matching syllabus (Unit I‑V) | Empty string | extraction service stores empty `unit` |
| P0‑3 | All 89 extracted questions | `bloomLevel="Unclassified"` | One of Remember/Understand/Apply/Analyze/Evaluate/Create | Unclassified | Question model default |
| P0‑4 | All 89 extracted questions | `courseOutcome="Unmapped"` | CO1‑CO5 per syllabus | Unmapped | Question model default |
| P0‑5 | Optimization Technique (10 q) | 9/10 questions have `marks=null` | Valid integer marks (1‑20) | null | `ingestion-report.json` shows null marks |
| P0‑6 | `dataset/rtmnu/cse/question-banks/semester-7/index.json` | References two institutional PDFs (CNS, BDA) **but PDFs not present** | PDF files in `question-banks/semester-7/` | Only `index.json` | file listing |
| P0‑7 | Semesters 1‑6, 8 | No syllabus JSON, no QB, no PYQ | At minimum syllabus JSON per subject | Missing | semester‑X `index.json` status `missing` |
| P1‑1 | Course code reuse in Sem 7 | `BTECHCSE702T` used for **four** distinct electives (Deep Learning, Optimization, Gaming, Salesforce) | Unique course code per subject (or explicit elective‑group mapping) | Duplicate codes | `academic-subjects.ts` |
| P1‑2 | Course code reuse `BTECHCSE703T` for three electives (NLP, BDA, Mobile) | Same as above | Duplicate codes | `academic-subjects.ts` |
| P1‑3 | Course code reuse `BTECHCSE704T` for three open electives (Python, Java, Basics DBMS) | Same as above | Duplicate codes | `academic-subjects.ts` |
| P1‑4 | Placeholder subjects (42) | Treated as real RTMNU subjects in UI selectors but have **no verified syllabus** | Marked clearly as *unverified* / *placeholder* | No flag in UI | `academic-subjects.ts` comment |
| P2‑1 | Seed questions (CNS, OS, DBMS, CN, SE, Data Structures) | Present in MongoDB but **no unit/Bloom/CO** and **no syllabus JSON** in dataset | Full metadata parity | Missing | `seed_cns.mjs` + `academic-subjects.ts` |
| P2‑2 | PYQ metadata files | `sourceType` correctly set (official vs third‑party) but **no extraction quality flags** (OCR confidence, page‑level verification) | Confidence / quality flag per PDF | Absent | metadata JSON |

---

## Clean Data (passed audit)

| Item | Reason |
|---|---|
| Semester 7 syllabus JSON (12 files) | Valid JSON, complete unit/topic/CO/textbook structure, matches official PDF |
| Semester 7 PYQ metadata (10 files) | All required fields present, sourceType correctly labelled, file names match PDFs |
| `dataset/rtmnu/cse/index.json` & `index‑semester‑7.json` | Consistent counts, provenance, gaps documented |
| `backend/ingestion-report.json` | Accurate extraction counts, matches PDF page counts |

---

## Dirty / Suspicious Data

| Item | Suspicion |
|---|---|
| Optimization Technique marks (9 null) | Likely OCR failure – needs manual review |
| Duplicate course codes across electives (BTECHCSE702T/703T/704T) | May cause subject‑isolation bugs if code used as key |
| Placeholder subjects lacking any source flag in UI | Teachers could select them unintentionally |
| Institutional QB PDFs missing from repo | Index claims existence but files absent |
| Seed questions for 6 core subjects | Exist only in DB, no dataset representation, no metadata enrichment |

---

## Missing Data (explicit)

| Missing | Semesters / Subjects |
|---|---|
| Official syllabus JSON | Sem 1‑6, 8 (all 36 placeholder subjects) |
| Question‑bank PDFs | All semesters (only 2 referenced for Sem 7) |
| PYQ PDFs (Summer 2023, Winter 2022, …) | All semesters |
| Basics of DBMS PYQ (Winter 2023) | Sem 7 |
| Unit / Bloom / CO enrichment | All 89 extracted + 60 seed questions |
| Approved + Verified status | All questions |
| Bloom taxonomy classification pipeline | Not implemented |
| CO mapping pipeline | Not implemented |
| Curriculum version tag on each document | Unknown for all current artefacts |

---

## Recommended Fix Order (smallest practical sequence)

1. **Ingest institutional question banks** – run `backend/ingest-real-qb.mjs` (already coded) to import CNS & BDA PDFs (they already carry unit + CO).  
2. **Bulk‑approve/verify** the newly ingested questions (`POST /questions/bulk-approve-verify`).  
3. **Manually assign units** to the 89 previously extracted PYQ questions (map each to Unit I‑V using the Sem 7 syllabus).  
4. **Add Bloom & CO tags** to those questions (use syllabus CO list).  
5. **Resolve duplicate course codes** – introduce an `electiveGroup` field or use full `subjectId` as primary key in generation logic.  
6. **Download & add Basics of DBMS PYQ** (RTMNUOnline) + extract.  
7. **Collect official syllabus PDFs for Sem 1‑6, 8** → convert to same JSON schema.  
8. **Build Bloom/CO classification pipeline** (ML or human‑in‑the‑loop) for future extractions.  
9. **Add curriculum‑version field** to every syllabus/PYQ/QB record.  
10. **UI guard** – hide or flag placeholder subjects until verified syllabus exists.

---

## Final Terminal Summary

```
DATA QUALITY: PARTIAL
REAL QUESTIONS: 149   (89 extracted + 60 seed)
USABLE QUESTIONS: 0   (0 Approved+Verified with unit/Bloom/CO)
QUESTIONS REQUIRING REVIEW: 149
CRITICAL DATA ERRORS: 7  (P0 items)
SUBJECTS READY: 0
SUBJECTS NOT READY: 48
```

**Conclusion:** The dataset is **not safe** for paper generation.  Generation cannot proceed until at least steps 1‑4 above are completed for a target subject (e.g., CNS).  A full‑scale, multi‑semester, Set A/B/C capable system will require the remaining steps.  

*All findings are recorded in `dataset/rtmnu/cse/DATA_QUALITY_AUDIT.md`.*