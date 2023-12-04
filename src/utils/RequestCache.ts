import { Report } from '@types';

// For local development to avoid CORS errors. Vite translates this to
// "https://uumpt.sharedgeo.net/"
const requestProxyPrefix = '/api';

/** A class that tries to use cached responses for a given ticket if possible */
export class RequestCache {
  cache: Promise<Cache>;
  ticketNumber: number;
  constructor(ticketNumber: number) {
    this.ticketNumber = ticketNumber;
    this.cache = caches.open(`ticket-${ticketNumber}`);
  }

  // TODO: need some way to bail out from saving to cache if response is invalid
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async attemptFetchFromCache<ResponseType extends Record<string, any>>(
    endpoint: string,
  ): Promise<ResponseType> {
    return new Promise((resolve) => {
      this.cache.then((c) => {
        c.match(endpoint).then((response) => {
          // if the cache has data, return that, otherwise grab new data from
          // the server
          if (response) {
            console.log('Retrieving cached data for ', endpoint);
            response.json().then((data) => resolve(data));
          } else {
            console.log('Fetching new data for ', endpoint);
            fetch(endpoint).then((resp) =>
              resp.json().then((data) => {
                resolve(data);
                c.add(endpoint);
              }),
            );
          }
        });
      });
    });
  }

  async fetchReport() {
    const cachePath = `${requestProxyPrefix}/tickets/${this.ticketNumber}/report.json`;

    return this.attemptFetchFromCache<Report>(cachePath);
  }

  async fetchWMSFeatures(queryParams: Record<string, string>) {
    const queryString = new URLSearchParams(queryParams);
    const cachePath = `${requestProxyPrefix}/tickets/${this.ticketNumber}/wms?${queryString}`;

    return this.attemptFetchFromCache(cachePath);
  }
}
