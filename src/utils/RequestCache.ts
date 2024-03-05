const handleErrors = async (response: Response) => {
  if (!response.ok) {
    throw new Error(response.statusText);
  }

  return response;
};

export class RequestCache {
  cache?: Promise<Cache>;

  ticketNumber: number;

  constructor(ticketNumber: number) {
    this.ticketNumber = ticketNumber;

    // The cache API is restricted in some contexts
    try {
      this.cache = caches.open(`ticket-${ticketNumber}`);
    } catch (e) {
      console.warn('Could not open cache API');
    }
  }

  private async saveToCache(endpoint: string) {
    const cache = await this.cache;

    try {
      cache?.add(endpoint);
    } catch (e) {
      console.error('Error saving to cache');
    }
  }

  private async getFromCache(endpoint: string) {
    const cache = await this.cache;
    return cache?.match(endpoint);
  }

  async getData<ResponseType>(endpoint: string): Promise<ResponseType | null> {
    const cachedResponse = await this.getFromCache(endpoint);

    return fetch(endpoint)
      .then(handleErrors)
      .then((response) => response.json())
      .then((data) => {
        this.saveToCache(endpoint);
        return data;
      })
      .catch(() => cachedResponse?.json() ?? null);
  }
}
