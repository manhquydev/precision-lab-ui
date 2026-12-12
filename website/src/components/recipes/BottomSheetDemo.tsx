import { useEffect, useId, useRef, useState } from 'react';
import { PanelBottomOpen, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    openLabel: string;
    hint: string;
    title: string;
    description: string;
    noteLabel: string;
    notePlaceholder: string;
    cancel: string;
    apply: string;
    lastSaved: string;
    closeLabel: string;
  }
> = {
  en: {
    openLabel: 'Open Bottom Sheet',
    hint: 'Native <dialog closedby="any"> · max-h-[85dvh] · visualViewport keyboard-aware',
    title: 'Deploy Configuration',
    description: 'Resize-safe sheet with overscroll-contain and safe-area-inset-bottom footer.',
    noteLabel: 'Release Tag',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: 'Cancel',
    apply: 'Apply Tag',
    lastSaved: 'Saved tag:',
    closeLabel: 'Close sheet',
  },
  vi: {
    openLabel: 'Mở Bottom Sheet',
    hint: 'Thẻ <dialog closedby="any"> · max-h-[85dvh] · tự đệm bàn phím visualViewport',
    title: 'Cấu Hình Phát Hành',
    description: 'Ngăn cuộn nền với overscroll-contain và chân trang safe-area-inset-bottom.',
    noteLabel: 'Nhãn Phát Hành',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: 'Hủy',
    apply: 'Áp dụng',
    lastSaved: 'Đã lưu:',
    closeLabel: 'Đóng bảng',
  },
  zh: {
    openLabel: '打开底部表单',
    hint: '原生 <dialog closedby="any"> · max-h-[85dvh] · visualViewport 键盘避让',
    title: '发布配置',
    description: '支持 overscroll-contain 与底部安全区边距的响应式抽屉。',
    noteLabel: '发布标签',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: '取消',
    apply: '应用标签',
    lastSaved: '已保存：',
    closeLabel: '关闭面板',
  },
  ja: {
    openLabel: 'ボトムシートを開く',
    hint: 'ネイティブ <dialog closedby="any"> · max-h-[85dvh] · visualViewport 対応',
    title: 'デプロイ設定',
    description: 'overscroll-contain と safe-area-inset-bottom フッターを備えたシート。',
    noteLabel: 'リリースタグ',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: 'キャンセル',
    apply: '適用',
    lastSaved: '保存済み:',
    closeLabel: 'シートを閉じる',
  },
  ko: {
    openLabel: '바텀 시트 열기',
    hint: '네이티브 <dialog closedby="any"> · max-h-[85dvh] · visualViewport 키보드 대응',
    title: '배포 구성',
    description: 'overscroll-contain 및 safe-area-inset-bottom 푸터를 갖춘 시트입니다.',
    noteLabel: '릴리스 태그',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: '취소',
    apply: '적용',
    lastSaved: '저장됨:',
    closeLabel: '시트 닫기',
  },
  es: {
    openLabel: 'Abrir Hoja Inferior',
    hint: '<dialog closedby="any"> nativo · max-h-[85dvh] · adaptable con visualViewport',
    title: 'Configuración de Despliegue',
    description: 'Hoja móvil con overscroll-contain y pie safe-area-inset-bottom.',
    noteLabel: 'Etiqueta de Versión',
    notePlaceholder: 'v5.0.0-rc1',
    cancel: 'Cancelar',
    apply: 'Aplicar',
    lastSaved: 'Guardado:',
    closeLabel: 'Cerrar hoja',
  },
};

export function BottomSheetDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const inputId = useId();

  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState('v5.0.0');
  const [savedTag, setSavedTag] = useState('v5.0.0');
  const [keyboardInset, setKeyboardInset] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.visualViewport) {
      setKeyboardInset(0);
      return;
    }
    const vv = window.visualViewport;
    const sync = () => {
      setKeyboardInset(Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop))));
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, [open]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 motion-reduce:transition-none"
      >
        <PanelBottomOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>{copy.openLabel}</span>
      </button>

      <span className="font-mono text-xs text-[var(--text-muted)]">
        {copy.lastSaved} <strong className="text-[var(--text-primary)]">{savedTag}</strong>
      </span>
      <span className="font-mono text-[11px] text-[var(--text-muted)]">{copy.hint}</span>

      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClose={() => setOpen(false)}
        onPointerDown={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        style={{ paddingBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overscroll-contain bg-transparent p-0 text-[var(--text-primary)] backdrop:bg-black/60"
      >
        <div
          className="flex min-h-[100dvh] w-full items-end justify-center sm:items-center sm:p-4"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-lg sm:rounded-2xl">
            <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-[var(--border-hairline)]" />
            </div>

            <header className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
              <div className="min-w-0">
                <h3 id={titleId} className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                  {copy.title}
                </h3>
                <p id={descId} className="mt-1 text-xs text-[var(--text-muted)]">
                  {copy.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.closeLabel}
                className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </header>

            <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]">
                {copy.noteLabel}
              </label>
              <input
                id={inputId}
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault();
                    setSavedTag(tag.trim() || 'v5.0.0');
                    setOpen(false);
                  }
                }}
                placeholder={copy.notePlaceholder}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none md:text-sm"
              />
            </div>

            <footer className="safe-bottom flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-5 py-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSavedTag(tag.trim() || 'v5.0.0');
                  setOpen(false);
                }}
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-foreground)] hover:opacity-90"
              >
                {copy.apply}
              </button>
            </footer>
          </div>
        </div>
      </dialog>
    </div>
  );
}
