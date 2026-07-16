export interface ScraperInput {
    startUrls: Array<{ url: string }>;
    maxItems?: number;
    proxyConfiguration?: {
        useApifyProxy?: boolean;
        apifyProxyGroups?: string[];
        apifyProxyCountry?: string;
    };
}

export interface OutputData {
    url: string;
    name: string;
    industry: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    scrapedAt: string;
}

export const SELECTORS = {
    // Das Telefonbuch selectors
    LISTING_LINK: 'a.name[href*="/Personen/"], a.name[href*="/Firmen/"]',
    DETAIL_NAME: 'h1.name',
    DETAIL_INDUSTRY: '.branche, .rubrik',
    DETAIL_ADDRESS: '.address, [itemprop="address"]',
    DETAIL_PHONE: '.nr, [itemprop="telephone"]',
    DETAIL_EMAIL: 'a.mail, [itemprop="email"]',
    DETAIL_WEBSITE: 'a.url, [itemprop="url"]',
    PAGINATION_NEXT: 'a.next, .pagination-next a',
    CONSENT_BANNER: '#cmpbox' // Usercentrics consent box ID
};

export const CONFIG = {
    MAX_RETRIES: 3,
    REQUEST_TIMEOUT: 60000,
    MAX_CONCURRENCY: 3,
};
