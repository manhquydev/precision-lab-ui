import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

type FooterArchetype =
  | 'saas-multi-column'
  | 'dev-platform-docs'
  | 'editorial-monolith'
  | 'minimal-app-utility'
  | 'commerce-trust';

const ARCHETYPES: Array<{
  id: FooterArchetype;
  label: Record<Locale, string>;
  columns: number;
  note: Record<Locale, string>;
}> = [
  {
    id: 'saas-multi-column',
    label: {
      en: 'SaaS Multi-Column',
      vi: 'SaaS Nhiều Cột',
      zh: 'SaaS 多栏',
      ja: 'SaaS マルチカラム',
      ko: 'SaaS 다단',
      es: 'SaaS Multicolumna',
    },
    columns: 4,
    note: {
      en: 'CTA band + 4-column product/company/legal matrix + Legal bar StatusPill.',
      vi: 'Dải CTA + lưới 4 cột sản phẩm/pháp lý + StatusPill ở thanh Legal.',
      zh: 'CTA 横幅 + 4 栏产品/公司/法务网格 + 底部法律栏 StatusPill。',
      ja: 'CTA バンド + 4列グリッド + リーガルバー StatusPill。',
      ko: 'CTA 배너 + 4열 그리드 + 하단 법적 바 StatusPill.',
      es: 'Banda CTA + cuadrícula de 4 columnas + StatusPill en barra legal.',
    },
  },
  {
    id: 'dev-platform-docs',
    label: {
      en: 'Dev Platform & Docs',
      vi: 'Nền Tảng Dev & Docs',
      zh: '开发者文档型',
      ja: '開発者ドキュメント型',
      ko: '개발자 문서형',
      es: 'Plataforma Dev & Docs',
    },
    columns: 4,
    note: {
      en: 'SDK install bar + MCP/Registry links + collapsible $ tree sitemap.',
      vi: 'Thanh cài đặt SDK + liên kết MCP/Registry + cây thư mục $ tree.',
      zh: 'SDK 安装栏 + MCP/Registry 链接 + 可折叠 $ tree 站点地图。',
      ja: 'SDK インストールバー + MCP/Registry リンク + $ tree サイトマップ。',
      ko: 'SDK 설치 바 + MCP/Registry 링크 + 접이식 $ tree 사이트맵.',
      es: 'Barra de instalación SDK + enlaces MCP/Registry + árbol $ tree.',
    },
  },
  {
    id: 'editorial-monolith',
    label: {
      en: 'Editorial Monolith',
      vi: 'Editorial Monolith',
      zh: '编辑部巨型字标',
      ja: 'エディトリアル・モノリス',
      ko: '에디토리얼 모노리스',
      es: 'Monolito Editorial',
    },
    columns: 4,
    note: {
      en: 'Full-bleed cinematic wordmark + 4-column utility grid + StatusPill.',
      vi: 'Wordmark toàn chiều ngang + lưới 4 cột tiện ích + StatusPill.',
      zh: '全宽电影级字标 + 4 栏工具网格 + StatusPill。',
      ja: '全幅シネマティックワードマーク + 4列グリッド + StatusPill。',
      ko: '전체 폭 워드마크 + 4열 유틸리티 그리드 + StatusPill.',
      es: 'Wordmark de ancho completo + cuadrícula 4 columnas + StatusPill.',
    },
  },
  {
    id: 'minimal-app-utility',
    label: {
      en: 'Minimal App Utility',
      vi: 'Ứng Dụng Tối Giản',
      zh: '极简应用工具栏',
      ja: 'ミニマルアプリ',
      ko: '미니멀 앱 유틸리티',
      es: 'Utilidad Mínima',
    },
    columns: 1,
    note: {
      en: 'Single-row compact bar for focused workspaces and authenticated apps.',
      vi: 'Thanh đơn gọn nhẹ cho ứng dụng làm việc tập trung.',
      zh: '单行紧凑底栏，适合专注型工作区与已登录应用。',
      ja: '集中型ワークスペース向けの単一行コンパクトバー。',
      ko: '집중형 워크스페이스를 위한 단일 행 컴팩트 바.',
      es: 'Barra compacta de una sola fila para espacios de trabajo.',
    },
  },
  {
    id: 'commerce-trust',
    label: {
      en: 'Commerce Trust',
      vi: 'Thương Mại Tin Cậy',
      zh: '电商信任底栏',
      ja: 'コマース・トラスト',
      ko: '커머스 신뢰형',
      es: 'Comercio y Confianza',
    },
    columns: 3,
    note: {
      en: 'Support hours, shipping/returns SLA, and verified payment badges.',
      vi: 'Giờ hỗ trợ, chính sách đổi trả và huy hiệu thanh toán an toàn.',
      zh: '客服时间、退换货 SLA 与受信任支付标识。',
      ja: 'サポート時間、配送/返品 SLA、決済バッジ。',
      ko: '지원 시간, 배송/반품 SLA 및 결제 배지.',
      es: 'Horario de soporte, SLA de envíos/devoluciones y pagos.',
    },
  },
];

