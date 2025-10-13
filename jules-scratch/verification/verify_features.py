from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # --- 1. Register a new user ---
    page.goto("http://localhost:3000/register")
    page.fill("input[name='username']", "testuser")
    page.fill("input[name='password']", "password")
    page.fill("input[name='displayName']", "Test User")
    page.click("button[type='submit']")

    # --- 2. Login ---
    page.wait_for_url("http://localhost:3000/login")
    page.fill("input[name='username']", "testuser")
    page.fill("input[name='password']", "password")
    page.click("button[type='submit']")

    # --- 3. Create a post ---
    page.wait_for_url("http://localhost:3000/")
    page.wait_for_selector("#user-panel .user-profile")
    page.fill("textarea#post-content", "This is a test post from Playwright!")
    page.click("form#create-post-form button[type='submit']")
    page.wait_for_selector("text=This is a test post from Playwright!")

    # --- 4. Comment on the post ---
    page.fill(".comment-form .comment-input", "This is a test comment.")
    page.click(".comment-form button[type='submit']")
    page.wait_for_selector("text=This is a test comment.")

    # --- 5. Search for the post ---
    page.fill("input[name='q']", "Playwright")
    page.click("form.search-form button[type='submit']")
    page.wait_for_url("http://localhost:3000/search?q=Playwright")

    # --- 6. Take a screenshot of the search results ---
    page.screenshot(path="jules-scratch/verification/verification.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
