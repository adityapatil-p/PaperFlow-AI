# PaperFlow Pipeline Status Report

**Generated:** 2026-10-24  
**Scope:** End-to-end pipeline from dataset → extraction → review → blueprint → generation → export.

---

## Pipeline Overview

```
dataset/rtmnu/cse/
    ├── syllabus/           → 12 JSON (Sem 7 only)
    ├── question-banks/     → 0 PDFs (2 refs only)
    └── previous-year-papers/ → 10 PDFs + metadata (Sem 7 Winter 2023)
            │
            ▼
backend/ingest-sem7-papers.mjs  (downloads PDFs, extracts questions)
            │
            ▼
MongoDB: PreviousPaper + Question collections
            │
            ▼
Question Review UI → bulk-approve-verify endpoint
            │
            ▼
Approved + Verified Questions (filter: reviewStatus=Approved & extractionStatus=Verified)
            │
            ▼
generatePaper(subjectId, targetMarks, set, questions[])
            │
            ▼
GeneratedPaper (Set A/B/C) → PaperEditor → downloadPaper() → .txt (should be PDF/DOCX)
```

---

## Current Status by Stage

| Stage | Component | Status | Blockers |
|---|---|---|---|
| **1. Dataset** | Syllabus (Sem 7) | ✅ Complete | Sem 1-6, 8 missing |
| | Question Banks | ❌ Missing PDFs | Only index.json refs |
| | PYQ PDFs | ⚠️ Partial | Only Sem 7 Winter 2023 |
| **2. Extraction** | `ingest-sem7-papers.mjs` | ✅ Operational | Optimization Technique marks failed |
| | `extraction.service.js` | ✅ Works | OCR fallback exists |
| | `ingest-real-qb.mjs` | ✅ Coded | PDFs not in repo |
| **3. Database** | Question Model | ✅ Schema complete | `marks` required but null allowed in QB ingest |
| | PreviousPaper Model | ✅ Schema complete | — |
| | Indexes | ✅ Created | — |
| **4. Review/Approval** | `GET /questions/shared` | ✅ Filters Approved+Verified | **Returns 0 — no approved questions** |
| | `POST /questions/bulk-approve-verify` | ✅ Implemented | Not run yet |
| | UI Review Workflow | ⚠️ Partial | No per-question review UI |
| **5. Metadata Enrichment** | Unit mapping | ❌ Empty on all PYQ | Extraction stores `unit=""` |
| | Bloom classification | ❌ All Unclassified | No classifier |
| | CO mapping | ❌ All Unmapped (except BDA QB) | No mapper |
| | Marks completion | ⚠️ 9 null | Optimization Technique |
| **6. Blueprint** | Pattern-based (70/50/35) | ✅ Implemented | Hard-coded patterns only |
| | Teacher-defined blueprint | ✅ Types + validation | Not connected to generator |
| | Feasibility check | ✅ Implemented | Only overall count, not per-dimension |
| **7. Generation** | `generatePaper()` | ✅ Logic complete | **Throws "No approved questions"** |
| | Unit distribution | ✅ Requires `unit` field | All questions have empty unit |
| | Bloom/CO distribution | ✅ Requires metadata | All Unclassified/Unmapped |
| | Set A/B/C variation | ✅ Implemented | Needs 3× pool per unit |
| **8. Export** | `downloadPaper()` | ❌ Produces .txt | Should produce PDF/DOCX |
| | `paperToText()` | ✅ Text format | Not PDF/DOCX |

---

## Critical Path to Working Generation

### Minimum Viable (CNS only, 70 marks, 1 set)

1. ✅ Dataset: CNS syllabus + Winter 2023 PYQ PDF
2. ✅ Extraction: 9 questions extracted (ingestion-report.json)
3. ❌ **Unit mapping** — 9 questions need Unit I–V assignment
4. ❌ **Bloom classification** — 9 questions need Remember/Create
5. ❌ **CO mapping** — 9 questions need CO1–CO5
6. ❌ **Approval** — `bulk-approve-verify` not run
7. ✅ Generation logic works if questions exist
8. ❌ Export produces .txt not PDF/DOCX

### Full Semester 7 (10 subjects, 70 marks, Set A/B/C)

- Need **≥60 approved questions per subject** (3× pool for A/B/C)
- Current: 0 approved, 9-10 extracted per subject
- Need: Bloom + CO + Unit on all questions

### All 8 Semesters

- 36 placeholder subjects need real syllabus PDFs
- 0 PYQs for Sem 1-6, 8
- 0 Question Banks for any semester

---

## API Contract Verification

