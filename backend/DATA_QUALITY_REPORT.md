# PaperFlow Data Quality Report

**Generated:** 2026-10-24  
**Scope:** Full audit of RTMNU CSE Semester 1-8 dataset, MongoDB Question collection, and extraction pipeline.

---

## Executive Summary

| Metric | Value |
|--------|-------|
| **Overall Data Quality** | **PARTIAL** |
| Semesters with any artefacts | 1 (Semester 7 only) |
| Subjects defined in code | 48 (6 existing + 42 placeholders) |
| Syllabus JSON documents | 12 (all Sem 7) |
| Question-bank PDFs in repo | 0 (2 referenced only) |
| PYQ PDFs in dataset | 10 (Winter 2023, Sem 7) |
| MongoDB extracted questions | 89 |
| Seed questions (6 core subjects) | ~60 |
| **Approved + Verified questions** | **0** |
| Questions with unit mapping | 0 |
| Questions with Bloom ≠ Unclassified | 0 |
| Questions with CO ≠ Unmapped | 0 (except BDA ingest: 55 with CO) |
| Questions missing marks | 9 (Optimization Technique) |

**Bottom line:** Generation pipeline is blocked — no subject has Approved+Verified questions with unit/Bloom/CO metadata.

---

## 1. Subject-Wise Data Inventory

| Sem | Subject (id) | Course Code | Syllabus JSON | QB PDF | PYQ PDF | Extracted | Seed Qs | Approved | Verified | Unit | Bloom | CO | Marks |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | engineering-mathematics-1 | MA101 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 1 | engineering-physics | PH101 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 1 | engineering-chemistry | CH101 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 1 | programming-for-problem-solving | CS101 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 2 | engineering-mathematics-2 | MA201 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 2 | basic-electrical-engineering | EE201 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 2 | engineering-graphics | ME201 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 2 | communication-skills | HS201 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 3 | data-structures | CS301 | ❌ | ❌ | ❌ | 0 | ~10 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 3 | discrete-mathematics | MA301 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 3 | digital-logic | CS302 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 3 | object-oriented-programming | CS303 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 3 | linear-algebra | MA302 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 4 | analysis-of-algorithms | CS404 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 4 | automata-theory | CS405 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 4 | microprocessor | CS406 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 4 | probability-statistics | MA401 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 5 | operating-systems | CS401 | ❌ | ❌ | ❌ | 0 | ~10 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 5 | dbms | CS402 | ❌ | ❌ | ❌ | 0 | ~10 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 5 | compiler-design | CS503 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 5 | computer-organization | CS504 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 6 | computer-networks | CS403 | ❌ | ❌ | ❌ | 0 | ~10 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 6 | web-technologies | CS601 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 6 | machine-learning | CS602 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 6 | artificial-intelligence | CS603 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 6 | information-security | CS604 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 7 | cryptography-network-security | BTECHCSE701T | ✅ | ❌ | ✅ (official) | 9 | ~10 | 0 | 0 | ❌ | ❌ | ❌ | 9/9 |
| 7 | cryptography-network-security-lab | BTECHCSE701P | ✅ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 7 | deep-learning | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 9 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 9/9 |
| 7 | optimization-technique | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 1/10 |
| 7 | gaming-architecture | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 10/10 |
| 7 | salesforce-technology | BTECHCSE702T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 8/10 |
| 7 | natural-language-processing | BTECHCSE703T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 10/10 |
| 7 | big-data-analytics | BTECHCSE703T | ✅ | ❌ | ✅ (3rd) | 9 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 9/9 |
| 7 | mobile-computing | BTECHCSE703T | ✅ | ❌ | ✅ (3rd) | 2 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 2/2 |
| 7 | python-programming | BTECHCSE704T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 10/10 |
| 7 | java-programming | BTECHCSE704T | ✅ | ❌ | ✅ (3rd) | 10 | 0 | 0 | 0 | ❌ | ❌ | ❌ | 10/10 |
| 7 | basics-dbms | BTECHCSE704T | ✅ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 8 | deep-learning-advanced | CS801 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 8 | nlp-advanced | CS802 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |
| 8 | devops | CS803 | ❌ | ❌ | ❌ | 0 | 0 | 0 | 0 | ❌ | ❌ | ❌ | – |

**Notes:**
- "Seed Qs" = questions in MongoDB from `seed_cns.mjs` (CNS) and similar scripts for 5 other core subjects.
- BDA & CNS institutional question banks (ingest-real-qb.mjs) insert 55 questions each with **unit + CO** but **marks=null, bloom=Unclassified**.
- All 89 PYQ-extracted questions have `unit=""`, `bloomLevel="Unclassified"`, `courseOutcome="Unmapped"`.

---

## 2. Data Quality Issues (Classified)

### P0 — Critical (Blocks Generation)

