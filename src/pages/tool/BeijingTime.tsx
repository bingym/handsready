import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { toast } from '@/lib/toast';
import {
  CheckCircle2,
  Clock,
  Copy,
  Gauge,
  Maximize2,
  Minimize2,
  RefreshCw,
  ServerOff,
  Timer,
} from 'lucide-react';

// 中国自 1991 年起不实行夏令时，北京时间恒为 UTC+8，因此可以直接平移后读 UTC 字段。
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const SAMPLE_COUNT = 3;

type Calibration = {
  /** 需要加到本地时钟上的毫秒修正量 */
  offset: number;
  /** 最快一次采样的往返耗时 */
  rtt: number;
  /** 校准完成时的本地时间 */
  at: number;
  /** 是否成功从服务器取得时间 */
  synced: boolean;
};

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

const toBeijingParts = (ms: number) => {
  const date = new Date(ms + BEIJING_OFFSET_MS);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    weekday: WEEKDAYS[date.getUTCDay()],
    hours: date.getUTCHours(),
    minutes: date.getUTCMinutes(),
    seconds: date.getUTCSeconds(),
    milliseconds: date.getUTCMilliseconds(),
  };
};

const requestServerTime = async () => {
  const startedAt = Date.now();
  const startedPerf = performance.now();
  const response = await fetch('/api/time', { cache: 'no-store', headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = (await response.json()) as { timestamp?: unknown };
  const rtt = performance.now() - startedPerf;
  if (typeof payload.timestamp !== 'number' || !Number.isFinite(payload.timestamp)) {
    throw new Error('invalid payload');
  }
  // 服务器时间对应请求往返的中点，因此按半 RTT 补偿网络延迟。
  return { offset: payload.timestamp - rtt / 2 - startedAt, rtt };
};

export const BeijingTime = () => {
  const [showMilliseconds, setShowMilliseconds] = useState(true);
  const [use12Hour, setUse12Hour] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [calibration, setCalibration] = useState<Calibration | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const calibrate = useCallback(async () => {
    setSyncing(true);
    const samples: { offset: number; rtt: number }[] = [];
    try {
      for (let i = 0; i < SAMPLE_COUNT; i += 1) {
        try {
          samples.push(await requestServerTime());
        } catch {
          // 单次采样失败不影响其余采样
        }
      }
      const at = Date.now();
      if (samples.length === 0) {
        setCalibration({ offset: 0, rtt: 0, at, synced: false });
        toast.error('无法从服务器获取时间，已回退到本机时钟');
        return;
      }
      const best = samples.reduce((prev, current) => (current.rtt < prev.rtt ? current : prev));
      setCalibration({ offset: best.offset, rtt: best.rtt, at, synced: true });
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void calibrate(), 0);
    return () => window.clearTimeout(timer);
  }, [calibrate]);

  useEffect(() => {
    if (!calibration) return;
    const tick = () => setNowMs(Date.now() + calibration.offset);
    tick();
    // 每次都用「本地时钟 + 修正量」现算，不做累加，后台节流或休眠唤醒都不会产生漂移。
    const interval = showMilliseconds ? 50 : 250;
    const timer = window.setInterval(tick, interval);
    return () => window.clearInterval(timer);
  }, [calibration, showMilliseconds]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) return;
      if (!calibration || Date.now() - calibration.at > 60_000) void calibrate();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [calibration, calibrate]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const parts = nowMs === null ? null : toBeijingParts(nowMs);
  const clockText = parts
    ? use12Hour
      ? `${((parts.hours + 11) % 12) + 1}:${pad(parts.minutes)}:${pad(parts.seconds)}`
      : `${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`
    : '--:--:--';
  const period = parts && use12Hour ? (parts.hours < 12 ? 'AM' : 'PM') : '';
  const millisecondsText = parts ? pad(parts.milliseconds, 3) : '---';
  const dateText = parts
    ? `${parts.year}年${pad(parts.month)}月${pad(parts.day)}日 ${parts.weekday}`
    : '正在获取标准时间…';

  // 设备时区只在拿到时间后才读取，避免构建期把构建机的时区写进静态 HTML
  const deviceTimeZone = nowMs === null ? '' : Intl.DateTimeFormat().resolvedOptions().timeZone || '未知';
  const deviceTimeText = nowMs !== null && calibration
    ? new Date(nowMs - calibration.offset).toLocaleTimeString('zh-CN', { hour12: false })
    : '--:--:--';
  // offset = 标准时间 - 设备时间，取反即设备相对标准时间的偏差
  const deviceDeviation = calibration?.synced ? -calibration.offset : null;
  const estimatedError = calibration?.synced ? Math.max(1, Math.round(calibration.rtt / 2)) : null;

  const handleCopy = async () => {
    if (!parts) return;
    const text = `${dateText} ${clockText}${period ? ` ${period}` : ''}${showMilliseconds ? `.${millisecondsText}` : ''} (UTC+8)`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('已复制当前北京时间');
    } catch {
      toast.error('复制失败，请手动选择时间');
    }
  };

  const status = syncing ? 'syncing' : calibration ? (calibration.synced ? 'synced' : 'failed') : 'idle';

  const statusBadge = {
    idle: { className: 'bg-gray-100 text-gray-500', label: '准备中', icon: <Clock className="w-3.5 h-3.5" /> },
    syncing: { className: 'bg-blue-50 text-blue-600', label: '校准中', icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" /> },
    synced: { className: 'bg-green-50 text-green-600', label: '已校准', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    failed: { className: 'bg-amber-50 text-amber-600', label: '未校准 · 本机时钟', icon: <ServerOff className="w-3.5 h-3.5" /> },
  }[status];

  const clock = (
    <div className="font-mono whitespace-nowrap text-[10vw] sm:text-7xl font-semibold tracking-tight text-gray-900 tabular-nums">
      {clockText}
      {showMilliseconds && (
        <span className="ml-1 text-[5vw] sm:text-3xl font-normal text-gray-400">.{millisecondsText}</span>
      )}
      {period && <span className="ml-2 text-[4vw] sm:text-2xl font-normal text-gray-400">{period}</span>}
    </div>
  );

  const controls = (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <div className="flex rounded-lg border border-gray-200 p-0.5">
        <button
          aria-pressed={showMilliseconds}
          onClick={() => setShowMilliseconds(true)}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            showMilliseconds ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          毫秒
        </button>
        <button
          aria-pressed={!showMilliseconds}
          onClick={() => setShowMilliseconds(false)}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            !showMilliseconds ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          秒
        </button>
      </div>
      <div className="flex rounded-lg border border-gray-200 p-0.5">
        <button
          aria-pressed={!use12Hour}
          onClick={() => setUse12Hour(false)}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            !use12Hour ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          24h
        </button>
        <button
          aria-pressed={use12Hour}
          onClick={() => setUse12Hour(true)}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            use12Hour ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          12h
        </button>
      </div>
      <Button variant="outline" className="px-3 py-1.5 text-xs" onClick={handleCopy}>
        <span className="flex items-center gap-1.5">
          <Copy className="w-3.5 h-3.5" />
          复制
        </span>
      </Button>
      <Button variant="outline" className="px-3 py-1.5 text-xs" onClick={() => setIsFullscreen(true)}>
        <span className="flex items-center gap-1.5">
          <Maximize2 className="w-3.5 h-3.5" />
          全屏
        </span>
      </Button>
      <Button
        variant="primary"
        className="px-3 py-1.5 text-xs"
        onClick={() => void calibrate()}
        disabled={syncing}
      >
        <span className="flex items-center gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? '校准中' : '重新校准'}
        </span>
      </Button>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white px-6">
        <div className="text-xs font-medium tracking-[0.3em] text-gray-400 uppercase">北京时间 · UTC+8</div>
        <div className="font-mono text-[12vw] whitespace-nowrap leading-none font-semibold tracking-tight text-gray-900 tabular-nums">
          {clockText}
          {showMilliseconds && <span className="text-[5vw] font-normal text-gray-400">.{millisecondsText}</span>}
          {period && <span className="ml-2 text-[4vw]">{period}</span>}
        </div>
        <div className="text-base text-gray-500">{dateText}</div>
        <Button variant="outline" onClick={() => setIsFullscreen(false)}>
          <span className="flex items-center gap-2 text-sm">
            <Minimize2 className="w-4 h-4" />
            退出全屏（Esc）
          </span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-medium">北京时间</span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusBadge.className}`}>
          {statusBadge.icon}
          {statusBadge.label}
        </span>
      </div>

      {/* 主时钟 */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="bg-gradient-to-b from-gray-50 to-white px-2 py-7 text-center sm:py-14">
          <div className="mb-4 text-xs font-medium tracking-[0.25em] text-gray-400 uppercase">
            中国标准时间 CST · UTC+8
          </div>
          {clock}
          <div className="mt-3 text-sm text-gray-500 sm:text-base">{dateText}</div>
        </div>
        <div className="border-t border-gray-100 px-4 py-3 sm:px-6">{controls}</div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 校准状态 */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
            <Gauge className="w-4 h-4 text-gray-500" />
            <h2 className="text-sm font-semibold text-gray-700">时间来源与精度</h2>
          </div>
          <dl className="divide-y divide-gray-50 text-sm">
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">时间来源</dt>
              <dd className="font-medium text-gray-900">
                {calibration?.synced ? '本站授时服务器' : calibration ? '本机时钟（未校准）' : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">服务器偏差</dt>
              <dd className="font-mono text-gray-900">
                {calibration?.synced ? `${calibration.offset >= 0 ? '+' : '−'}${Math.abs(Math.round(calibration.offset))} ms` : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">往返耗时</dt>
              <dd className="font-mono text-gray-900">
                {calibration?.synced ? `${Math.round(calibration.rtt)} ms` : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">估计误差</dt>
              <dd className="font-mono text-gray-900">{estimatedError !== null ? `±${estimatedError} ms` : '—'}</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">上次校准</dt>
              <dd className="font-mono text-gray-900">
                {calibration ? new Date(calibration.at).toLocaleTimeString('zh-CN', { hour12: false }) : '—'}
              </dd>
            </div>
          </dl>
        </div>

        {/* 设备时钟 */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
            <Timer className="w-4 h-4 text-gray-500" />
            <h2 className="text-sm font-semibold text-gray-700">当前设备时钟</h2>
          </div>
          <dl className="divide-y divide-gray-50 text-sm">
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">设备时间</dt>
              <dd className="font-mono text-gray-900">{deviceTimeText}</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">设备时区</dt>
              <dd className="font-mono text-gray-900">{deviceTimeZone || '—'}</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-2.5">
              <dt className="text-gray-500">与标准时间的偏差</dt>
              <dd className="font-medium">
                {deviceDeviation === null ? (
                  <span className="text-gray-400">—</span>
                ) : Math.abs(deviceDeviation) < 50 ? (
                  <span className="text-green-600">已同步</span>
                ) : deviceDeviation > 0 ? (
                  <span className="text-amber-600">设备慢了 {Math.round(deviceDeviation)} ms</span>
                ) : (
                  <span className="text-amber-600">设备快了 {Math.round(-deviceDeviation)} ms</span>
                )}
              </dd>
            </div>
          </dl>
          <div className="border-t border-gray-100 px-5 py-3">
            <p className="text-xs text-gray-400">
              设备时钟由操作系统维护，若偏差明显，请开启「自动设置时间」并确认时区为 UTC+8。
            </p>
          </div>
        </div>
      </div>

      {/* 说明 */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="mb-2 text-xs font-medium text-gray-500">💡 关于精度</p>
        <ul className="space-y-1 text-xs text-gray-500">
          <li>• 时间来自本站部署在 Cloudflare 边缘网络的授时接口，边缘节点时钟由 NTP 持续同步。</li>
          <li>• 连续采样 3 次，取往返耗时最短的一次，并按半 RTT 补偿网络延迟，误差通常在 20–50 ms。</li>
          <li>• 浏览器无法直接访问 NTP 服务，显示精度受网络延迟与调度影响，适合日常对时，不等同于专业授时设备。</li>
          <li>• 北京时间恒为 UTC+8，中国自 1991 年起不实行夏令时。</li>
          <li>
            • 需要时间戳与日期互转？
            <Link to="/tool/timestamp" className="ml-1 text-gray-700 underline underline-offset-2 hover:text-gray-900">
              Timestamp 工具
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};
