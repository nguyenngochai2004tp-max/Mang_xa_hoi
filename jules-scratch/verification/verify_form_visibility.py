from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # --- 1. Go to the main page without logging in ---
    page.goto("http://localhost:3000/")
    # Take a screenshot to verify the form is not visible
    page.screenshot(path="jules-scratch/verification/logged_out.png")

    # --- 2. Login ---
    page.goto("http://localhost:3000/login")
    page.fill("input[name='username']", "user1")
    page.fill("input[name='password']", "password1")
    page.click("button[type='submit']")

    # --- 3. Go to the main page after logging in ---
    page.wait_for_url("http://localhost:3000/")
    # Take a screenshot to verify the form is visible
    page.screenshot(path="jules-scratch/verification/logged_in.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
