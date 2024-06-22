import { BASE_PATH } from '../config';

// Prefix for any api call. If BASE_PATH is "/", that means we're running this
// locally (and need to add "/api" for vite's proxy to work), otherwise we're
// running this from the docker container and can reference the apis directly
export const getProxyPrefix = () => (BASE_PATH === '/' ? '/api' : '');
