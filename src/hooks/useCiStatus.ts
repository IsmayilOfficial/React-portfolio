import { useEffect, useState } from 'react';
import { QA_PROFILE } from '../data/qaAudit';

export interface CiRunStatus {
  conclusion: 'success' | 'failure' | 'cancelled' | 'other';
  htmlUrl: string;
  runNumber: number;
  updatedAt: string;
}

let cachedPromise: Promise<CiRunStatus | null> | null = null;
let cachedValue: CiRunStatus | null | undefined = undefined;

function fetchLatestCiRun(): Promise<CiRunStatus | null> {
  if (cachedValue !== undefined) {
    return Promise.resolve(cachedValue);
  }
  if (cachedPromise) {
    return cachedPromise;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  cachedPromise = fetch(QA_PROFILE.ciRunsApiUrl, {
    signal: controller.signal,
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const latest = data?.workflow_runs?.[0];
      if (!latest || typeof latest.html_url !== 'string') {
        cachedValue = null;
        return null;
      }
      const raw = String(latest.conclusion || '').toLowerCase();
      const conclusion: CiRunStatus['conclusion'] =
        raw === 'success'
          ? 'success'
          : raw === 'failure'
            ? 'failure'
            : raw === 'cancelled'
              ? 'cancelled'
              : 'other';
      const parsed: CiRunStatus = {
        conclusion,
        htmlUrl: latest.html_url,
        runNumber: Number(latest.run_number) || 0,
        updatedAt: String(latest.updated_at || ''),
      };
      cachedValue = parsed;
      return parsed;
    })
    .catch(() => {
      cachedValue = null;
      return null;
    })
    .finally(() => {
      window.clearTimeout(timeoutId);
      cachedPromise = null;
    });

  return cachedPromise;
}

export function useCiStatus(): CiRunStatus | null {
  const [status, setStatus] = useState<CiRunStatus | null>(() =>
    cachedValue === undefined ? null : cachedValue
  );

  useEffect(() => {
    let active = true;
    fetchLatestCiRun().then((result) => {
      if (active) setStatus(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return status;
}
