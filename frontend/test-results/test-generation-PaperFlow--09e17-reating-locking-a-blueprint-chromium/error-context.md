# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test-generation.spec.ts >> PaperFlow - Direct Paper Generation Without Blueprint >> should allow paper generation without manually creating/locking a blueprint
- Location: test-generation.spec.ts:6:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.textContent: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button[role="combobox"]:has-text("Select subject"), button[role="combobox"]:has-text("Cryptography"), button[role="combobox"]:has-text("Network Security")').first()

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
          - strong [ref=f1e121]: Cryptography and Network Security Lab
          - text: (BTECHCSE701P) · Semester 7
        - generic [ref=f1e124]:
          - paragraph [ref=f1e125]: Generate Paper
          - heading "Generate Question Paper" [level=1] [ref=f1e126]
          - paragraph [ref=f1e127]: Assembles questions from your bank using the locked blueprint, then formats a print-ready RTMNU-style question paper.
          - generic [ref=f1e128]:
            - generic [ref=f1e129]: 70 marks
            - generic [ref=f1e131]: Set A
        - generic [ref=f1e136]: "Pattern: Standard 70-Mark Structure · 5 groups · 70 marks · Set A"
        - generic [ref=f1e139]:
          - generic [ref=f1e145]:
            - heading "Choose Paper Set" [level=2] [ref=f1e146]
            - paragraph [ref=f1e147]: Each set draws a different question mix from the question bank using the locked blueprint.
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
            - listitem [ref=f1e168]: Academic blueprint rules
            - listitem [ref=f1e169]: Bloom / CO metadata where available
          - paragraph [ref=f1e170]:
            - 'link "Advanced: Customize Blueprint" [ref=f1e171] [cursor=pointer]':
              - /url: /workspace/blueprint
            - text: (optional)
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe.configure({ retries: 0, workers: 1 });
  4   | 
  5   | test.describe('PaperFlow - Direct Paper Generation Without Blueprint', () => {
  6   |   test('should allow paper generation without manually creating/locking a blueprint', async ({ page }) => {
  7   |     const testEmail = `test${Date.now()}@example.com`;
  8   |     
  9   |     // First, register a test user
  10  |     await page.goto('/register');
  11  |     await page.waitForLoadState('networkidle');
  12  |     await page.waitForTimeout(2000);
  13  | 
  14  |     await page.fill('#register-name', 'Test User');
  15  |     await page.fill('#register-email', testEmail);
  16  |     await page.fill('#register-password', 'TestPass123!');
  17  |     await page.click('button[type="submit"]');
  18  |     await page.waitForLoadState('networkidle');
  19  |     await page.waitForTimeout(5000);
  20  | 
  21  |     // Now navigate to workspace/generate-paper
  22  |     await page.goto('/workspace/generate-paper');
  23  |     await page.waitForLoadState('networkidle');
  24  |     await page.waitForTimeout(3000);
  25  | 
  26  |     // Take screenshot of initial state
  27  |     await page.screenshot({ path: 'test-initial-state.png', fullPage: true });
  28  | 
  29  |     // Print page content for debugging
  30  |     console.log('Page URL:', page.url());
  31  |     const bodyText = await page.locator('body').textContent();
  32  |     console.log('Body text:', bodyText?.slice(0, 3000));
  33  |     
  34  |     // Step 1: Select Academic Year (4th Year for Semester 7)
  35  |     const yearButton = page.locator('button[role="combobox"]:has-text("Select year")').first();
  36  |     if (await yearButton.count() > 0) {
  37  |       console.log('Opening year dropdown with keyboard...');
  38  |       await yearButton.focus();
  39  |       await page.waitForTimeout(500);
  40  |       
  41  |       await page.keyboard.press('ArrowDown');
  42  |       await page.waitForTimeout(100);
  43  |       await page.keyboard.press('ArrowDown');
  44  |       await page.waitForTimeout(100);
  45  |       await page.keyboard.press('ArrowDown');
  46  |       await page.waitForTimeout(100);
  47  |       await page.keyboard.press('ArrowDown');
  48  |       await page.waitForTimeout(100);
  49  |       await page.keyboard.press('Enter');
  50  |       await page.waitForTimeout(2000);
  51  |     }
  52  | 
  53  |     const yearButtonAfter = page.locator('button[role="combobox"]:has-text("4th Year")').first();
  54  |     await expect(yearButtonAfter).toBeVisible({ timeout: 10000 });
  55  |     console.log('Year selected successfully');
  56  | 
  57  |     // Step 2: Select Semester (Semester 7)
  58  |     const semButton = page.locator('button[role="combobox"]:has-text("Select semester")').first();
  59  |     if (await semButton.count() > 0) {
  60  |       await expect(semButton).toBeEnabled({ timeout: 10000 });
  61  |       await semButton.focus();
  62  |       await page.waitForTimeout(500);
  63  |       
  64  |       for (let i = 0; i < 7; i++) {
  65  |         await page.keyboard.press('ArrowDown');
  66  |         await page.waitForTimeout(100);
  67  |       }
  68  |       await page.keyboard.press('Enter');
  69  |       await page.waitForTimeout(2000);
  70  |     }
  71  | 
  72  |     const semButtonAfter = page.locator('button[role="combobox"]:has-text("Semester 7")').first();
  73  |     await expect(semButtonAfter).toBeVisible({ timeout: 10000 });
  74  |     console.log('Semester selected successfully');
  75  | 
  76  |     // Step 3: Select Subject (Cryptography and Network Security)
  77  |     const subjectButton = page.locator('button[role="combobox"]:has-text("Select subject")').first();
  78  |     if (await subjectButton.count() > 0) {
  79  |       await expect(subjectButton).toBeEnabled({ timeout: 10000 });
  80  |       console.log('Opening subject dropdown with click...');
  81  |       await subjectButton.click();
  82  |       await page.waitForTimeout(2000);
  83  |       
  84  |       // Wait for dropdown to fully open - wait for motion.ul
  85  |       await page.waitForSelector('ul[role="listbox"]', { timeout: 10000 });
  86  |       
  87  |       // Now use keyboard to select Cryptography (2nd option)
  88  |       await page.keyboard.press('ArrowDown'); // Software Engineering
  89  |       await page.waitForTimeout(100);
  90  |       await page.keyboard.press('ArrowDown'); // Cryptography and Network Security
  91  |       await page.waitForTimeout(100);
  92  |       await page.keyboard.press('Enter');
  93  |       await page.waitForTimeout(3000);
  94  |     }
  95  | 
  96  |     // Debug: print subject button text - use specific locator for subject button
> 97  |     const subjectButtonText = await page.locator('button[role="combobox"]:has-text("Select subject"), button[role="combobox"]:has-text("Cryptography"), button[role="combobox"]:has-text("Network Security")').first().textContent();
      |                                                                                                                                                                                                                        ^ Error: locator.textContent: Test timeout of 30000ms exceeded.
  98  |     console.log('Subject button text after selection:', subjectButtonText);
  99  |     
  100 |     // Verify subject was selected
  101 |     const subjectButtonAfter = page.locator('button[role="combobox"]:has-text("Cryptography"), button[role="combobox"]:has-text("Network Security")').first();
  102 |     await expect(subjectButtonAfter).toBeVisible({ timeout: 15000 });
  103 |     console.log('Subject selected successfully');
  104 | 
  105 |     // Step 4: Select Paper Marks (70)
  106 |     const marksButton = page.locator('button[role="combobox"]:has-text("70 Marks"), button[role="combobox"]:has-text("Select marks")').first();
  107 |     if (await marksButton.count() > 0) {
  108 |       await marksButton.focus();
  109 |       await page.waitForTimeout(500);
  110 |       
  111 |       for (let i = 0; i < 7; i++) {
  112 |         await page.keyboard.press('ArrowDown');
  113 |         await page.waitForTimeout(100);
  114 |       }
  115 |       await page.keyboard.press('Enter');
  116 |       await page.waitForTimeout(2000);
  117 |     }
  118 | 
  119 |     await page.screenshot({ path: 'test-after-selections.png', fullPage: true });
  120 | 
  121 |     // Step 5: Click Generate Paper
  122 |     const generateButton = page.locator('button:has-text("Generate Paper")').first();
  123 |     if (await generateButton.count() === 0) {
  124 |       const genButton = page.locator('button:has-text("Generate")').first();
  125 |       if (await genButton.count() > 0) {
  126 |         await expect(genButton).toBeVisible({ timeout: 15000 });
  127 |         await page.screenshot({ path: 'test-before-generation.png', fullPage: true });
  128 |         await genButton.click();
  129 |       } else {
  130 |         const buttons = await page.locator('button').allTextContents();
  131 |         console.log('Available buttons:', buttons);
  132 |         throw new Error('No Generate button found');
  133 |       }
  134 |     } else {
  135 |       await expect(generateButton).toBeVisible({ timeout: 15000 });
  136 |       await page.screenshot({ path: 'test-before-generation.png', fullPage: true });
  137 |       await generateButton.click();
  138 |     }
  139 |     
  140 |     // Wait for generation to complete
  141 |     await page.waitForTimeout(15000)
  142 | 
  143 |     // Check for generated paper
  144 |     await page.screenshot({ path: 'test-generated-paper.png', fullPage: true })
  145 |     
  146 |     const paperContent = page.locator('text=Q.1').or(page.locator('text=Question')).or(page.locator('[class*="PaperEditor"]')).first()
  147 |     await expect(paperContent).toBeVisible({ timeout: 30000 })
  148 | 
  149 |     // Verify questions are present
  150 |     const questions = page.locator('text=Q.1, text=Q.2, text=Q.3, text=Q.4, text=Q.5, text=Q.6, text=Q.7, text=Q.8, text=Q.9, text=Q.10')
  151 |     const questionCount = await questions.count()
  152 |     console.log(`Number of questions found: ${questionCount}`)
  153 | 
  154 |     // Verify marks match
  155 |     const marksDisplay = page.locator('text=/70\\s*\\/\\s*70/').or(page.locator('text=Marks Match')).first()
  156 |     if (await marksDisplay.count() > 0) {
  157 |       const marksText = await marksDisplay.textContent()
  158 |       console.log(`Marks display: ${marksText}`)
  159 |     }
  160 | 
  161 |     // Verify no "Blueprint not locked" error
  162 |     const blueprintError = await page.locator('text=Blueprint not locked').count()
  163 |     expect(blueprintError).toBe(0)
  164 | 
  165 |     // Verify no "No valid blueprint" error
  166 |     const noBlueprintError = await page.locator('text=No valid blueprint').count()
  167 |     expect(noBlueprintError).toBe(0)
  168 | 
  169 |     console.log('TEST PASSED: Paper generated successfully without manual blueprint!')
  170 |   })
  171 | 
  172 |   test('should show Customize Blueprint as optional link', async ({ page }) => {
  173 |     const testEmail = `test${Date.now()}@example.com`
  174 |     
  175 |     // Register
  176 |     await page.goto('/register')
  177 |     await page.waitForLoadState('networkidle')
  178 |     await page.fill('#register-name', 'Test User')
  179 |     await page.fill('#register-email', testEmail)
  180 |     await page.fill('#register-password', 'TestPass123!')
  181 |     await page.click('button[type="submit"]')
  182 |     await page.waitForLoadState('networkidle')
  183 |     await page.waitForTimeout(5000)
  184 | 
  185 |     // Navigate to generate paper
  186 |     await page.goto('/workspace/generate-paper')
  187 |     await page.waitForLoadState('networkidle')
  188 |     await page.waitForTimeout(3000)
  189 | 
  190 |     // Debug: print page content
  191 |     const bodyText = await page.locator('body').textContent()
  192 |     console.log('Body text:', bodyText?.slice(0, 3000))
  193 |     
  194 |     // Look for the customize blueprint link
  195 |     const customizeLink = page.locator('a[href*="blueprint"]').or(page.locator('text=Customize Blueprint')).or(page.locator('text=Advanced')).first()
  196 |     await expect(customizeLink).toBeVisible({ timeout: 15000 })
  197 |     
```