import { useMemo, useState } from 'react';
import { AlertTriangle, Database, RefreshCw, RotateCcw, Search } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

type LifecycleState = 'populated' | 'loading' | 'empty' | 'error';
type StatusFilter = 'all' | 'healthy' | 'degraded' | 'syncing';

interface TelemetryRow {
  id: string;
  service: string;
  region: string;
  status: 'healthy' | 'degraded' | 'syncing';
  p95Ms: number;
  rpm: number;
}

const DEMO_ROWS: TelemetryRow[] = [
  { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', status: 'healthy', p95Ms: 24, rpm: 18420 },
  { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', status: 'healthy', p95Ms: 31, rpm: 9640 },
  { id: 'dep-903', service: 'telemetry-ingest', region: 'sin-01', status: 'degraded', p95Ms: 148, rpm: 4120 },
  { id: 'dep-904', service: 'auth-session-edge', region: 'sjc-01', status: 'syncing', p95Ms: 42, rpm: 12300 },
];

interface DemoCopy {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  firstRunToggle: string;
  errorTitle: string;
  errorDetail: string;
  retry: string;
  staleToggleShow: string;
  staleToggleHide: string;
  staleCaption: string;
  emptyFirstRunTitle: string;
  emptyFirstRunHint: string;
  emptyFirstRunCta: string;
  emptyZeroMatchTitle: string;
  emptyZeroMatchHint: string;
  emptyZeroMatchCta: string;
  activeNodes: string;
  meanP95: string;
  throughput: string;
  colService: string;
  colRegion: string;
  colStatus: string;
  colP95: string;
  colRpm: string;
}

const DEMO_COPY: Record<Locale, DemoCopy> = {
  en: {
    title: 'Async Lifecycle Telemetry',
    subtitle: 'Switch between populated, loading, empty, and error recovery states.',
    searchPlaceholder: 'Filter by service or region...',
    firstRunToggle: 'First-run empty mode',
    errorTitle: 'Telemetry stream unavailable',
    errorDetail: 'Upstream edge collector timed out after 5000ms.',
    retry: 'Retry',
    staleToggleShow: 'View stale snapshot',
    staleToggleHide: 'Hide stale snapshot',
    staleCaption: 'Cached snapshot (read-only)',
    emptyFirstRunTitle: 'Connect your first edge service',
    emptyFirstRunHint: 'Register a deployment endpoint to stream p95 latency and request throughput.',
    emptyFirstRunCta: 'Connect service',
    emptyZeroMatchTitle: 'No matching deployments',
    emptyZeroMatchHint: 'No telemetry rows match your active search or status filter.',
    emptyZeroMatchCta: 'Reset filters',
    activeNodes: 'Active nodes',
    meanP95: 'Mean p95',
    throughput: 'Throughput',
    colService: 'Service',
    colRegion: 'Region',
    colStatus: 'Status',
    colP95: 'p95',
    colRpm: 'Throughput',
  },
  vi: {
    title: 'Đo lường vòng đời bất đồng bộ',
    subtitle: 'Chuyển đổi giữa 4 trạng thái: có dữ liệu, đang tải, rỗng và khôi phục lỗi.',
    searchPlaceholder: 'Lọc theo dịch vụ hoặc khu vực...',
    firstRunToggle: 'Chế độ rỗng lần đầu',
    errorTitle: 'Không thể kết nối luồng đo lường',
    errorDetail: 'Bộ thu thập biên hết thời gian chờ sau 5000ms.',
    retry: 'Thử lại',
    staleToggleShow: 'Xem bản lưu cũ',
    staleToggleHide: 'Ẩn bản lưu cũ',
    staleCaption: 'Bản lưu tạm (chỉ đọc)',
    emptyFirstRunTitle: 'Kết nối dịch vụ biên đầu tiên',
    emptyFirstRunHint: 'Đăng ký điểm cuối triển khai để theo dõi độ trễ p95 và lưu lượng.',
    emptyFirstRunCta: 'Kết nối dịch vụ',
    emptyZeroMatchTitle: 'Không có bản ghi khớp bộ lọc',
    emptyZeroMatchHint: 'Không có dòng dữ liệu nào khớp với từ khóa hoặc trạng thái đang chọn.',
    emptyZeroMatchCta: 'Đặt lại bộ lọc',
    activeNodes: 'Nút hoạt động',
    meanP95: 'p95 trung bình',
    throughput: 'Lưu lượng',
    colService: 'Dịch vụ',
    colRegion: 'Khu vực',
    colStatus: 'Trạng thái',
    colP95: 'p95',
    colRpm: 'Lưu lượng',
  },
  zh: {
    title: '异步生命周期遥测视图',
    subtitle: '在已加载、加载中、空状态与错误恢复状态之间切换。',
    searchPlaceholder: '按服务或区域筛选...',
    firstRunToggle: '首次运行空状态',
    errorTitle: '遥测数据流不可用',
    errorDetail: '上游边缘采集器在 5000ms 后超时。',
    retry: '重试',
    staleToggleShow: '查看缓存快照',
    staleToggleHide: '隐藏缓存快照',
    staleCaption: '缓存快照（只读）',
    emptyFirstRunTitle: '连接你的第一个边缘服务',
    emptyFirstRunHint: '注册部署端点以实时采集 p95 延迟与吞吐量。',
    emptyFirstRunCta: '连接服务',
    emptyZeroMatchTitle: '没有匹配的部署记录',
    emptyZeroMatchHint: '当前搜索关键词或状态筛选条件下暂无匹配数据。',
    emptyZeroMatchCta: '重置筛选',
    activeNodes: '活跃节点',
    meanP95: '平均 p95',
    throughput: '总吞吐量',
    colService: '服务',
    colRegion: '区域',
    colStatus: '状态',
    colP95: 'p95',
    colRpm: '吞吐量',
  },
  ja: {
    title: '非同期ライフサイクル・テレメトリ',
    subtitle: 'データ表示・読み込み中・空状態・エラー復旧の4状態を切り替えできます。',
    searchPlaceholder: 'サービスまたはリージョンで絞り込み...',
    firstRunToggle: '初回空状態モード',
    errorTitle: 'テレメトリストリームに接続できません',
    errorDetail: '上流エッジコレクタが 5000ms でタイムアウトしました。',
    retry: '再試行',
    staleToggleShow: '古いスナップショットを表示',
    staleToggleHide: '古いスナップショットを隠す',
    staleCaption: 'キャッシュ済みスナップショット（読み取り専用）',
    emptyFirstRunTitle: '最初のエッジサービスを接続',
    emptyFirstRunHint: 'エンドポイントを登録して p95 レイテンシとスループットを計測します。',
    emptyFirstRunCta: 'サービスを接続',
    emptyZeroMatchTitle: '一致するデプロイがありません',
    emptyZeroMatchHint: '現在の検索条件またはステータスフィルタに一致する行はありません。',
    emptyZeroMatchCta: 'フィルタをリセット',
    activeNodes: '稼働ノード',
    meanP95: '平均 p95',
    throughput: 'スループット',
    colService: 'サービス',
    colRegion: 'リージョン',
    colStatus: 'ステータス',
    colP95: 'p95',
    colRpm: 'スループット',
  },
  ko: {
    title: '비동기 생명주기 텔레메트리',
    subtitle: '데이터 표시, 로딩, 빈 상태, 오류 복구 상태를 전환해 보세요.',
    searchPlaceholder: '서비스 또는 리전으로 필터링...',
    firstRunToggle: '첫 실행 빈 상태 모드',
    errorTitle: '텔레메트리 스트림을 불러올 수 없습니다',
    errorDetail: '업스트림 엣지 수집기가 5000ms 후 시간 초과되었습니다.',
    retry: '다시 시도',
    staleToggleShow: '이전 스냅샷 보기',
    staleToggleHide: '이전 스냅샷 숨기기',
    staleCaption: '캐시된 스냅샷 (읽기 전용)',
    emptyFirstRunTitle: '첫 번째 엣지 서비스 연결',
    emptyFirstRunHint: '배포 엔드포인트를 등록해 p95 지연 시간과 처리량을 확인하세요.',
    emptyFirstRunCta: '서비스 연결',
    emptyZeroMatchTitle: '일치하는 배포가 없습니다',
    emptyZeroMatchHint: '현재 검색어나 상태 필터와 일치하는 항목이 없습니다.',
    emptyZeroMatchCta: '필터 초기화',
    activeNodes: '활성 노드',
    meanP95: '평균 p95',
    throughput: '처리량',
    colService: '서비스',
    colRegion: '리전',
    colStatus: '상태',
    colP95: 'p95',
    colRpm: '처리량',
  },
  es: {
    title: 'Telemetría de ciclo de vida asíncrono',
    subtitle: 'Alterna entre los estados con datos, cargando, vacío y recuperación de error.',
    searchPlaceholder: 'Filtrar por servicio o región...',
    firstRunToggle: 'Modo vacío inicial',
    errorTitle: 'Flujo de telemetría no disponible',
    errorDetail: 'El colector perimetral agotó el tiempo de espera tras 5000ms.',
    retry: 'Reintentar',
    staleToggleShow: 'Ver instantánea en caché',
    staleToggleHide: 'Ocultar instantánea',
    staleCaption: 'Instantánea en caché (solo lectura)',
    emptyFirstRunTitle: 'Conecta tu primer servicio',
    emptyFirstRunHint: 'Registra un endpoint para transmitir latencia p95 y rendimiento.',
    emptyFirstRunCta: 'Conectar servicio',
    emptyZeroMatchTitle: 'Sin despliegues coincidentes',
    emptyZeroMatchHint: 'Ninguna fila coincide con la búsqueda o el filtro actual.',
    emptyZeroMatchCta: 'Restablecer filtros',
    activeNodes: 'Nodos activos',
    meanP95: 'p95 medio',
    throughput: 'Rendimiento',
    colService: 'Servicio',
    colRegion: 'Región',
    colStatus: 'Estado',
    colP95: 'p95',
    colRpm: 'Rendimiento',
  },
};

export function AsyncLifecycleDataViewDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];

  const [lifecycle, setLifecycle] = useState<LifecycleState>('populated');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [firstRunEmpty, setFirstRunEmpty] = useState(false);
  const [showStale, setShowStale] = useState(false);

  const visibleRows = useMemo(() => {
    if (lifecycle === 'empty' && firstRunEmpty) return [];
    const q = search.trim().toLowerCase();
    return DEMO_ROWS.filter((row) => {
      const okStatus = statusFilter === 'all' || row.status === statusFilter;
      const okQuery = !q || row.service.toLowerCase().includes(q) || row.region.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [firstRunEmpty, lifecycle, search, statusFilter]);

  const effectiveEmpty = lifecycle === 'empty' || (lifecycle === 'populated' && visibleRows.length === 0);
  const isZeroMatch = !firstRunEmpty && (search.trim() !== '' || statusFilter !== 'all' || lifecycle === 'empty');
  const meanP95 = visibleRows.length
    ? Math.round(visibleRows.reduce((acc, r) => acc + r.p95Ms, 0) / visibleRows.length)
    : 0;
  const totalRpm = visibleRows.reduce((acc, r) => acc + r.rpm, 0);

  return (
    <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{copy.title}</h3>
          <p className="text-xs text-[var(--text-muted)]">{copy.subtitle}</p>
        </div>
        <div role="tablist" aria-label="Lifecycle state" className="flex flex-wrap gap-1.5">
          {(['populated', 'loading', 'empty', 'error'] as const).map((state) => (
            <button
              key={state}
              type="button"
              role="tab"
              aria-selected={lifecycle === state}
              onClick={() => setLifecycle(state)}
              className={`min-h-11 min-w-11 touch-manipulation rounded-lg border px-3 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none ${
                lifecycle === state
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {state}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={copy.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') {
                setSearch('');
              }
            }}
            placeholder={copy.searchPlaceholder}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'healthy', 'degraded', 'syncing'] as const).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={statusFilter === st}
              onClick={() => setStatusFilter(st)}
              className={`min-h-11 min-w-11 touch-manipulation rounded-lg border px-3 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none ${
                statusFilter === st
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={firstRunEmpty}
          onClick={() => {
            setFirstRunEmpty((prev) => !prev);
            setLifecycle('empty');
          }}
          className={`min-h-11 touch-manipulation rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none ${
            firstRunEmpty
              ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--brand-primary)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]'
          }`}
        >
          {copy.firstRunToggle}
        </button>
      </div>

      {lifecycle === 'loading' ? (
        <div aria-busy="true" className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] motion-reduce:animate-none"
              />
            ))}
          </div>
          <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-9 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      ) : null}

      {lifecycle === 'error' ? (
        <div className="space-y-3">
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold">{copy.errorTitle}</p>
                <p className="text-xs text-[var(--text-muted)]">{copy.errorDetail}</p>
                <p className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  Request ID: req_84f1c20a
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={showStale}
                onClick={() => setShowStale((s) => !s)}
                className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                {showStale ? copy.staleToggleHide : copy.staleToggleShow}
              </button>
              <button
                type="button"
                onClick={() => setLifecycle('populated')}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.retry}</span>
              </button>
            </div>
          </div>
          {showStale ? (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <p className="mb-2 font-mono text-[11px] text-[var(--text-muted)]">{copy.staleCaption}</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                      <th className="px-3 py-2">{copy.colService}</th>
                      <th className="px-3 py-2">{copy.colRegion}</th>
                      <th className="px-3 py-2 text-right">{copy.colP95}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_ROWS.slice(0, 2).map((row) => (
                      <tr key={row.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                        <td className="px-3 py-2 font-mono">{row.service}</td>
                        <td className="px-3 py-2 font-mono">{row.region}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">{row.p95Ms} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {lifecycle !== 'loading' && lifecycle !== 'error' && effectiveEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-6 py-10 text-center">
          <Database className="h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
          <h4 className="mt-3 text-sm font-semibold">
            {isZeroMatch ? copy.emptyZeroMatchTitle : copy.emptyFirstRunTitle}
          </h4>
          <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
            {isZeroMatch ? copy.emptyZeroMatchHint : copy.emptyFirstRunHint}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
              setFirstRunEmpty(false);
              setLifecycle('populated');
            }}
            className="mt-4 inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isZeroMatch ? copy.emptyZeroMatchCta : copy.emptyFirstRunCta}</span>
          </button>
        </div>
      ) : null}

      {lifecycle === 'populated' && visibleRows.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.activeNodes}
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums">{visibleRows.length}</div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.meanP95}
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums">{meanP95} ms</div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.throughput}
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums">
                {totalRpm.toLocaleString('en-US')} rpm
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="px-3 py-2">{copy.colService}</th>
                  <th className="px-3 py-2">{copy.colRegion}</th>
                  <th className="px-3 py-2">{copy.colStatus}</th>
                  <th className="px-3 py-2 text-right">{copy.colP95}</th>
                  <th className="px-3 py-2 text-right">{copy.colRpm}</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                    <td className="px-3 py-2 font-mono font-medium">{row.service}</td>
                    <td className="px-3 py-2 font-mono text-[var(--text-muted)]">{row.region}</td>
                    <td className="px-3 py-2">
                      <span className="inline-flex rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px]">
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{row.p95Ms} ms</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {row.rpm.toLocaleString('en-US')} rpm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default AsyncLifecycleDataViewDemo;
