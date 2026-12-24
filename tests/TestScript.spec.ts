
import {test, expect } from "@playwright/test";


test.describe('Login Tests', () => {
    test('valid login', async ({ page }) => {
        await page.goto('https://practice.expandtesting.com/login');

        await page.fill('#username', 'practice');
        await page.fill('#password', 'SuperSecretPassword!');
        await page.locator('#submit-login').click(); 

        await expect(page.locator('#flash')).toContainText('You logged into a secure area!');
    });

    test('invalid login', async ({ page }) => {
        await page.goto('https://practice.expandtesting.com/login');

        await page.locator('#username').fill('practice');
        await page.locator('#password').fill('SuperSecret!');
        await page.locator('#submit-login').click(); 
        
        await expect(page.locator('#flash')).toContainText('Your password is invalid!');
    });
});