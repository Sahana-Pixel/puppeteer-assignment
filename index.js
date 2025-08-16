const puppeteer = require('puppeteer');

/**
 * Main function to capture a full-page screenshot using Puppeteer
 */
(async () => {
    // Configure browser launch options
    const browser = await puppeteer.launch({
        headless: "new",
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-web-security'
        ]
    });

    try {
        const page = await browser.newPage();
        
        // Set realistic browser identification
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

        // add URL here
        const targetUrl = 'https://internshala.com/';
        console.log(`Attempting to capture: ${targetUrl}`);

        // Navigation with retry logic
        console.log('Loading page...');
        await navigateWithRetry(page, targetUrl);

        // Ensure page content is loaded
        console.log('Waiting for page content...');
        await page.waitForSelector('body', { timeout: 10000 });
        
        // Handle dynamic content by auto-scrolling
        console.log('Scrolling to capture full page...');
        await autoScroll(page);

        // Simple progress indicator (no external packages)
        console.log('Capturing screenshot...');
        
        // Capture full-page screenshot
        await page.screenshot({
            path: 'screenshot.png',
            fullPage: true
        });
        
        console.log('✅ Screenshot successfully saved as screenshot.png');
    } catch (error) {
        console.error('\n❌ Operation failed:', error.message);
        process.exitCode = 1;
    } finally {
        await browser.close();
    }
})();

/**
 * Attempts page navigation with multiple strategies
 */
async function navigateWithRetry(page, url) {
    try {
        // First attempt with faster loading strategy
        await page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: 15000
        });
    } catch (firstError) {
        console.log('Initial load failed, retrying with more conservative approach...');
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
    }
}

/**
 * Scrolls through the entire page to trigger lazy-loaded elements
 */
async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 100;
            const scrollInterval = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                
                if (totalHeight >= scrollHeight) {
                    clearInterval(scrollInterval);
                    resolve();
                }
            }, 100);
        });
    });
}