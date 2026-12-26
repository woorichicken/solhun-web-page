// Made-up numbers for System Monitor. The real ones would show what runs on the Mac the pictures are taken on.
const GB = 1024 ** 3;
const HOUR = 3_600_000;
const STEPS = 144;
const TROUBLE = { from: 0.62, to: 0.72 };

const inTrouble = (part) => part >= TROUBLE.from && part <= TROUBLE.to;
const wave = (index, size) => Math.round(size * (0.5 + 0.5 * Math.sin(index * 0.7) * Math.cos(index * 0.23)));

function madeUp() {
  const to = Date.now();
  const from = to - 24 * HOUR;
  const at = (part) => Math.round(from + 24 * HOUR * part);
  const recording = { state: 'on', since: from, sizeBytes: 3_400_000, keepDays: 7 };
  const totals = {
    at: to, cpuPercent: 18, cores: 10,
    memory: { totalBytes: 32 * GB, inUseBytes: 17 * GB, compressedBytes: 2 * GB, movedToDiskBytes: 1 * GB, pressure: 'normal' },
    disk: { freeBytes: 412e9, totalBytes: 994e9 },
  };
  const corePercents = [34, 28, 22, 19, 17, 14, 12, 11, 9, 8];
  const points = Array.from({ length: STEPS }, (_, index) => {
    const busy = inTrouble(index / STEPS);
    const cpu = busy ? 78 + wave(index, 14) : 10 + wave(index, 16);
    const moved = busy ? 11 * GB : 1 * GB;
    return {
      at: at(index / STEPS), busiestAt: at(index / STEPS), cpuPercent: cpu, cpuPeakPercent: Math.min(100, cpu + 7), inUseBytes: (busy ? 38 : 15) * GB + wave(index, 3) * GB,
      movedToDiskBytes: moved, movedToDiskPeakBytes: moved, pressure: busy ? 'critical' : 'normal', diskFreeBytes: 412e9,
    };
  });
  const user = (kind, name, cpuPercent, memory, grew, more = {}) => ({
    kind, key: name, name, processes: 1, cpuPercent, cpuPeakPercent: cpuPercent, memoryBytes: memory * GB, memoryPeakBytes: memory * GB, memoryKnown: 'exact', grewBytes: grew * GB, ...more,
  });
  const users = [
    user('session', 'Contract tests', 412, 14.2, 12.8, { workspace: 'payments-api', programs: 'node ×8', processes: 8 }),
    user('session', 'Webhook retries', 96, 2.1, 0.9, { workspace: 'feat/webhook-retry', programs: 'claude, node ×2', processes: 3 }),
    user('app', 'Browser', 38, 3.4, 0.3, { processes: 14 }),
    user('session', 'dev server', 12, 0.8, 0.1, { workspace: 'acme-web', programs: 'node' }),
    user('app', 'Editor', 9, 1.6, 0),
  ];
  const events = [
    { at: at(TROUBLE.from), until: at(TROUBLE.to), kind: 'memory-pressure', title: 'Memory ran short', detail: 'Up to 11 GB was moved to disk', severe: true },
    { at: at(TROUBLE.from - 0.02), kind: 'sessions-opened', title: 'Contract tests opened', detail: 'payments-api', severe: false },
    { at: at(0.3), kind: 'app-started', title: 'CLI Manager started', detail: '', severe: false },
  ];
  const mac = 'MacBook';
  const sessions = { count: 9, agents: 2, working: 1, waiting: 1, unseen: 0, memoryBytes: 5 * GB };
  return {
    'resources-macs': { here: mac, others: [] },
    'resources-now': { ok: true, value: { mac, recording, status: 'ok', now: totals, corePercents, sessions } },
    'resources-history': { ok: true, value: { mac, from, to, stepMs: (24 * HOUR) / STEPS, memoryTotalBytes: 32 * GB, points, events, gaps: [], recording } },
    'resources-at': { ok: true, value: { mac, asked: at(TROUBLE.from), at: at(TROUBLE.from), grewSince: at(TROUBLE.from) - HOUR, totals: { ...totals, cpuPercent: 91 }, users, usersTotal: users.length } },
    'get-system-info': {
      cpu: { model: 'Apple silicon', count: 10, usage: { user: 12, sys: 6, idle: 82, total: 18 }, perCore: corePercents, coreSummary: '10 cores (4 P + 6 E)' },
      memory: { totalGB: '32.0', usedGB: '17.0', freeGB: '15.0', usagePercent: 53 },
      disk: { total: '994 GB', used: '582 GB', available: '412 GB', usagePercent: '59%' },
      battery: null, uptime: { formatted: '3d 4h', seconds: 273_600 },
      terminal: { activeSessionCount: 9, workspaceCount: 5, workingCount: 1, waitingCount: 1 },
    },
  };
}

export async function showMadeUpResources(app) {
  await app.evaluate(({ ipcMain }, answers) => {
    for (const [channel, answer] of Object.entries(answers)) {
      ipcMain.removeHandler(channel);
      ipcMain.handle(channel, () => answer);
    }
  }, madeUp());
}
