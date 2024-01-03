import { Report } from '@types';

// For local development to avoid CORS errors, vite translates /api to "https://uumpt.sharedgeo.net/"
const hostnameIsLocal = (hostname: string) => {
  if (hostname === 'localhost') return true;
  const localIP = new RegExp(/192\.168\..*/);
  return localIP.test(hostname);
};

const requestPrefix = hostnameIsLocal(window.location.hostname)
  ? '/api'
  : 'https://uumpt.sharedgeo.net';

/** A class that tries to use cached responses for a given ticket if possible */
export class RequestCache {
  cache?: Promise<Cache>;
  ticketNumber: number;

  constructor(ticketNumber: number) {
    this.ticketNumber = ticketNumber;

    // The cache API is restricted in some contexts
    try {
      this.cache = caches.open(`ticket-${ticketNumber}`);
    } catch (e) {
      console.warn('Could not open cache API, all requests will fetch new data.');
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async fetchNewData<ResponseType extends Record<string, any>>(
    endpoint: string,
  ): Promise<ResponseType | null> {
    console.log('Fetching new data for ', endpoint);
    const response = await fetch(endpoint);
    const data = await response.json();
    return data ? data : null;
  }

  // TODO: need some way to bail out from saving to cache if response is invalid
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async attemptFetchFromCache<ResponseType extends Record<string, any>>(
    endpoint: string,
  ): Promise<ResponseType | null> {
    const cache = await this.cache;

    if (cache) {
      const response = await cache.match(endpoint);

      // If the cache is available and there is cached data, use that data
      if (response) {
        console.log('Using cached data for ', endpoint);
        const data = await response.json();
        return data;
      }
    }

    // Otherwise fetch new data and try to add it to the cache
    const newData = await this.fetchNewData<ResponseType>(endpoint);
    if (newData && cache) cache.add(endpoint);

    return newData;
  }

  async fetchReport() {
    const cachePath = `${requestPrefix}/tickets/${this.ticketNumber}/report.json`;

    return this.attemptFetchFromCache<Report>(cachePath);
  }

  async fetchWMSFeatures(queryParams: Record<string, string>) {
    const queryString = new URLSearchParams(queryParams);
    const cachePath = `${requestPrefix}/tickets/${this.ticketNumber}/wms?${queryString}`;

    return this.attemptFetchFromCache(cachePath);
  }
}
