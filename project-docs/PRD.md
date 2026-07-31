# Product Requirements Document (PRD)

**Project Title:** Development of an AI-enabled Automated Question Paper Generation and Bloom's Taxonomy-based Difficulty Analysis System

**Document Status:** Draft
**Document Owner:** Final Year Major Project Team

---

## Project Vision

An academic productivity platform that lets university faculty create high-quality descriptive theory question papers in significantly less time than manual preparation. The system combines the Gemini API, prompt engineering, and a deterministic rule engine to analyse syllabi and previous papers, build question banks, and generate balanced, pattern-consistent paper sets — with AI working silently in the background and no chatbot interface.

## Problem Statement

Preparing descriptive theory question papers manually is time-consuming and error-prone. Faculty must match a given exam pattern (marks, section structure, and question types), ensure full syllabus coverage, maintain a sensible balance of Bloom's Taxonomy levels, avoid repeating questions already asked in recent years, and produce multiple sets (Set A, Set B, Set C) that are equivalent in difficulty and pattern but not identical in content. Doing this consistently across subjects is difficult, and previous papers are often the only implicit guide to pattern and difficulty.

## Goals

- Reduce the time required to create university theory question papers.
- Improve syllabus coverage in generated papers.
- Maintain a balanced Bloom's Taxonomy distribution across levels.
- Keep question sets consistent in pattern, marks, and difficulty profile while minimising question repetition.
- Reduce question similarity between sets and against previous years.
- Provide transparent, reviewable output so faculty remain in control of the final paper.
- Grow a reusable question bank per subject that improves with each use.

## Target Users

### Primary Users

- University faculty members.
- Age range: 28–60.
- Primarily non-technical users — the system must not require technical knowledge to operate.
- Users responsible for designing question papers for theory (descriptive) examinations.

### Future Users

- Departments (shared question banks and templates).
- Universities (institutional patterns and standards).
- Examination cells (paper standardisation and approvals).

## User Personas

### Assistant Professor

**Goals:**
- Prepare question papers quickly during exam season.
- Ensure full syllabus coverage.
- Avoid repeating questions already asked in recent years.
- Produce multiple sets (Set A / Set B / Set C) for different batches.

**Pain Points:**
- Manual paper design is time-consuming and repetitive.
- Difficulty matching the university exam pattern by hand.
- Risk of unbalanced Bloom's Taxonomy levels.
- High pressure to deliver multiple sets within a short window.

**Technical Skill Level:**
- Comfortable with basic computer use (email, document editors, web forms).
- Not a programmer; does not read technical output.

**How the System Helps:**
- Automates pattern analysis and question selection from previous papers.
- Provides a reviewable blueprint before anything is generated.
- Generates balanced sets with consistent coverage and Bloom distribution.
- The editor lets them fine-tune individual questions without rebuilding the paper.

### Associate Professor / HOD

**Goals:**
- Standardise paper quality across subjects.
- Supervise the paper-setting process.
- Ensure papers follow the university pattern.
- Reduce the time junior faculty spend on paper preparation.

**Pain Points:**
- Inconsistent paper quality across faculty members.
- Manual review of multiple drafts.
- No single record of previous papers and patterns.
- Difficulty enforcing Bloom balance and coverage across subjects.

**Technical Skill Level:**
- Similar to an assistant professor.
- Also responsible for reviewing and coordinating work done by others.

**How the System Helps:**
- Provides a consistent workflow with quality checks that give reasons, not just scores.
- The workspace timeline acts as an audit trail for what was done and when.
- Blueprint review gives a control point before papers are generated.
- Reduces back-and-forth with junior faculty over drafts.

### Visiting Faculty

**Goals:**
- Prepare papers quickly despite limited time on campus.
- Work with syllabi and patterns they are not deeply familiar with.
- Produce papers that match the department's established format.

**Pain Points:**
- Limited time during visits.
- Unfamiliar with the exact exam pattern and previous questions.
- No established personal workflow or template to follow.

**Technical Skill Level:**
- Varies; often basic computer literacy only.
- Prefers guided, step-by-step interaction over open-ended tools.

**How the System Helps:**
- Onboarding is fully guided, from login to a ready workspace.
- Uploaded previous papers teach the system the pattern, so the department's format is followed automatically.
- The question bank provides ready questions.
- Generation plus review lets them produce an acceptable paper in a single sitting.

## Workflow

