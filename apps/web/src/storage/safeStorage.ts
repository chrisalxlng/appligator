/** Falls back to the memory of the page when the browser blocks its storage. */
export function createSafeStorage(getStorage: () => Storage) {
  const blockedStorageValues = new Map<string, string>();

  return {
    read(key: string) {
      try {
        return getStorage().getItem(key);
      } catch {
        return blockedStorageValues.get(key) ?? null;
      }
    },
    write(key: string, value: string) {
      try {
        getStorage().setItem(key, value);
      } catch {
        blockedStorageValues.set(key, value);
      }
    },
  };
}
