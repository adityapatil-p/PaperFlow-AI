# RTMNU CSE Semester 1‑8 Dataset Status

> Generated on 2026‑10‑23.  This report reflects the **actual files present in the repository** – no fabricated data.

---

## 1. Data Collected (repository‑wide)

| Category | Count | Details |
|---|---:|---|
| Semesters with any artefact | **1** (Semester 7) | Only semester‑7 has syllabus JSON, PYQ PDFs + metadata, and an extraction report. |
| Subjects defined in code (`academic-subjects.ts`) | **48** | 6 “existing” (seed) + 42 placeholders across sem 1‑8. |
| Syllabus documents (JSON) | **12** | All 12 semester‑7 subjects extracted from the official RTMNU “7th Sem Syllabus CSE_compressed.pdf”. |
| Question‑bank PDFs | **0** | Only a metadata index (`question-banks/semester-7/index.json`) referencing two institutional PDFs (CNS, BDA) that are **not** in the repo. |
| PYQ PDFs | **10** | Winter 2023 papers for 10/12 semester‑7 subjects (1 official = CNS from RTMNUOnline, 9 third‑party from semester7.parapalli.dev). |
| Extracted questions (MongoDB) | **89** | From the 10 PYQ PDFs (see `backend/ingestion-report.json`). All are **Pending / Extracted** – none are Approved + Verified. |
| Subjects with usable question pool (Approved + Verified + unit + marks) | **0** | Generation pipeline requires `reviewStatus=Approved` **and** `extractionStatus=Verified`; current DB has none. |

---

## 2. Subject‑wise Counts

| Subject (id) | Semester | Course Code | Syllabus JSON | QB PDF | PYQ PDF | Extracted Qs | Approved + Verified | Unit mapped | Marks present | Bloom | CO |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| cryptography-network-security | 7 | BTECHCSE701T | ✅ | ❌ | ✅ (official) | 9 | 0 | ❌ | 9/9 | ❌ | ❌ |
| cryptography-network-security-lab | 7 | BTECHCSE701P | ✅ | ❌ | ❌ | 0 | 0 | ❌ | – | ❌ | ❌ |
| deep-learning | 7 | BTECHCSE702T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 10/10 | ❌ | ❌ |
| optimization-technique | 7 | BTECHCSE702T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 1/10 | ❌ | ❌ |
| gaming-architecture | 7 | BTECHCSE702T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 10/10 | ❌ | ❌ |
| salesforce-technology | 7 | BTECHCSE702T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 8/10 | ❌ | ❌ |
| natural-language-processing | 7 | BTECHCSE703T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 10/10 | ❌ | ❌ |
| big-data-analytics | 7 | BTECHCSE703T | ✅ | ❌ | ✅ (3rd‑party) | 9 | 0 | ❌ | 9/9 | ❌ | ❌ |
| mobile-computing | 7 | BTECHCSE703T | ✅ | ❌ | ✅ (3rd‑party) | 2 | 0 | ❌ | 2/2 | ❌ | ❌ |
| python-programming | 7 | BTECHCSE704T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 10/10 | ❌ | ❌ |
| java-programming | 7 | BTECHCSE704T | ✅ | ❌ | ✅ (3rd‑party) | 10 | 0 | ❌ | 10/10 | ❌ | ❌ |
| basics-dbms | 7 | BTECHCSE704T | ✅ | ❌ | ❌ | 0 | 0 | ❌ | – | ❌ | ❌ |
| *All other 36 subjects (sem 1‑6,8)* | 1‑6,8 | *various* | ❌ | ❌ | ❌ | 0 | 0 | ❌ | – | ❌ | ❌ |

*Seed questions exist only for 6 “existing” subjects (Data Structures, OS, DBMS, CN, SE, CNS) but they are **not** in the dataset folder and have no unit/Bloom/CO metadata.*

---

## 3. Missing Data (explicit)

| Missing Item | Semesters Affected | Reason |
|---|---|---|
| Official RTMNU syllabus PDFs (or structured JSON) | 1‑6, 8 | Not downloaded / not available in repo |
| Institutional question‑bank PDFs (CNS, BDA, others) | 7 (only metadata) | PDFs not committed |
| PYQ PDFs for Summer 2023, Winter 2022, Summer 2022, … | All | Not collected |
| Basics of DBMS PYQ (Winter 2023) | 7 | Exists on RTMNUOnline but not downloaded |
| Unit mapping on extracted questions | 7 | Extraction service stores empty `unit` |
| Bloom taxonomy classification | 7 | Default “Unclassified” |
| CO mapping | 7 | Default “Unmapped” |
| Approved + Verified status | 7 | All questions remain `Pending` / `Extracted` |
| Seed question metadata (unit, Bloom, CO) | 3,5,6 (existing subjects) | Seed data lacks those fields |