The system is **Workspace First**. Each subject has its own dedicated workspace containing its syllabus, previous papers, question bank, drafts, final papers, templates, and timeline. There is no dashboard of fake analytics charts.

### Primary Workflow

1. Faculty login.
2. First login — faculty creates a subject workspace.
3. Faculty uploads the syllabus PDF.
4. Faculty uploads previous year question papers.
5. System runs the analysis pipeline:
   - Topic extraction.
   - Pattern analysis.
   - Question bank creation.
6. Workspace becomes ready.
7. Faculty generates a question paper.
8. Blueprint preview is shown.
9. Teacher reviews and confirms the blueprint.
10. System generates Set A / Set B / Set C.
11. Faculty edits papers in the paper editor.
12. Quality check is run.
13. Faculty exports as PDF / DOCX.

### AI Analysis Pipeline

Analysis happens in multiple stages:

- Document processing.
- Text extraction.
- Topic extraction.
- Bloom classification.
- Difficulty estimation.
- Previous paper pattern analysis.
- Question bank mapping.
- Coverage analysis.

The system does **not** use a custom-trained LLM. It uses the Gemini API combined with prompt engineering and a rule-based workflow to produce deterministic, reviewable output.

## Features

### Workspace Management

- Subject-specific workspaces.
- Workspace holds syllabus, previous papers, question bank, draft papers, final papers, templates, and a timeline.

### Document Processing

- Upload of syllabus PDFs and previous year question papers.
- Text extraction from uploaded documents.

### AI Processing Pipeline

- Topic extraction from syllabus and papers.
- Pattern analysis of previous papers (marks, sections, question types, frequency).
- Bloom's Taxonomy classification of questions.
- Difficulty estimation.
- Question bank mapping and coverage analysis.
- Background processing with no chatbot interaction.

### Question Bank

- Grows continuously from three sources:
  - Previous year questions.
  - Teacher-added questions.
  - AI-generated questions (teacher approved before use).
- Review workflow before AI-generated questions become usable.

### Blueprint Generation

- Blueprint is the core of the system.
- Faculty review and approve the blueprint before any paper generation begins.
- Blueprint captures exam pattern, marks distribution, topic coverage, Bloom distribution, and difficulty profile.

### Paper Generation

- Faculty chooses exam type, total marks, difficulty profile, and number of sets.
- System generates balanced papers that maintain:
  - Same marks.
  - Same pattern.
  - Same Bloom distribution.
  - Same difficulty distribution.
  - Different questions.
  - Low similarity between sets.

### Paper Editor

- Document-style editor inspired by Google Docs and Notion.
- Inline editing.
- Rewrite question.
- Regenerate a single question.
- Change Bloom level.
- Change difficulty.
- Version history.
- Comments.
- Export.

### Quality Analysis

- Paper quality score.
- Coverage meter.
- Similarity checker.
- Bloom distribution.
- Difficulty distribution.
- Recommendations.
- Every score is transparent and accompanied by reasons.

### Export

- Export final papers as PDF and DOCX.

## Question Lifecycle

Questions in the question bank move through a defined lifecycle.

1. **Draft:** the question is entered (by the teacher) or generated (by AI) but not yet used.
2. **AI Suggested:** the question was produced by AI and is awaiting teacher review. It is not available for use in papers until reviewed.
3. **Teacher Reviewed:** the teacher has examined the question and accepted or corrected its content, topic, Bloom level, and difficulty.
4. **Approved:** the question has been approved and is available for use in generated papers.
5. **Frequently Used:** questions selected in papers multiple times are marked so faculty can recognise and rotate them, avoiding overuse.
6. **Archived:** questions that are outdated, low quality, or no longer relevant are archived instead of deleted, preserving history.

The lifecycle guarantees that only teacher-approved questions can appear in generated papers, and that repeated use stays visible.

## Difficulty Profiles

Papers use a difficulty profile rather than a single difficulty setting. A profile defines the intended mix of easy, medium, and hard questions across the whole paper.

Built-in profiles:

- **Easy Focus:** a higher share of easy and medium questions; suitable for introductory or internal assessments.
- **Balanced:** an even mix of easy, medium, and hard questions; the default for standard university theory papers.
- **Advanced:** a higher share of hard and analytical questions; suitable for final assessments.
- **Custom:** faculty define their own percentage split across difficulty levels.

Why profiles are better than a single difficulty level:

