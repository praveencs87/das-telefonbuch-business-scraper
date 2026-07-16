import { Actor } from 'apify';
import { ScraperInput, OutputData, SELECTORS } from '../config.js';

export async function handleDetailPage(
    context: any,
    input: ScraperInput,
    state: { extractedCount: number }
): Promise<void> {
    const { page, request, log } = context;

    log.info(`Extracting lead data from: ${request.url}`);

    if (input.maxItems && state.extractedCount >= input.maxItems) {
        log.info('Max items reached. Skipping extraction.');
        return;
    }

    try {
        await page.waitForSelector(SELECTORS.DETAIL_NAME, { timeout: 15000 });
    } catch (e) {
        log.warning(`Timeout waiting for name on ${request.url}`);
    }

    const name = await page.locator(SELECTORS.DETAIL_NAME).first().textContent().catch(() => '') || '';
    const industry = await page.locator(SELECTORS.DETAIL_INDUSTRY).first().textContent().catch(() => '') || '';
    
    // Address often has lots of whitespace
    const rawAddress = await page.locator(SELECTORS.DETAIL_ADDRESS).first().textContent().catch(() => '') || '';
    const address = rawAddress.replace(/\s+/g, ' ').trim();

    // Sometimes phone numbers are obscured or require interaction, but Das Telefonbuch usually displays them in the DOM
    const phone = await page.locator(SELECTORS.DETAIL_PHONE).first().textContent().catch(() => '') || '';
    
    // Emails might be in href="mailto:..."
    let email = await page.locator(SELECTORS.DETAIL_EMAIL).first().getAttribute('href').catch(() => '') || '';
    if (email.startsWith('mailto:')) {
        email = email.replace('mailto:', '').split('?')[0]; // clean tracking params
    } else if (!email) {
        email = await page.locator(SELECTORS.DETAIL_EMAIL).first().textContent().catch(() => '') || '';
    }

    let website = await page.locator(SELECTORS.DETAIL_WEBSITE).first().getAttribute('href').catch(() => '') || '';
    if (website && !website.startsWith('http')) {
        website = `https://${website}`; // Fallback if missing protocol
    }

    const data: OutputData = {
        url: request.url,
        name: name.replace(/\s+/g, ' ').trim(),
        industry: industry.replace(/\s+/g, ' ').trim(),
        address,
        phone: phone.trim(),
        email: email.trim(),
        website: website.trim(),
        scrapedAt: new Date().toISOString(),
    };

    if (data.name) {
        await Actor.pushData(data);
        await Actor.charge({ eventName: 'lead-extracted', count: 1 });
        state.extractedCount++;
        log.info(`✅ SAVED: ${data.name} (${state.extractedCount}/${input.maxItems || 'unlimited'})`);
    } else {
        log.warning(`Failed to extract core data from: ${request.url}`);
    }
}
