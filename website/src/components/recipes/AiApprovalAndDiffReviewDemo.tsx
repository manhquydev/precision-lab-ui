import { useCallback, useId, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Columns2,
  FileDiff,
  MessageSquarePlus,
  RotateCcw,
  Rows2,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

type RiskLevel = 'standard' | 'elevated' | 'destructive';
type DiffViewMode = 'unified' | 'split';
type ProposalDecision = 'pending' | 'approved' | 'rejected' | 'revision';

interface DiffLine {
  id: string;
  type: 'context' | 'add' | 'remove';
  oldLine?: number;
  newLine?: number;
  content: string;
}

const DEMO_LINES: DiffLine[] = [
  { id: 'l1', type: 'context', oldLine: 41, newLine: 41, content: 'export async function rotateEdgeSigningKey(tenantId: string) {' },
  { id: 'l2', type: 'remove', oldLine: 42, content: '  const ttlSeconds = 86400 * 30;' },
  { id: 'l3', type: 'add', newLine: 42, content: '  const ttlSeconds = 86400 * 7; // Enforce 7-day rotation' },
  { id: 'l4', type: 'add', newLine: 43, content: '  await auditLog.record({ action: "key.rotate", tenantId });' },
  { id: 'l5', type: 'context', oldLine: 43, newLine: 44, content: '  return issueTokenPair(tenantId, ttlSeconds);' },
  { id: 'l6', type: 'context', oldLine: 44, newLine: 45, content: '}' },
];

const DEMO_COPY: Record<
  Locale,
  {
    title: string;
    summary: string;
    unified: string;
    split: string;
    before: string;
    after: string;
    added: string;
    removed: string;
    noteLabel: string;
    notePlaceholder: string;
    approve: string;
    reject: string;
    revise: string;
    undo: string;
    shortcutHint: string;
    riskLabels: Record<RiskLevel, string>;
    decisionMessages: Record<Exclude<ProposalDecision, 'pending'>, string>;
  }
> = {
  en: {
    title: 'Shorten edge signing key TTL and emit audit event',
    summary: 'Reduces signing key lifetime from 30 days to 7 days and records an audit trail entry.',
    unified: 'Unified',
    split: 'Split',
    before: 'Before',
    after: 'After',
    added: 'added',
    removed: 'removed',
    noteLabel: 'Revision note (optional)',
    notePlaceholder: 'Add guidance before requesting a revision...',
    approve: 'Approve',
    reject: 'Reject',
    revise: 'Request revision',
    undo: 'Undo',
    shortcutHint: 'Shortcuts: A approve, R reject, E revise (input-safe)',
    riskLabels: { standard: 'Standard risk', elevated: 'Elevated risk', destructive: 'Destructive' },
    decisionMessages: {
      approved: 'Proposal approved and queued for execution.',
      rejected: 'Proposal rejected. No changes were applied.',
      revision: 'Revision requested with reviewer feedback.',
    },
  },
  vi: {
    title: 'Rút ngắn TTL khóa ký edge và ghi nhật ký kiểm toán',
    summary: 'Giảm thời hạn khóa ký từ 30 ngày xuống 7 ngày và ghi lại sự kiện auditLog.',
    unified: 'Gộp dòng',
    split: 'Tách đôi',
    before: 'Trước',
    after: 'Sau',
    added: 'thêm',
    removed: 'xóa',
    noteLabel: 'Ghi chú chỉnh sửa (tùy chọn)',
    notePlaceholder: 'Nhập hướng dẫn trước khi yêu cầu AI sửa lại...',
    approve: 'Phê duyệt',
    reject: 'Từ chối',
    revise: 'Yêu cầu sửa',
    undo: 'Hoàn tác',
    shortcutHint: 'Phím tắt: A duyệt, R từ chối, E yêu cầu sửa (an toàn ô nhập)',
    riskLabels: { standard: 'Rủi ro thấp', elevated: 'Rủi ro trung bình', destructive: 'Thay đổi phá hủy' },
    decisionMessages: {
      approved: 'Đã phê duyệt đề xuất và đưa vào hàng đợi thực thi.',
      rejected: 'Đã từ chối đề xuất. Không có thay đổi nào được áp dụng.',
      revision: 'Đã gửi yêu cầu chỉnh sửa kèm ghi chú người duyệt.',
    },
  },
  zh: {
    title: '缩短边缘签名密钥 TTL 并记录审计事件',
    summary: '将签名密钥有效期从 30 天缩短至 7 天，并写入结构化审计日志。',
    unified: '统一视图',
    split: '分栏对比',
    before: '修改前',
    after: '修改后',
    added: '新增',
    removed: '删除',
    noteLabel: '修订说明（可选）',
    notePlaceholder: '在请求修订前补充说明...',
    approve: '批准',
    reject: '拒绝',
    revise: '请求修订',
    undo: '撤销',
    shortcutHint: '快捷键：A 批准，R 拒绝，E 修订（输入框内自动屏蔽）',
    riskLabels: { standard: '标准风险', elevated: '较高风险', destructive: '破坏性变更' },
    decisionMessages: {
      approved: '提案已批准并加入执行队列。',
      rejected: '提案已拒绝，未应用任何更改。',
      revision: '已附带评审意见请求修订。',
    },
  },
  ja: {
    title: 'エッジ署名キーの TTL 短縮と監査イベント記録',
    summary: '署名キーの有効期限を 30 日から 7 日へ短縮し、監査ログを記録します。',
    unified: '統合',
    split: '分割',
    before: '変更前',
    after: '変更後',
    added: '追加',
    removed: '削除',
    noteLabel: '修正メモ（任意）',
    notePlaceholder: '再提案を求める前に指示を入力...',
    approve: '承認',
    reject: '却下',
    revise: '修正依頼',
    undo: '元に戻す',
    shortcutHint: 'ショートカット: A 承認, R 却下, E 修正（入力中は無効）',
    riskLabels: { standard: '標準リスク', elevated: '中リスク', destructive: '破壊的変更' },
    decisionMessages: {
      approved: '提案が承認され、実行キューに追加されました。',
      rejected: '提案は却下されました。変更は適用されていません。',
      revision: 'レビューコメント付きで修正を依頼しました。',
    },
  },
  ko: {
    title: '에지 서명 키 TTL 단축 및 감사 이벤트 기록',
    summary: '서명 키 수명을 30일에서 7일로 줄이고 구조화된 감사 로그를 남깁니다.',
    unified: '통합 보기',
    split: '분할 보기',
    before: '변경 전',
    after: '변경 후',
    added: '추가',
    removed: '삭제',
    noteLabel: '수정 메모 (선택 사항)',
    notePlaceholder: '수정 요청 전 안내 사항을 입력하세요...',
    approve: '승인',
    reject: '거절',
    revise: '수정 요청',
    undo: '실행 취소',
    shortcutHint: '단축키: A 승인, R 거절, E 수정 요청 (입력 중 비활성)',
    riskLabels: { standard: '표준 위험', elevated: '주의 필요', destructive: '파괴적 변경' },
    decisionMessages: {
      approved: '제안이 승인되어 실행 대기열에 등록되었습니다.',
      rejected: '제안이 거절되었습니다. 변경 사항이 적용되지 않았습니다.',
      revision: '검토 의견과 함께 수정을 요청했습니다.',
    },
  },
  es: {
    title: 'Acortar TTL de clave de firma y registrar evento de auditoría',
    summary: 'Reduce la vida útil de la clave de firma de 30 a 7 días y registra una entrada de auditoría.',
    unified: 'Unificado',
    split: 'Dividido',
    before: 'Antes',
    after: 'Después',
    added: 'añadidas',
    removed: 'eliminadas',
    noteLabel: 'Nota de revisión (opcional)',
    notePlaceholder: 'Añade indicaciones antes de solicitar una revisión...',
    approve: 'Aprobar',
    reject: 'Rechazar',
    revise: 'Solicitar revisión',
    undo: 'Deshacer',
    shortcutHint: 'Atajos: A aprobar, R rechazar, E revisar (seguro en inputs)',
    riskLabels: { standard: 'Riesgo estándar', elevated: 'Riesgo elevado', destructive: 'Destructivo' },
    decisionMessages: {
      approved: 'Propuesta aprobada y en cola de ejecución.',
      rejected: 'Propuesta rechazada. No se aplicaron cambios.',
      revision: 'Revisión solicitada con comentarios.',
    },
  },
};

export function AiApprovalAndDiffReviewDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const noteId = useId();
  const [viewMode, setViewMode] = useState<DiffViewMode>('unified');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('elevated');
  const [decision, setDecision] = useState<ProposalDecision>('pending');
  const [note, setNote] = useState('');

  const handleNoteKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      setDecision('revision');
    }
  }, []);

  const additions = DEMO_LINES.filter((l) => l.type === 'add').length;
  const deletions = DEMO_LINES.filter((l) => l.type === 'remove').length;

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Risk preset">
        {(['standard', 'elevated', 'destructive'] as RiskLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={riskLevel === level}
            onClick={() => setRiskLevel(level)}
            className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              riskLevel === level
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
            }`}
          >
            {level === 'destructive' ? (
              <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : level === 'elevated' ? (
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{copy.riskLabels[level]}</span>
          </button>
        ))}
      </div>

      <section
        data-slot="ai-approval-and-diff-review"
        data-state={decision}
        className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                <FileDiff className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>security-patch-agent</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)]">
                <span>{copy.riskLabels[riskLevel]}</span>
              </span>
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{copy.title}</h3>
            <p className="text-sm text-[var(--text-muted)]">{copy.summary}</p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1" role="group" aria-label="Diff view mode">
            <button
              type="button"
              aria-pressed={viewMode === 'unified'}
              onClick={() => setViewMode('unified')}
              className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                viewMode === 'unified'
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Rows2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.unified}</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'split'}
              onClick={() => setViewMode('split')}
              className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                viewMode === 'split'
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.split}</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2 font-mono text-xs text-[var(--text-muted)]">
            <span className="truncate">src/server/auth/signing-keys.ts</span>
            <div className="flex items-center gap-3 tabular-nums">
              <span>+{additions} {copy.added}</span>
              <span>-{deletions} {copy.removed}</span>
            </div>
          </div>

          {viewMode === 'unified' ? (
            <div className="overflow-x-auto font-mono text-xs">
              {DEMO_LINES.map((line) => (
                <div
                  key={line.id}
                  className={`flex min-w-max items-stretch px-3 py-1 ${
                    line.type === 'add'
                      ? 'border-l-2 border-l-[var(--brand-primary)] bg-[var(--surface-elevated)] font-medium'
                      : line.type === 'remove'
                        ? 'border-l-2 border-l-[var(--text-muted)] text-[var(--text-muted)] line-through'
                        : ''
                  }`}
                >
                  <span className="w-7 shrink-0 tabular-nums text-[var(--text-muted)]">{line.oldLine ?? ''}</span>
                  <span className="w-7 shrink-0 tabular-nums text-[var(--text-muted)]">{line.newLine ?? ''}</span>
                  <span className="w-5 shrink-0 font-semibold" aria-hidden="true">
                    {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                  </span>
                  <span className="sr-only">{line.type === 'add' ? 'Added: ' : line.type === 'remove' ? 'Removed: ' : 'Context: '}</span>
                  <code className="whitespace-pre">{line.content}</code>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-x-auto font-mono text-xs md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="min-w-0">
                <div className="border-b border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)]">{copy.before}</div>
                {DEMO_LINES.filter((l) => l.type !== 'add').map((line) => (
                  <div key={`${line.id}-old`} className={`flex min-w-0 px-3 py-1 ${line.type === 'remove' ? 'text-[var(--text-muted)] line-through' : ''}`}>
                    <span className="w-7 shrink-0 tabular-nums text-[var(--text-muted)]">{line.oldLine ?? ''}</span>
                    <span className="w-5 shrink-0" aria-hidden="true">{line.type === 'remove' ? '-' : ' '}</span>
                    <code className="whitespace-pre">{line.content}</code>
                  </div>
                ))}
              </div>
              <div className="min-w-0">
                <div className="border-b border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)]">{copy.after}</div>
                {DEMO_LINES.filter((l) => l.type !== 'remove').map((line) => (
                  <div key={`${line.id}-new`} className={`flex min-w-0 px-3 py-1 ${line.type === 'add' ? 'bg-[var(--surface-elevated)] font-medium' : ''}`}>
                    <span className="w-7 shrink-0 tabular-nums text-[var(--text-muted)]">{line.newLine ?? ''}</span>
                    <span className="w-5 shrink-0" aria-hidden="true">{line.type === 'add' ? '+' : ' '}</span>
                    <code className="whitespace-pre">{line.content}</code>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {decision !== 'pending' && (
          <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2.5">
            <span className="text-sm font-medium">{copy.decisionMessages[decision]}</span>
            <button
              type="button"
              onClick={() => setDecision('pending')}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.undo}</span>
            </button>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor={noteId} className="block text-xs font-medium text-[var(--text-muted)]">
            {copy.noteLabel}
          </label>
          <input
            id={noteId}
            type="text"
            autoComplete="off"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={handleNoteKeyDown}
            placeholder={copy.notePlaceholder}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[var(--text-muted)]">{copy.shortcutHint}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDecision('rejected')}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.reject}</span>
            </button>
            <button
              type="button"
              onClick={() => setDecision('revision')}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.revise}</span>
            </button>
            <button
              type="button"
              onClick={() => setDecision('approved')}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.approve}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