- A single level (e.g., "difficult") is ambiguous about the overall composition of the paper.
- A profile expresses a target distribution that generation and quality checks can measure against.
- Blueprints and quality analysis compare the actual paper against the chosen profile and report deviations with reasons.

## User Journey

### First Login

1. Faculty registers and logs in.
2. Faculty is prompted to create their first subject workspace.
3. Faculty names the workspace (e.g., "Big Data Analytics").

### Workspace Setup

1. Faculty uploads the syllabus PDF.
2. Faculty uploads previous year question papers.
3. System runs the analysis pipeline in the background.
4. Workspace shows a "ready" state with topics, patterns, and an initial question bank.

### Paper Creation

1. Faculty initiates paper generation.
2. Faculty selects exam type, total marks, difficulty profile, and number of sets.
3. Faculty reviews the generated blueprint.
4. Faculty confirms the blueprint or adjusts it.
5. System generates the requested sets.
6. Faculty reviews each paper in the editor.

### Review and Refine

1. Faculty edits questions inline.
2. Faculty rewrites or regenerates individual questions.
3. Faculty adjusts Bloom level or difficulty where needed.
4. Faculty checks quality scores and follows recommendations.

### Finalise

1. Faculty runs the final quality check.
2. Faculty exports the paper as PDF or DOCX.

## First-Time User Experience

The onboarding flow takes a faculty member from login to a ready workspace without assistance. No analytics or filler screens are shown — every screen has one clear purpose.

### Step 1: Login

- Faculty signs in with email and password.
- On first login, the system prompts them to create a subject workspace instead of showing an empty dashboard.
- A short message explains that each subject gets its own dedicated workspace.

### Step 2: Create Workspace

- Faculty names the workspace (e.g., "Big Data Analytics").
- The system explains what the workspace will hold: syllabus, previous papers, question bank, drafts, final papers, templates, and timeline.
- The workspace is created and its setup status is shown.

### Step 3: Upload Syllabus

- The system prompts the faculty to upload the syllabus PDF.
- A simple upload screen with a single clear next step.
- The file is validated, and the status updates once uploaded.

### Step 4: Upload Previous Papers

- The system asks for previous year question papers (one or more).
- Faculty can skip this step and add papers later, but the guidance explains that papers teach the system the exam pattern.
- Uploaded papers are listed by filename.

### Step 5: AI Processing

- The system runs the analysis pipeline in the background.
- Faculty sees a plain-language progress state: processing syllabus, extracting topics, analysing previous papers, building the question bank.
- No technical details or logs are shown.

### Step 6: Workspace Ready

- When analysis completes, the workspace shows a ready state.
- Faculty sees extracted topics, the detected exam pattern, and an initial question bank.
- A single clear call to action: "Generate a Question Paper."
- If a step failed, the faculty is told which step failed and how to retry.

## Empty State Philosophy

Every empty page guides the user toward the next meaningful action. An empty page is never a dead end.

- **No Workspace:** the home page explains what a workspace is and prompts the faculty to create their first subject workspace.
- **No Question Bank:** the question bank page explains how questions are added (from previous papers, teacher additions, or AI suggestions) and prompts the faculty to upload previous papers or add a question.
- **No Generated Papers:** the papers area prompts the faculty to generate a first paper, with the blueprint preview shown before generation.
- **No Templates:** the templates area explains what a template is and prompts the faculty to create one from a confirmed blueprint or an exported paper.

Each empty state includes a short explanation and a single primary action, with no other noise.

## Workspace Home

The Workspace Home is the landing page of each subject workspace. It is not a dashboard of charts. It contains:

- **Continue Working:** one-click entry into the most recent in-progress activity (e.g., a draft paper being edited).
- **Recent Activity:** a short list of recent events (paper generated, blueprint approved, export completed).
- **Pending Tasks:** actions that need attention (review AI-suggested questions, confirm a blueprint, fix a failed upload).
- **Workspace Timeline:** a chronological history of everything done in the workspace.
- **Quick Actions:** the most common actions (upload documents, generate a paper, open the question bank, export).

This layout saves faculty time because returning to a workspace immediately shows where they left off and what needs attention, instead of requiring them to remember the state.

## Workspace Timeline

Each workspace keeps a chronological activity history. Every significant event is recorded.

Example events:

- Workspace created.
- Syllabus uploaded.
- Previous papers uploaded.
- AI analysis completed.
- Blueprint approved.
- Paper generated (Set A / Set B / Set C).
- Question approved.
- Exported PDF / DOCX.

