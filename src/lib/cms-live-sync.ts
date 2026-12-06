/**
 * Unified Client-Side Live CMS Synchronization Bus
 * Broadcasts Admin mutations across same-tab listeners, BroadcastChannel tabs,
 * and localStorage storage events so open public pages and studio tabs refresh
 * immediately without requiring manual hard reloads.
 */

export type CmsSyncTopic =
  | "page"
  | "header"
  | "footer"
  | "post"
  | "sessions"
  | "media";

export interface CmsSyncMessage {
  topic: CmsSyncTopic;
  id?: string;
  slug?: string;
  ts: number;
}

const CMS_SYNC_EVENT = "smc:cms-sync";
const CMS_SYNC_CHANNEL = "smc_cms_sync";
const CMS_SYNC_STORAGE_KEY = "smc_cms_sync_event";

export function broadcastCmsUpdate(
  topic: CmsSyncTopic,
  meta: { id?: string; slug?: string } = {}
): void {
  if (typeof window === "undefined") return;

  const message: CmsSyncMessage = {
    topic,
    id: meta.id,
    slug: meta.slug,
    ts: Date.now(),
  };

  try {
    window.dispatchEvent(
      new CustomEvent<CmsSyncMessage>(CMS_SYNC_EVENT, { detail: message })
    );
  } catch {
    // Ignore CustomEvent errors in restricted environments
  }

  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(CMS_SYNC_CHANNEL);
      channel.postMessage(message);
      channel.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }

  try {
    window.localStorage.setItem(CMS_SYNC_STORAGE_KEY, JSON.stringify(message));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function subscribeCmsUpdates(
  handler: (msg: CmsSyncMessage) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  let lastTs = 0;
  const deliver = (raw: unknown) => {
    if (!raw || typeof raw !== "object") return;
    const msg = raw as CmsSyncMessage;
    if (!msg.topic || typeof msg.ts !== "number") return;
    if (msg.ts === lastTs) return;
    lastTs = msg.ts;
    handler(msg);
  };

  const onCustom = (e: Event) => {
    deliver((e as CustomEvent<CmsSyncMessage>).detail);
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key === CMS_SYNC_STORAGE_KEY && e.newValue) {
      try {
        deliver(JSON.parse(e.newValue));
      } catch {
        // Ignore malformed payloads
      }
    }
  };

  window.addEventListener(CMS_SYNC_EVENT, onCustom);
  window.addEventListener("storage", onStorage);

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CMS_SYNC_CHANNEL);
      channel.onmessage = (ev) => deliver(ev.data);
    }
  } catch {
    channel = null;
  }

  return () => {
    window.removeEventListener(CMS_SYNC_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
    channel?.close();
  };
}
