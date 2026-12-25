// The Bakal app's latest snapshot, or null when nothing has been shared yet.
export async function fetchLiveWorkout() {
  const response = await fetch('/api/live-workout', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Failed to fetch the live workout: ${response.status}`);
  return response.json();
}
