let promise: Promise<void> | null = null;

export function getPromise() {
  return promise;
}

export function setPromise(value: Promise<void>) {
  promise = value;
}

export function clearPromise() {
  promise = null;
}