---

## 4. Source Quality

| Source | Count | Type |
|---|---:|---|
| RTMNUOnline (official) | 1 PYQ (CNS) + 1 syllabus PDF (sem 7) | **Official** |
| semester7.parapalli.dev (archive) | 9 PYQs | **Third‑party** |
| Institutional (NIT) question banks | 2 (metadata only) | **Institutional** |
| Placeholder subject definitions | 42 subjects | **Synthetic / unverified** |

---

## 5. PaperFlow Generation Readiness

| Pipeline Step | Current State | Gap |
|---|---|---|
| **Subject selection** | Works (frontend uses `academic-subjects.ts`) | OK |
| **Question Bank API (`/questions/shared`)** | Returns **empty** because filter requires `reviewStatus=Approved` **and** `extractionStatus=Verified` | No approved questions |
| **Blueprint resolution** | Uses hard‑coded 70‑mark pattern; can accept custom blueprint | OK |
| **Generator (`generatePaper`)** | Throws *“none have been approved and verified”* | Blocked by missing approved questions |
| **Unit distribution** | Requires `unit` field on questions | All extracted questions have empty `unit` |
| **Bloom / CO distribution** | Requires `bloomLevel` / `co` fields | All “Unclassified” / “Unmapped” |
| **Set A / B / C variation** | Implemented by slicing per‑unit pools | Impossible – 0 questions per unit |
| **PDF/DOCX export** | Text‑only download (`downloadPaper`) | Works once a paper is generated |

**Bottom line:** *Generation cannot produce a paper for any subject today.*

---

## 6. Required Backend / Frontend Changes (only integration gaps)

| Area | Change Needed |
|---|---|
| **Question approval workflow** | Bulk‑approve/verify extracted questions (or provide UI for teacher review). |
| **Unit enrichment** | Post‑extraction step (manual or ML) to assign syllabus unit to each question. |
| **Bloom / CO classification** | Add classification pipeline or manual tagging UI. |
| **Seed data promotion** | Move the 6 existing seed subjects into the dataset folder with full metadata (unit, Bloom, CO). |
| **Question‑bank ingestion** | Run `ingest-real-qb.mjs` (already coded) to import CNS & BDA institutional banks – they already carry unit & CO. |
| **PYQ collection script** | Automate download of missing years/sessions from RTMNUOnline & archive. |
| **Frontend guard** | Show clear “no approved questions” message instead of generic error. |

---

## 7. Verdict – Can we stop collecting data?

**NO.**

We **cannot** generate a subject‑specific, blueprint‑driven paper with the current repository content because:

1. **Zero approved + verified questions** for any subject.  
2. **No unit / Bloom / CO metadata** on the 89 extracted questions.  
3. **Only one semester (7) has any source material**; semesters 1‑6, 8 are completely empty.  
4. **Question‑bank PDFs** (the richest source of unit/CO‑tagged questions) are not in the repo.  

### Minimal next steps to reach a *limited* demo (one subject, one set)

1. Run `backend/ingest-real-qb.mjs` → imports CNS & BDA institutional banks (≈110 questions with unit + CO).  
2. Bulk‑approve those imported questions (`POST /questions/bulk-approve-verify`).  
3. Verify that the generator can now produce a 70‑mark paper for **CNS** (or BDA).  
4. Still missing: Bloom tags, Set A/B/C variation (need ≥3× pool), and all other semesters.

### Full‑scale readiness (all 8 semesters, Set A/B/C)

- Collect official syllabus PDFs for sem 1‑6, 8 → convert to JSON (units, COs).  
- Download ≥3 years of PYQs per subject per session.  
- Ingest institutional question banks for every subject.  
- Build / run Bloom & CO classification pipeline.  
- Ensure ≥60 approved questions per subject per semester.

Only after those data‑collection and enrichment steps will PaperFlow be able to fulfil the teacher‑demo flow end‑to‑end.

--- 

*End of report.*