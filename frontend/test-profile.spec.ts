import { test, expect } from '@playwright/test'

test.describe('Profile Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5174/login')
    
    // Wait for login page to load
    await expect(page.locator('button[type="submit"]:has-text("Sign in")')).toBeVisible()
    
    // Fill login form
    await page.fill('input[type="email"]', 'test@example.com')
    await page.fill('input[type="password"]', 'password123')
    
    // Click login
    await page.click('button[type="submit"]:has-text("Sign in")')
    
    // Wait for redirect to workspace
    await expect(page).toHaveURL(/\/workspace/)
  })

  test('Profile menu navigates to /workspace/profile', async ({ page }) => {
    // Click profile menu button (avatar)
    await page.click('button[aria-label="Profile menu"]')
    
    // Click Profile in dropdown - use the dropdown menu item
    await page.click('[role="menuitem"]:has-text("Profile")')
    
    // Verify URL
    await expect(page).toHaveURL(/\/workspace\/profile$/)
    
    // Verify ProfilePage renders
    await expect(page.locator('h1:has-text("Profile")')).toBeVisible()
  })

  test('Sidebar Profile link navigates to /workspace/profile', async ({ page }) => {
    // Click Profile in sidebar - use the Link component
    await page.click('nav a:has-text("Profile")')
    
    // Verify URL
    await expect(page).toHaveURL(/\/workspace\/profile$/)
  })

  test('Command Palette Profile navigates to /workspace/profile', async ({ page }) => {
    // Open command palette
    await page.keyboard.press('Control+KeyK')
    
    // Wait for command palette to open and find input
    const input = page.locator('input[placeholder*="command" i], input[placeholder*="Command" i], input[placeholder*="Search" i]').first()
    await expect(input).toBeVisible()
    
    // Type profile
    await input.fill('profile')
    
    // Click Go to Profile - use keyboard Enter or click the item
    await page.keyboard.press('Enter')
    
    // Verify URL
    await expect(page).toHaveURL(/\/workspace\/profile$/)
  })

  test('Refresh Profile page stays on /workspace/profile', async ({ page }) => {
    await page.goto('http://localhost:5174/workspace/profile')
    await expect(page).toHaveURL(/\/workspace\/profile$/)
    await page.reload()
    await expect(page).toHaveURL(/\/workspace\/profile$/)
  })

  test('Dashboard -> Profile navigation works', async ({ page }) => {
    // Start at workspace (dashboard)
    await page.goto('http://localhost:5174/workspace')
    await expect(page).toHaveURL(/\/workspace$/)
    
    // Click Profile in sidebar
    await page.click('nav a:has-text("Profile")')
    
    // Verify URL
    await expect(page).toHaveURL(/\/workspace\/profile$/)
  })

  test('Question Bank -> Profile navigation works', async ({ page }) => {
    // Start at question bank
    await page.goto('http://localhost:5174/workspace/question-bank')
    await expect(page).toHaveURL(/\/workspace\/question-bank$/)
    
    // Click Profile in sidebar
    await page.click('nav a:has-text("Profile")')
    
    // Verify URL
    await expect(page).toHaveURL(/\/workspace\/profile$/)
  })
})