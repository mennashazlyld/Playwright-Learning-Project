import {test, expect } from "@playwright/test";
import path from 'path';

test.beforeEach(async ({ page }) => {
    const response = await page.goto('https://www.tutorialspoint.com/selenium/practice/text-box.php');
    // Fail right away if the site refuses the request (e.g. 403 Forbidden), instead of timing out on a locator
    expect(response?.status(), 'Practice page should load successfully').toBe(200);
});

test.describe('Tasks', () => {
    test('Task103 - Confirmation message when Impressive is selected', async ({ page }) => {
        // await page.locator("//a[normalize-space()='Radio Button']").click();
        await page.getByText('Radio Button').click();

        // await page.locator("body > main:nth-child(4) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > form:nth-child(1) > div:nth-child(5) > label:nth-child(2)").click();
        await page.locator("input[value='igotthree']").check();

        await expect(page.locator("#check1")).toContainText('You have checked Impressive');
    });
    
    test('Task104 - Add new record to web table then clear all records', async ({ page }) => {
        await page.locator(':text-is("Web Tables")').click();
        await page.locator('button:has-text("Add")').click();
        await expect(page.locator('#staticBackdropLive')).toBeFocused();

        await page.getByPlaceholder('First Name').fill('Sara');
        await page.getByPlaceholder('Last Name').fill('Ali');
        await page.getByPlaceholder('Email').fill('test@gmail.com');
        await page.getByPlaceholder('Age').fill('3000');
        await page.getByPlaceholder('Salary').fill('10000000000000000000');
        await page.getByPlaceholder('Department').fill('IT');

        await page.screenshot({ path: 'screenshots/Task104.png', fullPage: true });

        await page.locator("//input[@value='Login']").click();
        await expect(page.locator('#staticBackdropLive')).toBeHidden();

        // delete all records from the table
        const rows = page.locator('table tbody tr').filter({ has: page.locator('td') });
        await expect(rows.first()).toBeVisible();

        const rowCount = await rows.count();
        for (let remaining = rowCount; remaining > 0; remaining--) {
            await rows.first().locator('[data-icon="trash"]').click();
            await expect(rows).toHaveCount(remaining - 1);
        }
        // await page.screenshot({ path: 'screenshotAfterDeletion.png' });
        await expect(rows).toHaveCount(0);
    });

    test('Task105 - Dynamic click message', async ({ page }) => {
        await page.getByRole('link', { name: 'Buttons' }).click();
        await page.locator(':text-is("Click Me")').click();
        await expect(page.locator('#welcomeDiv')).toContainText('You have done a dynamic click');
    });

    test('Task106 - Link response handling', async ({ page }) => {
        await page.locator("a[href='links.php']").click();  
        await page.getByRole('link').last().click();
        await expect(page.locator('.nfound')).toContainText('Link has responded with staus 404 and status text Not Found');


        const newTabPromise = page.context().waitForEvent('page'); //wait for page existence not loading
        await page.getByRole('link', { name: 'Home', exact: true }).click();
        const newTab = await newTabPromise;

        // await expect(newTab.locator('body')).toContainText(/login/i);
        await newTab.waitForLoadState('domcontentloaded');
        // await expect(newTab).toHaveURL('https://www.tutorialspoint.com/index.htm', { timeout: 15000 });
        await expect(newTab.locator('body')).toContainText(/login/i, { timeout: 15000 });

    });

    test('Task107 - File upload functionality', async ({ page }) => {
        await page.locator(':text-is("Upload and Download")').click();

        const fileInput = page.locator('#uploadFile');
        await fileInput.setInputFiles(path.join(__dirname, '..', 'test1.png'));
        await expect(fileInput).toHaveValue(/test1\.png$/);

        await page.screenshot({ path: 'screenshots/Task107.png', fullPage: true });
    });

    test('Task108 - Dynamic visibility of element', async ({ page }) => {
        await page.locator(':text-is("Dynamic Properties")').click();
        // await page.locator('button:has-text("Color Change")').click();
        await page.locator('#colorChange').click();

        const visibleAfterButton = page.locator('#visibleAfter');

        await expect(visibleAfterButton).toBeVisible({ timeout: 10000 });
        await expect(visibleAfterButton).toHaveText('Visible After 5 Seconds');
    });

    test('Task109 - Practice form filling', async ({ page }, testInfo) => {
        await page.getByRole('button', { name: 'Forms' }).click();
        await page.getByRole('link', { name: 'Practice Form' }).click();

        const form = page.locator('#practiceForm');

        await page.locator('#name').fill('Menna Shazly');
        await page.locator('#email').fill('menna@test.com');
        await form.locator('label:text-is("Female")').locator('xpath=preceding-sibling::input').check();
        await page.locator('#mobile').fill('01267543322');
        await page.locator('#subjects').fill('Maths, Arabic, and Science');
        await page.getByPlaceholder('Currend Address').fill('Suez, Egypt'); 
        await page.locator('#state').selectOption('NCR');
        await page.locator('#city').selectOption('Agra');

        // Step 4: Date of Birth = 2 months ago, in the YYYY-MM-DD format date fields use
        const twoMonthsAgo = new Date();
        twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
        const yyyy = twoMonthsAgo.getFullYear();
        const mm = String(twoMonthsAgo.getMonth() + 1).padStart(2, '0');
        const dd = String(twoMonthsAgo.getDate()).padStart(2, '0');
        const dob = `${yyyy}-${mm}-${dd}`;

        const dobInput = page.locator('#dob');
        await dobInput.click();
        await dobInput.fill(dob);
        await expect(dobInput).toHaveValue(dob);

        // Step 5: tick every hobby
        const hobbies = form.locator('input[type="checkbox"]');
        await expect(hobbies).toHaveCount(3);
        for (const hobby of await hobbies.all()) {
            await hobby.check();
            await expect(hobby).toBeChecked();
        }

        // Step 6: upload a picture
        const picture = page.locator('input#picture[type="file"]');
        await picture.setInputFiles(path.join(__dirname, '..', 'test1.png'));
        await expect(picture).toHaveValue(/test1\.png$/);

        await page.screenshot({ path: `screenshots/Task109.png`, fullPage: true });
    });

    test('Task110 - Browser window handling', async ({ page }) => {
        await page.getByRole('button', { name: 'Alerts, Frames & Windows' }).click();
        await page.getByRole('link', { name: 'Browser Windows' }).click();

        const newTabPromise = page.context().waitForEvent('page');
        await page.getByRole('button', { name: 'New Tab' }).click();

        // Step 4: switch to the opened tab
        const newTab = await newTabPromise;
        await newTab.bringToFront();
        await expect(newTab).toHaveURL(/new-tab-sample\.php/);
        await expect(newTab.getByRole('heading', { name: 'New Tab', exact: true })).toBeVisible();
    });

    test('Task114 - Auto complete functionality', async ({ page }) => {
        await page.getByRole('button', { name: 'Widgets' }).click();
        await page.getByRole('link', { name: 'Auto Complete' }).click();

        const tagsInput = page.getByLabel('Tags:');
        await tagsInput.fill('a');

        await page.locator('.ui-menu-item').getByText('Haskell').click();

        await expect(tagsInput).toHaveValue('Haskell');
    });

});
