import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AnalyticsEventRecord,
  AnalyticsEventType,
  AnalyticsSummary,
} from '../types/portal';
import { clampText } from '../utils/urlSafety';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

const SESSION_KEY = 'ms_ephemeral_session_id';

function getEphemeralSessionHash(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing = `ses_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `ses_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function trackAnalyticsEvent(
  type: AnalyticsEventType,
  targetId: string,
  targetLabel: string
): Promise<void> {
  if (!isFirebaseConfigured) return;
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'analytics_events', eventId), {
      type,
      targetId: clampText(targetId.replace(/[^a-zA-Z0-9_-]/g, '_'), 128) || 'portal',
      targetLabel: clampText(targetLabel, 120),
      dateKey: getTodayDateKey(),
      sessionHash: clampText(getEphemeralSessionHash(), 64),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking privacy-safe analytics failure
  }
}

function buildSeededDailyActivity(): Array<{ dateKey: string; views: number; clicks: number }> {
  const days: Array<{ dateKey: string; views: number; clicks: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    days.push({ dateKey: key, views: 0, clicks: 0 });
  }
  return days;
}

export function createEmptyAnalyticsSummary(): AnalyticsSummary {
  return {
    totalViews: 0,
    uniqueSessions: 0,
    totalClicks: 0,
    clicksByLink: [],
    popularServices: [],
    dailyActivity: buildSeededDailyActivity(),
    recentEvents: [],
  };
}

export async function clearAllAnalyticsEvents(): Promise<number> {
  if (!isFirebaseConfigured) return 0;
  const path = 'analytics_events';
  let deletedCount = 0;
  try {
    while (true) {
      const snap = await getDocs(query(collection(db, path), limit(400)));
      if (snap.empty) break;
      const batch = writeBatch(db);
      for (const docSnap of snap.docs) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
      deletedCount += snap.size;
      if (snap.size < 400) break;
    }
    return deletedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  if (!isFirebaseConfigured) {
    return createEmptyAnalyticsSummary();
  }

  const path = 'analytics_events';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(500)
    );
    const snap = await getDocs(q);
    const events: AnalyticsEventRecord[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AnalyticsEventRecord, 'id'>),
    }));

    let totalViews = 0;
    let totalClicks = 0;
    const uniqueSessionSet = new Set<string>();
    const linkCounter = new Map<string, { id: string; label: string; count: number }>();
    const serviceCounter = new Map<string, { id: string; label: string; count: number }>();
    const dailyMap = new Map<string, { dateKey: string; views: number; clicks: number }>();

    // Seed last 7 days for visual continuity
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      dailyMap.set(key, { dateKey: key, views: 0, clicks: 0 });
    }

    for (const evt of events) {
      if (evt.sessionHash) uniqueSessionSet.add(evt.sessionHash);
      const dayBucket = dailyMap.get(evt.dateKey) || {
        dateKey: evt.dateKey,
        views: 0,
        clicks: 0,
      };

      if (evt.type === 'page_view') {
        totalViews += 1;
        dayBucket.views += 1;
      } else if (evt.type === 'link_click') {
        totalClicks += 1;
        dayBucket.clicks += 1;
        const curr = linkCounter.get(evt.targetId) || {
          id: evt.targetId,
          label: evt.targetLabel || evt.targetId,
          count: 0,
        };
        curr.count += 1;
        linkCounter.set(evt.targetId, curr);
      } else if (evt.type === 'service_click') {
        totalClicks += 1;
        dayBucket.clicks += 1;
        const curr = serviceCounter.get(evt.targetId) || {
          id: evt.targetId,
          label: evt.targetLabel || evt.targetId,
          count: 0,
        };
        curr.count += 1;
        serviceCounter.set(evt.targetId, curr);
      } else if (evt.type === 'portfolio_view') {
        totalClicks += 1;
        dayBucket.clicks += 1;
      }

      dailyMap.set(evt.dateKey, dayBucket);
    }

    return {
      totalViews,
      uniqueSessions: uniqueSessionSet.size,
      totalClicks,
      clicksByLink: Array.from(linkCounter.values()).sort((a, b) => b.count - a.count),
      popularServices: Array.from(serviceCounter.values()).sort((a, b) => b.count - a.count),
      dailyActivity: Array.from(dailyMap.values()).sort((a, b) =>
        a.dateKey.localeCompare(b.dateKey)
      ),
      recentEvents: events.slice(0, 20),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
