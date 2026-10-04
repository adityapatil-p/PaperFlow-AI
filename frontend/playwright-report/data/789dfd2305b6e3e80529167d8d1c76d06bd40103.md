# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\verify-structure.spec.ts >> Verify generated paper structure
- Location: tests\verify-structure.spec.ts:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[role="combobox"]').nth(3)

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - complementary [ref=f1e5]:
    - generic [ref=f1e6]:
      - generic [ref=f1e8]:
        - img "PaperFlow" [ref=f1e10]
        - generic [ref=f1e11]:
          - generic [ref=f1e12]: PaperFlow
          - generic [ref=f1e13]: AI-Powered Assessment
      - navigation "Primary" [ref=f1e14]:
        - link "Workspace" [ref=f1e16] [cursor=pointer]:
          - /url: /workspace
        - link "Question Bank" [ref=f1e24] [cursor=pointer]:
          - /url: /workspace/question-bank
        - link "Previous Papers" [ref=f1e31] [cursor=pointer]:
          - /url: /workspace/previous-papers
        - link "Blueprint" [ref=f1e37] [cursor=pointer]:
          - /url: /workspace/blueprint
        - link "Generate Paper" [ref=f1e44] [cursor=pointer]:
          - /url: /workspace/generate-paper
        - link "Generated Papers" [ref=f1e51] [cursor=pointer]:
          - /url: /workspace/generated-papers
        - link "Bloom Mapping" [ref=f1e58] [cursor=pointer]:
          - /url: /workspace/bloom-mapping
        - link "OBE Reports" [ref=f1e69] [cursor=pointer]:
          - /url: /workspace/obe-reports
      - generic [ref=f1e80]:
        - paragraph [ref=f1e81]: PaperFlow
        - paragraph [ref=f1e82]: Academic Assessment
  - generic [ref=f1e83]:
    - banner [ref=f1e85]:
      - button "Workspace switcher" [ref=f1e86] [cursor=pointer]:
        - generic [ref=f1e93]: Select a workspace
      - navigation "Breadcrumb" [ref=f1e97]:
        - generic [ref=f1e103]: Workspaces
      - generic [ref=f1e104]:
        - button "Search… /" [ref=f1e105] [cursor=pointer]:
          - generic [ref=f1e109]: Search…
          - generic [ref=f1e110]: /
        - button "Notifications" [ref=f1e111] [cursor=pointer]
        - button "Open command palette" [ref=f1e112] [cursor=pointer]:
          - generic [ref=f1e113]: ⌘K
        - button "Profile menu" [ref=f1e114] [cursor=pointer]:
          - generic [ref=f1e115]: TU
    - main [ref=f1e118]:
      - generic [ref=f1e119]:
        - generic [ref=f1e120]:
          - text: "Active subject:"
          - strong [ref=f1e121]: Big Data Analytics
          - text: (BTECHCSE703T) · Semester 7
        - generic [ref=f1e124]:
          - paragraph [ref=f1e125]: Generate Paper
          - heading "Generate Question Paper" [level=1] [ref=f1e126]
          - paragraph [ref=f1e127]: Assembles questions from your bank using the locked blueprint, then formats a print-ready RTMNU-style question paper.
          - generic [ref=f1e128]:
            - generic [ref=f1e129]: 70 marks
            - generic [ref=f1e131]: Set A
        - generic [ref=f1e136]: "Using Question Bank · Target: 70 marks · Set A"
        - generic [ref=f1e139]:
          - generic [ref=f1e145]:
            - heading "Choose Paper Set" [level=2] [ref=f1e146]
            - paragraph [ref=f1e147]: Each set draws a different question mix from the question bank.
          - generic [ref=f1e148]:
            - button "A Set A Question mix 1" [pressed] [ref=f1e149]:
              - generic [ref=f1e150]:
                - generic [ref=f1e151]: A
                - text: Set A
              - paragraph [ref=f1e152]: Question mix 1
            - button "B Set B Question mix 2" [ref=f1e153]:
              - generic [ref=f1e154]:
                - generic [ref=f1e155]: B
                - text: Set B
              - paragraph [ref=f1e156]: Question mix 2
            - button "C Set C Question mix 3" [ref=f1e157]:
              - generic [ref=f1e158]:
                - generic [ref=f1e159]: C
                - text: Set C
              - paragraph [ref=f1e160]: Question mix 3
          - generic [ref=f1e161]:
            - paragraph [ref=f1e162]: Select a set and generate the paper.
            - button "Generate Set A" [ref=f1e163] [cursor=pointer]
        - generic [ref=f1e164]:
          - paragraph [ref=f1e165]: "PaperFlow automatically prepares the paper using:"
          - list [ref=f1e166]:
            - listitem [ref=f1e167]: Syllabus & approved Question Bank
            - listitem [ref=f1e168]: Bloom / CO metadata where available
          - paragraph [ref=f1e169]:
            - 'link "Advanced: Customize Blueprint" [ref=f1e170] [cursor=pointer]':
              - /url: /workspace/blueprint
            - text: (optional)
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('Verify generated paper structure', async ({ page }) => {
  4  |   await page.goto('http://localhost:5173/login');
  5  |   await page.fill('input[type="email"]', 'test@test.com');
  6  |   await page.fill('input[type="password"]', 'password123');
  7  |   await page.click('button[type="submit"]');
  8  |   await page.waitForURL('**/workspace');
  9  |   
  10 |   await page.goto('http://localhost:5173/workspace/generate-paper');
  11 |   await page.waitForLoadState('networkidle');
  12 |   
  13 |   // Select Year 4
  14 |   const triggers = await page.locator('[role="combobox"]').all();
  15 |   await triggers[0].click();
  16 |   await page.waitForTimeout(300);
  17 |   await page.locator('[role="option"]:has-text("4th Year")').click();
  18 |   await page.waitForTimeout(500);
  19 |   
  20 |   // Select Semester 7
  21 |   await triggers[1].click();
  22 |   await page.waitForTimeout(300);
  23 |   await page.locator('[role="option"]:has-text("Semester 7")').click();
  24 |   await page.waitForTimeout(500);
  25 |   
  26 |   // Select Big Data Analytics
  27 |   await triggers[2].click();
  28 |   await page.waitForTimeout(300);
  29 |   await page.locator('[role="option"]:has-text("Big Data Analytics")').click();
  30 |   await page.waitForTimeout(500);
  31 |   
  32 |   // Select 70 marks
> 33 |   await triggers[3].click();
     |                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  34 |   await page.waitForTimeout(300);
  35 |   await page.locator('[role="option"]:has-text("70 Marks")').click();
  36 |   await page.waitForTimeout(500);
  37 |   
  38 |   // Generate Set A
  39 |   await page.click('button:has-text("Generate Set A")');
  40 |   await page.waitForSelector('text=Generating', { state: 'visible', timeout: 5000 });
  41 |   await page.waitForSelector('text=Generating', { state: 'hidden', timeout: 15000 });
  42 |   
  43 |   // Verify Paper Editor visible
  44 |   await expect(page.locator('text=Paper Editor')).toBeVisible({ timeout: 5000 });
  45 |   
  46 |   // Check for OR rows between alternatives
  47 |   const orRows = await page.locator('tbody tr:has-text("OR")').all();
  48 |   console.log('OR rows count:', orRows.length);
  49 |   expect(orRows.length).toBe(5); // one per unit
  50 |   
  51 |   // Count question groups (should be 5 units)
  52 |   const unitHeaders = await page.locator('text=/UNIT [1-5]/').allTextContents();
  53 |   console.log('Units:', unitHeaders);
  54 |   expect(unitHeaders.length).toBe(5);
  55 |   
  56 |   // Verify each unit has two alternatives (two question labels) e.g., Q.1 and Q.2 etc.
  57 |   const questionLabels = await page.locator('tbody td:first-child').allTextContents();
  58 |   console.log('Question labels:', questionLabels);
  59 |   
  60 |   // Total marks
  61 |   const marksText = await page.locator('text=/Total: \\d+ \\/ 70 marks/').textContent();
  62 |   console.log('Marks:', marksText);
  63 |   
  64 |   await page.waitForTimeout(3000);
  65 | });
```