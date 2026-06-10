const BASE = "http://localhost:8000";

export async function getTopics() { return fetch(`${BASE}/api/topics`).then(r => r.json()); }
export async function createTopic(topicKey: string, selectedSources: string) {
  return fetch(`${BASE}/api/topics`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic_key: topicKey, selected_sources: selectedSources }) }).then(r => r.json());
}
export async function deleteTopic(id: number) { return fetch(`${BASE}/api/topics/${id}`, { method: "DELETE" }).then(r => r.json()); }
export async function runNow(id: number) { return fetch(`${BASE}/api/topics/${id}/run-now`, { method: "POST" }).then(r => r.json()); }
export async function getLibrary() { return fetch(`${BASE}/api/topics/library`).then(r => r.json()); }
export async function getTodayDigest(topicId: number) { return fetch(`${BASE}/api/digests/today?topic_id=${topicId}`).then(r => r.json()); }
export async function getHistory(topicId: number) { return fetch(`${BASE}/api/digests/history?topic_id=${topicId}`).then(r => r.json()); }
export async function getLatestDigest() { return fetch(`${BASE}/api/digests/latest`).then(r => r.json()); }