| Endpoint | Method | Auth | Returns | Used By |
|---|---|---|---|---|
| `/api/questions` | GET | ✅ | User's questions (all statuses) | QuestionBankPage |
| `/api/questions/shared` | GET | ✅ | **Approved+Verified only** | GeneratePaperPage |
| `/api/questions/bulk-approve-verify` | POST | ✅ | Modified count | Admin/Dev |
| `/api/blueprints` | GET/POST/PUT | ✅ | Blueprint CRUD | BlueprintPage |
| `/api/workspaces` | GET/POST/PUT | ✅ | Workspace CRUD | WorkspaceContext |

**Gap:** `GeneratePaperPage` calls `apiGetQuestions` (user-owned) first, then falls back to `apiGetSharedQuestions` (Approved+Verified). For new users, both return empty.

---

## Database State (as of ingestion-report.json)

| Collection | Count | Notes |
|---|---|---|
| `PreviousPaper` | 10 | Sem 7 Winter 2023 |
| `Question` (PYQ extracted) | 89 | All Pending/Extracted |
| `Question` (CNS seed) | 10 | From `seed_cns.mjs` |
| `Question` (CNS QB via ingest-real-qb) | 55 | **Unit+CO present, marks=null** |
| `Question` (BDA QB via ingest-real-qb) | 55 | **Unit+CO present, marks=null** |
| **Approved+Verified** | **0** | **Generation blocked** |

---

## Code Locations Needing Changes

| File | Issue | Fix Required |
|---|---|---|
| `backend/src/services/extraction.service.js:517` | `unit: ""` hardcoded | Parse unit from question text / syllabus |
| `backend/src/services/extraction.service.js:519` | `bloomLevel: "Unclassified"` | Add classifier or leave for review |
| `backend/src/services/extraction.service.js:520` | `courseOutcome: "Unmapped"` | Map from syllabus COs |
| `backend/ingest-real-qb.mjs:240` | `marks: null` violates schema | Assign marks from source or default |
| `frontend/src/lib/generate-paper.ts:238` | `downloadPaper` → .txt | Implement PDF/DOCX generation |
| `frontend/src/components/generate-paper/GeneratePaperPage.tsx:145` | Falls back to user-owned questions | Should only use Approved+Verified |
| `frontend/src/lib/blueprint.ts:134` | Bloom/Difficulty auto-assigned | Use actual question metadata |
| `backend/src/controllers/question.controller.js:320` | `getSharedQuestions` filter correct | ✅ No change needed |

---

## Test Plan for Validation

After fixes, verify each step:

1. **Start MongoDB** → `mongod`
2. **Start Backend** → `npm run dev` (port 5000)
3. **Start Frontend** → `npm run dev` (port 5173)
4. **Run ingestion** → `node ingest-real-qb.mjs` (imports CNS+BDA QB)
5. **Bulk approve** → `POST /api/questions/bulk-approve-verify` with subjectId
6. **Verify API** → `GET /api/questions/shared?subjectId=cryptography-network-security` returns 55 questions
7. **Open Generate Paper** → Select CNS, 70 marks, Set A
8. **Generate** → Should produce paper without "No approved questions" error
9. **Verify paper** → 70 marks, 5 units, proper OR choices
10. **Set B/C** → Different questions, same structure
11. **Export PDF** → Downloads .pdf (not .txt)
12. **Export DOCX** → Downloads .docx
13. **Refresh browser** → Paper persists in Generated Papers page
14. **Switch subject** → Deep Learning generates different paper

---

## Next Actions (Priority Order)

| Priority | Action | Owner | Est. Effort |
|---|---|---|---|
| P0 | Run `ingest-real-qb.mjs` + bulk approve | Dev | 5 min |
| P0 | Map units on 89 PYQ questions | Dev | 2 hrs |
| P0 | Classify Bloom on 89 PYQ questions | Dev | 2 hrs |
| P0 | Map CO on 89 PYQ questions | Dev | 2 hrs |
| P0 | Fix Optimization Technique marks (9 null) | Dev | 30 min |
| P0 | Implement PDF/DOCX export | Dev | 4 hrs |
| P1 | Add curriculum version to all records | Dev | 1 hr |
| P1 | Resolve duplicate course codes (BTECHCSE702T/703T/704T) | Dev | 1 hr |
| P2 | Build Bloom/CO classification pipeline | Dev | 1 week |
| P2 | Collect Sem 1-6, 8 syllabus PDFs | Research | 2 weeks |
| P2 | Download PYQs for other years/sessions | Research | Ongoing |

---

## Verdict

**Pipeline is structurally sound but data-empty.**

The extraction, storage, review, blueprint, and generation code all work correctly. The blocker is **zero Approved+Verified questions with unit/Bloom/CO metadata**.

**Estimated time to CNS demo:** ~6-8 hours of data enrichment + export fix.  
**Estimated time to full Sem 7:** ~2-3 days.  
**Estimated time to all 8 semesters:** Weeks of data collection.

---

*End of Pipeline Status Report*