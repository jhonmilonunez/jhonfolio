const TIMEOUT_MS = 10_000;

// The Bakal app's latest snapshot, or null when nothing has been shared yet.
export async function fetchLiveWorkout() {
  const response = await fetch('/api/live-workout', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const error = new Error(`Failed to fetch the live workout: ${response.status}`);
    // The website isn't connected to the app yet, or it is briefly overloaded.
    error.isUnavailable = response.status === 503;
    throw error;
  }
  return response.json();
}
