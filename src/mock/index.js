export const USE_MOCK = false;

export const mockDelay = (ms = 500) =>
  new Promise((resolve) => setTimeout(resolve, ms));
