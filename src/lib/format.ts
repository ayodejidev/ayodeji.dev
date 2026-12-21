export function formatDate(value: Date, timeZone = 'UTC') {
  return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric', timeZone }).format(value);
}

export function canonical(path: string) {
  return new URL(path, 'https://ayodeji.dev').toString();
}