Purpose:

- **Audit trail:** the timeline shows what was done and when, which matters for accountability in an academic setting.
- **Easy continuation:** if a faculty member returns to a workspace after days, the timeline shows exactly where the work stopped.

## Functional Requirements

### Authentication

- Faculty can register with an email and password.
- Faculty can log in and log out.
- Faculty sessions persist across refreshes.
- Passwords are stored securely (hashed).
- A faculty member can only access their own workspaces.

### Workspace Management

- A faculty member can create, rename, and delete a subject workspace.
- Each workspace is isolated from all other workspaces.
- A workspace stores its syllabus, previous papers, question bank, draft papers, final papers, templates, and timeline.
- Workspace metadata includes subject name, creation date, and processing status.

### Document Upload

- Faculty can upload syllabus PDFs.
- Faculty can upload multiple previous year question papers.
- The system validates the file type and size.
- Uploaded documents are stored securely and associated with the correct workspace.

### AI Processing

- The system extracts text from uploaded PDFs.
- The system extracts topics from the syllabus.
- The system analyses previous papers for pattern (marks, sections, question types).
- The system classifies questions by Bloom's Taxonomy level.
- The system estimates question difficulty.
- The system maps questions to topics and updates coverage information.
- All processing runs in the background; the faculty member is not required to interact with AI.

### Question Bank

- The question bank stores questions tagged with topic, Bloom level, and difficulty.
- Questions carry a source: previous year, teacher-added, or AI-generated.
- AI-generated questions must be reviewed and approved by the teacher before they can be used in a paper.
- Faculty can add, edit, and delete questions manually.
- Faculty can filter the question bank by topic, Bloom level, difficulty, and source.

### Blueprint

- The system generates a blueprint based on the exam pattern and syllabus.
- The blueprint previews marks distribution, section structure, topic coverage, Bloom distribution, and difficulty distribution.
- Faculty can review the blueprint before generation.
- Faculty can confirm or adjust the blueprint.
- No paper is generated before the blueprint is confirmed.

### Paper Generation

- Faculty selects exam type, total marks, difficulty profile, and number of sets.
- The system generates the requested number of sets.
- Each set maintains the same marks, pattern, Bloom distribution, and difficulty distribution as defined in the blueprint.
- Questions across sets must differ, with low similarity between sets and against previous years.
- Generation output is deterministic enough to be reviewed and refined.

### Paper Editor

- Faculty can edit any question inline.
- Faculty can rewrite a question using the AI assistance.
- Faculty can regenerate a single question.
- Faculty can change the Bloom level or difficulty of a question.
- The editor keeps version history of changes.
- Faculty can leave comments on questions or sections.
- The editor supports undo of accidental changes.

### Quality Analysis

- The system computes a paper quality score with a breakdown of contributing factors.
- A coverage meter shows how well the paper covers the syllabus.
- A similarity checker compares sets against each other and against previous years.
- Bloom and difficulty distributions are displayed per section and for the whole paper.
- The system provides recommendations to improve the paper.
- Every score must be accompanied by the reasons behind it.

### Export

- Faculty can export a single paper or multiple sets.
- Export formats are PDF and DOCX.
- Exported papers follow the selected university pattern and formatting.

### Settings

- Faculty can update their profile and password.
- Faculty can manage workspace-level defaults (e.g., default difficulty profile, default pattern).

## Non-Functional Requirements

### Performance

- Document upload and extraction should complete within a reasonable time.
- AI analysis pipeline should run in the background without blocking the interface.
- Paper generation should complete quickly enough for interactive use.
- The editor should respond smoothly to typing and edits.

### Scalability

- The system should handle a growing number of workspaces and questions per workspace.
- The question bank should grow without degrading performance.
- Architecture should allow multiple concurrent users.

### Reliability

- Long-running analysis jobs must tolerate failures and recover.
- No paper, question, or document data should be lost during processing.
- Generation must never produce a paper that violates the confirmed blueprint pattern.

### Security

- Faculty accounts and workspaces must be isolated.
- Uploaded documents and generated papers are private to the workspace owner.
- Passwords are stored hashed; API keys used for Gemini are kept server-side and never exposed to the client.

### Usability

- The system must be usable by non-technical faculty aged 28–60.
- The primary workflow should be discoverable without training.
- AI behaviour must be transparent — the user should always know what the system did and why.

### Accessibility

