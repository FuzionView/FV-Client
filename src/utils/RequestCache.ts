import { Report } from '@types';
import { getProxyPrefix } from '@utils';

const requestPrefix = getProxyPrefix();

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

  async fetchNewData<ResponseType>(endpoint: string): Promise<ResponseType | null> {
    console.log('Fetching new data for ', endpoint);
    const response = await fetch(endpoint);
    const data = await response.json();
    return data ? data : null;
  }

  async attemptFetchFromCache<ResponseType>(
    endpoint: string,
    shouldSaveToCache: (data: ResponseType | null) => boolean,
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
    const shouldSave = shouldSaveToCache(newData);
    if (cache && shouldSave) cache.add(endpoint);

    return newData;
  }

  async fetchReport() {
    const cachePath = `${requestPrefix}/tickets/${this.ticketNumber}/report.json`;
    const shouldSaveToCache = (data: Report | null) => Boolean(data && data.summary_stats);

    return this.attemptFetchFromCache<Report>(cachePath, shouldSaveToCache);
  }

  async fetchWMSFeatures(queryParams: Record<string, string>) {
    const queryString = new URLSearchParams(queryParams);
    const cachePath = `${requestPrefix}/tickets/${this.ticketNumber}/wms?${queryString}`;
    const shouldSaveToCache = (data: unknown | null) => Boolean(data);

    return this.attemptFetchFromCache(cachePath, shouldSaveToCache);
  }
}
