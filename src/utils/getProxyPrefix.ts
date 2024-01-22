const hostnameIsLocal = (hostname: string) => {
    if (hostname === 'localhost') return true;
    const localIP = new RegExp(/192\.168\..*/);
    return localIP.test(hostname);
  };
  
export const getProxyPrefix = () => hostnameIsLocal(window.location.hostname)
    ? '/api'
    : 'https://uumpt.sharedgeo.net';