- The interface should follow basic accessibility standards (keyboard navigation, readable contrast, clear focus states).

### Maintainability

- The codebase should be modular, with clear separation between document processing, AI calls, rule engine, and UI.
- AI prompts and rule configurations should be maintainable independently of application code.

### Responsiveness

- The interface should work on desktop and laptop screen sizes (primary use case is desktop).
- The interface should remain usable on smaller screens without breaking the editor.

## User Stories

- As a faculty member, I want to create a workspace for each subject so that my syllabus, papers, and question bank stay organised in one place.
- As a faculty member, I want to upload my syllabus PDF so that the system knows the full set of topics to cover.
- As a faculty member, I want to upload previous year question papers so that the system can learn the exam pattern and avoid repeating old questions.
- As a faculty member, I want the system to extract topics from my syllabus automatically so that I do not have to type them manually.
- As a faculty member, I want the system to detect the exam pattern from previous papers so that generated papers match the official format.
- As a faculty member, I want to review the blueprint before papers are generated so that I can correct pattern, marks, or coverage before anything is produced.
- As a faculty member, I want to choose the exam type, total marks, difficulty profile, and number of sets so that the output matches my examination requirements.
- As a faculty member, I want multiple sets generated with the same pattern and difficulty but different questions so that I can give different batches equivalent papers.
- As a faculty member, I want the system to balance Bloom's Taxonomy levels so that my papers test all levels rather than only recall.
- As a faculty member, I want to see which questions came from previous years so that I can avoid repeating them.
- As a faculty member, I want to edit questions inline so that I can fine-tune wording before finalising.
- As a faculty member, I want to rewrite or regenerate a single question so that I can replace a weak question without rebuilding the whole paper.
- As a faculty member, I want to change the Bloom level or difficulty of a question so that the distribution stays as intended.
- As a faculty member, I want version history so that I can go back to an earlier version of a paper.
- As a faculty member, I want to add my own questions to the question bank so that good questions are reused across papers.
- As a faculty member, I want to review and approve AI-generated questions before they enter the question bank so that I control what is used.
- As a faculty member, I want a quality score with reasons so that I can judge whether a paper is ready.
- As a faculty member, I want a coverage meter so that I can confirm the paper covers the full syllabus.
- As a faculty member, I want a similarity checker so that my sets and papers do not overlap too much.
- As a faculty member, I want recommendations to improve the paper so that I know exactly what to fix.
- As a faculty member, I want to export the final paper as PDF or DOCX so that I can submit or print it.

## Success Metrics

- **Reduced paper preparation time:** Time from starting a new paper to an approved final export is significantly lower than manual preparation.
- **Better syllabus coverage:** A higher share of generated papers reach full syllabus coverage in the coverage meter.
- **Lower question repetition:** Fewer questions in new papers appear verbatim in previous years' papers.
- **Improved Bloom balance:** Generated papers consistently match the target Bloom distribution set in the blueprint.
- **Lower inter-set similarity:** Set A / Set B / Set C have low question similarity by default.
- **Faster paper review:** Faculty approve papers with fewer manual question replacements.
- **Question bank growth:** Question bank size increases with each subject processed, indicating reuse of previous work.

## Current Project Constraints

This version of the product is deliberately scoped. The following constraints define what is in scope for the current project:

- **Theory Questions Only:** the system generates descriptive theory questions only.
- **RTM Nagpur University Phase 1:** the exam patterns supported in the first phase are aligned to RTM Nagpur University.
- **Desktop First:** the interface is designed primarily for desktop and laptop use.
- **English First:** the interface and content generation are English-only in the first phase.
- **Gemini API Integration:** all AI capabilities are provided through the Gemini API.
- **No Custom-Trained LLM:** the system does not train or host its own language model; it relies on the Gemini API with prompt engineering and rule-based processing.
- **No Chatbot Interface:** there is no conversational AI interface anywhere in the product.

## Future Scope

- Multi-university support (multiple exam patterns and standards).
- Department collaboration (shared question banks and templates within a department).
- Approval workflow (examination cell sign-off on final papers).
- Multi-language support (question generation and export in regional languages).
- Advanced AI suggestions (deeper question-level suggestions beyond current rewriting).

## Non Goals

- MCQ (multiple choice question) generation.
- Chatbot or conversational AI interface.
- Student portal or student-facing features.
- Online examination system.
- Automatic paper evaluation or grading.
- Auto-submission of papers to any external system.