const LABELS: Record<
  Locale,
  {
    archetypeTitle: string;
    probeHint: string;
    nominal: string;
    refresh: string;
  }
> = {
  en: {
    archetypeTitle: 'Footer Archetype',
    probeHint: 'Single-mount StatusPill (no setInterval polling)',
    nominal: 'Operational',
    refresh: 'Refresh probe',
  },
  vi: {
    archetypeTitle: 'Kiến Trúc Footer',
    probeHint: 'StatusPill chỉ probe 1 lần khi mount (không setInterval)',
    nominal: 'Hoạt động ổn định',
    refresh: 'Kiểm tra lại',
  },
  zh: {
    archetypeTitle: '页脚架构原型',
    probeHint: '单次挂载 StatusPill（无 setInterval 轮询）',
    nominal: '运行正常',
    refresh: '刷新探测',
  },
  ja: {
    archetypeTitle: 'フッターアーキタイプ',
    probeHint: '単一マウント StatusPill（setInterval ポーリングなし）',
    nominal: '正常稼働',
    refresh: '再計測',
  },
  ko: {
    archetypeTitle: '푸터 아키타입',
    probeHint: '단일 마운트 StatusPill (setInterval 폴링 없음)',
    nominal: '정상 작동',
    refresh: '상태 새로고침',
  },
  es: {
    archetypeTitle: 'Arquetipo de Footer',
    probeHint: 'StatusPill de montaje único (sin sondeo setInterval)',
    nominal: 'Operacional',
    refresh: 'Actualizar sonda',
  },
};

export function FooterArchitecturesDemo() {
  const { locale } = useI18n();
  const [selected, setSelected] = useState<FooterArchetype>('editorial-monolith');
  const [latency, setLatency] = useState(14);
  const copy = LABELS[locale];
  const current = ARCHETYPES.find((a) => a.id === selected) ?? ARCHETYPES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={copy.archetypeTitle}>
        {ARCHETYPES.map((arch) => {
          const active = arch.id === selected;
          return (
            <button
              key={arch.id}
              type="button"
              onClick={() => setSelected(arch.id)}
              aria-pressed={active}
              className={`inline-flex min-h-11 touch-manipulation items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'brand-gradient-surface border-transparent text-[var(--on-brand-gradient)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {arch.label[locale]}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 space-y-4">
        <p className="text-xs text-[var(--text-muted)]">{current.note[locale]}</p>

        <div
          className={`grid gap-3 ${
            current.columns === 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : current.columns === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-1'
          }`}
        >
          {Array.from({ length: current.columns }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 space-y-1.5"
            >
              <div className="h-2.5 w-16 rounded bg-[var(--surface-muted)]" />
              <div className="h-2 w-24 rounded bg-[var(--surface-muted)]/70" />
              <div className="h-2 w-20 rounded bg-[var(--surface-muted)]/70" />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{copy.probeHint}</span>
          <div className="flex items-center gap-2">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="text-[var(--text-primary)]">{copy.nominal}</span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">{latency}ms</span>
            </span>
            <button
              type="button"
              onClick={() => setLatency(Math.floor(9 + Math.random() * 19))}
              aria-label={copy.refresh}
              title={copy.refresh}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