| # | Location | Problem | Expected | Actual |
|---|---|---|---|---|
| P0-1 | MongoDB `Question` (all 89 PYQ + 110 QB) | `reviewStatus=Pending`, `extractionStatus=Extracted` | At least subset `Approved`+`Verified` | 0 approved/verified |
| P0-2 | All 89 PYQ questions | `unit=""` (empty string) | Unit I–V per syllabus | Empty |
| P0-3 | All 89 PYQ questions | `bloomLevel="Unclassified"` | Remember–Create | Unclassified |
| P0-4 | All 89 PYQ questions | `courseOutcome="Unmapped"` | CO1–CO5 per syllabus | Unmapped |
| P0-5 | Optimization Technique (10 PYQ) | 9/10 have `marks=null` | Valid integer 1–20 | null |
| P0-6 | `dataset/.../question-banks/semester-7/index.json` | References 2 PDFs (CNS, BDA) | PDF files in folder | Only index.json exists |
| P0-7 | Semesters 1–6, 8 | No syllabus, QB, PYQ | At minimum syllabus JSON | Missing |

### P1 — High (Data Integrity)

| # | Location | Problem |
|---|---|---|
| P1-1 | `academic-subjects.ts` lines 489, 517, 545, 571 | `BTECHCSE702T` used for 4 distinct electives |
| P1-2 | `academic-subjects.ts` lines 599, 627, 651 | `BTECHCSE703T` used for 3 electives |
| P1-3 | `academic-subjects.ts` lines 683, 711, 739 | `BTECHCSE704T` used for 3 open electives |
| P1-4 | 42 placeholder subjects | Treated as real in UI selectors, no verified syllabus |
| P1-5 | BDA QB questions | `marks=null` (should be integer per schema) |

### P2 — Medium (Usability)

| # | Location | Problem |
|---|---|---|
| P2-1 | Seed questions (6 core subjects) | No unit/Bloom/CO, no syllabus JSON in dataset |
| P2-2 | PYQ metadata JSON | No OCR confidence / page-level quality flags |
| P2-3 | `GeneratePaperPage.tsx` | Falls back to `apiGetQuestions` (user-owned) then `apiGetSharedQuestions` (Approved+Verified) — but both empty for new users |

---

## 3. Clean vs Dirty Data

### Clean (Passes Audit)
- Semester 7 syllabus JSON (12 files) — valid structure, matches official PDF
- Semester 7 PYQ metadata (10 files) — all required fields, correct sourceType
- `dataset/rtmnu/cse/index.json` & `index-semester-7.json` — consistent counts
- `backend/ingestion-report.json` — accurate extraction counts

### Dirty / Suspicious
- Optimization Technique marks (9 null) — likely OCR failure
- Duplicate course codes across electives — may cause subject-isolation bugs
- Placeholder subjects lack source flag in UI — teachers can select unverified subjects
- Institutional QB PDFs missing from repo — index claims existence
- Seed questions for 6 core subjects — exist only in DB, no metadata enrichment

---

## 4. Missing Data (Explicit)

| Missing Item | Affected Semesters/Subjects |
|---|---|
| Official syllabus JSON | Sem 1–6, 8 (36 placeholder subjects) |
| Question-bank PDFs | All semesters (only 2 refs for Sem 7) |
| PYQ PDFs (Summer 2023, Winter 2022, …) | All semesters |
| Basics of DBMS PYQ (Winter 2023) | Sem 7 |
| Unit / Bloom / CO enrichment | All 89 PYQ + 60 seed + 110 QB questions |
| Approved + Verified status | All questions |
| Bloom taxonomy classification pipeline | Not implemented |
| CO mapping pipeline | Not implemented |
| Curriculum version tag | Unknown for all artefacts |

---

## 5. Recommended Fix Order (Minimal Practical Sequence)

1. **Ingest institutional question banks** — run `backend/ingest-real-qb.mjs` (imports CNS & BDA PDFs with unit+CO).
2. **Bulk-approve/verify** those questions (`POST /questions/bulk-approve-verify`).
3. **Assign units** to 89 PYQ questions (map each to Unit I–V using Sem 7 syllabus).
4. **Add Bloom & CO tags** to those questions (use syllabus CO list).
5. **Resolve duplicate course codes** — add `electiveGroup` field or use `subjectId` as primary key.
6. **Download & add Basics of DBMS PYQ** (RTMNUOnline) + extract.
7. **Collect official syllabus PDFs for Sem 1–6, 8** → convert to JSON schema.
8. **Build Bloom/CO classification pipeline** (ML or human-in-the-loop).
9. **Add curriculum-version field** to every syllabus/PYQ/QB record.
10. **UI guard** — hide/flag placeholder subjects until verified syllabus exists.

---

## 6. Validation Checklist for Each Question Record

| Field | Required for Generation? | Current State | Action |
|---|---|---|---|
| `questionText` | ✅ | OK | — |
| `subjectId` | ✅ | OK | — |
| `semester` | ⚠️ (derived) | Missing on seed | Add to seed docs |
| `unit` | ✅ | **Empty** on PYQ | Map from syllabus |
| `marks` | ✅ | 9 null (Optimization) | Fix OCR / manual |
| `bloomLevel` | ✅ | All Unclassified | Classify |
| `courseOutcome` | ✅ | All Unmapped (except BDA QB) | Map from syllabus |
| `reviewStatus` | ✅ | All Pending | Approve subset |
| `extractionStatus` | ✅ | All Extracted | Verify subset |
| `sourcePaperId` | ✅ | OK | — |
| `sourceYear/Session` | ✅ | OK | — |
| `sourcePage` | ⚠️ | Empty on QB | Add from PDF |

---

*End of Data Quality Report*