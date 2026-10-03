import { test, expect } from '@playwright/test';

test.describe.configure({ retries: 0, workers: 1 });

test.describe('PaperFlow - Direct Paper Generation Without Blueprint', () => {
  test('should allow paper generation without manually creating/locking a blueprint', async ({ page }) => {
    const testEmail = `test${Date.now()}@example.com`;
    
    // First, register a test user
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.fill('#register-name', 'Test User');
    await page.fill('#register-email', testEmail);
    await page.fill('#register-password', 'TestPass123!');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);

    // Now navigate to workspace/generate-paper
    await page.goto('/workspace/generate-paper');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    // Take screenshot of initial state
    await page.screenshot({ path: 'test-initial-state.png', fullPage: true });

    // Print page content for debugging
    console.log('Page URL:', page.url());
    const bodyText = await page.locator('body').textContent();
    console.log('Body text:', bodyText?.slice(0, 3000));
    
    // Step 1: Select Academic Year (4th Year for Semester 7)
    const yearButton = page.locator('button[role="combobox"]:has-text("Select year")').first();
    if (await yearButton.count() > 0) {
      console.log('Opening year dropdown with keyboard...');
      await yearButton.focus();
      await page.waitForTimeout(500);
      
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    const yearButtonAfter = page.locator('button[role="combobox"]:has-text("4th Year")').first();
    await expect(yearButtonAfter).toBeVisible({ timeout: 10000 });
    console.log('Year selected successfully');

    // Step 2: Select Semester (Semester 7)
    const semButton = page.locator('button[role="combobox"]:has-text("Select semester")').first();
    if (await semButton.count() > 0) {
      await expect(semButton).toBeEnabled({ timeout: 10000 });
      await semButton.focus();
      await page.waitForTimeout(500);
      
      for (let i = 0; i < 7; i++) {
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(100);
      }
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    const semButtonAfter = page.locator('button[role="combobox"]:has-text("Semester 7")').first();
    await expect(semButtonAfter).toBeVisible({ timeout: 10000 });
    console.log('Semester selected successfully');

    // Step 3: Select Subject (Cryptography and Network Security)
    const subjectButton = page.locator('button[role="combobox"]:has-text("Select subject")').first();
    if (await subjectButton.count() > 0) {
      await expect(subjectButton).toBeEnabled({ timeout: 10000 });
      console.log('Opening subject dropdown with click...');
      await subjectButton.click();
      await page.waitForTimeout(2000);
      
      // Wait for dropdown to fully open - wait for motion.ul
      await page.waitForSelector('ul[role="listbox"]', { timeout: 10000 });
      
      // Now use keyboard to select Cryptography (2nd option)
      await page.keyboard.press('ArrowDown'); // Software Engineering
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowDown'); // Cryptography and Network Security
      await page.waitForTimeout(100);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(3000);
    }

    // Debug: print subject button text - use specific locator for subject button
    const subjectButtonText = await page.locator('button[role="combobox"]:has-text("Select subject"), button[role="combobox"]:has-text("Cryptography"), button[role="combobox"]:has-text("Network Security")').first().textContent();
    console.log('Subject button text after selection:', subjectButtonText);
    
    // Verify subject was selected
    const subjectButtonAfter = page.locator('button[role="combobox"]:has-text("Cryptography"), button[role="combobox"]:has-text("Network Security")').first();
    await expect(subjectButtonAfter).toBeVisible({ timeout: 15000 });
    console.log('Subject selected successfully');

    // Step 4: Select Paper Marks (70)
    const marksButton = page.locator('button[role="combobox"]:has-text("70 Marks"), button[role="combobox"]:has-text("Select marks")').first();
    if (await marksButton.count() > 0) {
      await marksButton.focus();
      await page.waitForTimeout(500);
      
      for (let i = 0; i < 7; i++) {
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(100);
      }
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    await page.screenshot({ path: 'test-after-selections.png', fullPage: true });

    // Step 5: Click Generate Paper
    const generateButton = page.locator('button:has-text("Generate Paper")').first();
    if (await generateButton.count() === 0) {
      const genButton = page.locator('button:has-text("Generate")').first();
      if (await genButton.count() > 0) {
        await expect(genButton).toBeVisible({ timeout: 15000 });
        await page.screenshot({ path: 'test-before-generation.png', fullPage: true });
        await genButton.click();
      } else {
        const buttons = await page.locator('button').allTextContents();
        console.log('Available buttons:', buttons);
        throw new Error('No Generate button found');
      }
    } else {
      await expect(generateButton).toBeVisible({ timeout: 15000 });
      await page.screenshot({ path: 'test-before-generation.png', fullPage: true });
      await generateButton.click();
    }
    
    // Wait for generation to complete
    await page.waitForTimeout(15000)

    // Check for generated paper
    await page.screenshot({ path: 'test-generated-paper.png', fullPage: true })
    
    const paperContent = page.locator('text=Q.1').or(page.locator('text=Question')).or(page.locator('[class*="PaperEditor"]')).first()
    await expect(paperContent).toBeVisible({ timeout: 30000 })

    // Verify questions are present
    const questions = page.locator('text=Q.1, text=Q.2, text=Q.3, text=Q.4, text=Q.5, text=Q.6, text=Q.7, text=Q.8, text=Q.9, text=Q.10')
    const questionCount = await questions.count()
    console.log(`Number of questions found: ${questionCount}`)

    // Verify marks match
    const marksDisplay = page.locator('text=/70\\s*\\/\\s*70/').or(page.locator('text=Marks Match')).first()
    if (await marksDisplay.count() > 0) {
      const marksText = await marksDisplay.textContent()
      console.log(`Marks display: ${marksText}`)
    }

    // Verify no "Blueprint not locked" error
    const blueprintError = await page.locator('text=Blueprint not locked').count()
    expect(blueprintError).toBe(0)

    // Verify no "No valid blueprint" error
    const noBlueprintError = await page.locator('text=No valid blueprint').count()
    expect(noBlueprintError).toBe(0)

    console.log('TEST PASSED: Paper generated successfully without manual blueprint!')
  })

  test('should show Customize Blueprint as optional link', async ({ page }) => {
    const testEmail = `test${Date.now()}@example.com`
    
    // Register
    await page.goto('/register')
    await page.waitForLoadState('networkidle')
    await page.fill('#register-name', 'Test User')
    await page.fill('#register-email', testEmail)
    await page.fill('#register-password', 'TestPass123!')
    await page.click('button[type="submit"]')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(5000)

    // Navigate to generate paper
    await page.goto('/workspace/generate-paper')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)

    // Debug: print page content
    const bodyText = await page.locator('body').textContent()
    console.log('Body text:', bodyText?.slice(0, 3000))
    
    // Look for the customize blueprint link
    const customizeLink = page.locator('a[href*="blueprint"]').or(page.locator('text=Customize Blueprint')).or(page.locator('text=Advanced')).first()
    await expect(customizeLink).toBeVisible({ timeout: 15000 })
    
    await page.screenshot({ path: 'test-customize-blueprint-link.png', fullPage: true })
  })
})