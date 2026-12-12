import { useId, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    bannerTitle: string;
    bannerBody: string;
    restoreBanner: string;
    dismissBanner: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailHelper: string;
    emailError: string;
    agreeLabel: string;
    radioLegend: string;
    tiers: Array<{ value: string; label: string }>;
    submitLabel: string;
    confirmTrigger: string;
    confirmTitle: string;
    confirmBody: string;
    confirmCancel: string;
    confirmAction: string;
    confirmedStatus: string;
  }
> = {
  en: {
    bannerTitle: 'Strict WCAG 2.2 AA Validation Active',
    bannerBody: 'Inline errors bind via aria-describedby and role="alert" without shifting layout.',
    restoreBanner: 'Show AlertBanner',
    dismissBanner: 'Dismiss banner',
    emailLabel: 'Work Email',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: 'Enter an invalid address and submit to preview accessible error binding.',
    emailError: 'Please enter a valid email address.',
    agreeLabel: 'Enforce strict AA contrast & 44px touch targets',
    radioLegend: 'Deployment Channel',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: 'Local Stdio MCP' },
    ],
    submitLabel: 'Validate Form',
    confirmTrigger: 'Open ConfirmAlertDialog',
    confirmTitle: 'Revoke production API token?',
    confirmBody: 'Native <dialog role="alertdialog"> locks closedby="none" while processing.',
    confirmCancel: 'Cancel',
    confirmAction: 'Revoke Token',
    confirmedStatus: 'Token revoked (demo state).',
  },
  vi: {
    bannerTitle: 'Đang Bật Kiểm Định Nghiêm Ngặt WCAG 2.2 AA',
    bannerBody: 'Lỗi nội tuyến gắn qua aria-describedby và role="alert", không gây xô lệch bố cục.',
    restoreBanner: 'Hiện AlertBanner',
    dismissBanner: 'Đóng thông báo',
    emailLabel: 'Email Công Việc',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: 'Nhập email sai định dạng và gửi để xem liên kết lỗi chuẩn A11y.',
    emailError: 'Vui lòng nhập địa chỉ email hợp lệ.',
    agreeLabel: 'Áp dụng tương phản AA và vùng chạm tối thiểu 44px',
    radioLegend: 'Kênh Triển Khai',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: 'Local Stdio MCP' },
    ],
    submitLabel: 'Kiểm Tra Biểu Mẫu',
    confirmTrigger: 'Mở ConfirmAlertDialog',
    confirmTitle: 'Thu hồi khóa API production?',
    confirmBody: 'Thẻ <dialog role="alertdialog"> khóa closedby="none" trong lúc đang xử lý.',
    confirmCancel: 'Hủy',
    confirmAction: 'Thu hồi khóa',
    confirmedStatus: 'Đã thu hồi khóa (trạng thái mẫu).',
  },
  zh: {
    bannerTitle: '已启用 WCAG 2.2 AA 严格校验',
    bannerBody: '行内错误通过 aria-describedby 与 role="alert" 绑定，零布局偏移。',
    restoreBanner: '显示横幅',
    dismissBanner: '关闭横幅',
    emailLabel: '工作邮箱',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: '输入无效邮箱并提交以预览无障碍错误提示。',
    emailError: '请输入有效的邮箱地址。',
    agreeLabel: '强制开启 AA 对比度与 44px 触控目标',
    radioLegend: '部署渠道',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: '本地 Stdio MCP' },
    ],
    submitLabel: '校验表单',
    confirmTrigger: '打开确认对话框',
    confirmTitle: '吊销生产环境 API 令牌？',
    confirmBody: '原生 <dialog role="alertdialog"> 在处理中锁定 closedby="none"。',
    confirmCancel: '取消',
    confirmAction: '确认吊销',
    confirmedStatus: '令牌已吊销（演示状态）。',
  },
  ja: {
    bannerTitle: 'WCAG 2.2 AA 厳格検証が有効',
    bannerBody: 'インラインエラーは aria-describedby と role="alert" で関連付けられます。',
    restoreBanner: 'バナーを表示',
    dismissBanner: 'バナーを閉じる',
    emailLabel: '業務メールアドレス',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: '不正なメールを入力して送信するとエラー表示を確認できます。',
    emailError: '有効なメールアドレスを入力してください。',
    agreeLabel: 'AA コントラストと 44px タッチターゲットを強制',
    radioLegend: 'デプロイ先',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: 'ローカル Stdio MCP' },
    ],
    submitLabel: 'フォームを検証',
    confirmTrigger: '確認ダイアログを開く',
    confirmTitle: '本番 API トークンを失効させますか？',
    confirmBody: '処理中は <dialog role="alertdialog"> が closedby="none" になります。',
    confirmCancel: 'キャンセル',
    confirmAction: 'トークンを失効',
    confirmedStatus: 'トークンを失効しました（デモ）。',
  },
  ko: {
    bannerTitle: 'WCAG 2.2 AA 엄격 검증 활성화',
    bannerBody: '인라인 오류는 레이아웃 이동 없이 aria-describedby 및 role="alert"로 연결됩니다.',
    restoreBanner: '배너 표시',
    dismissBanner: '배너 닫기',
    emailLabel: '업무용 이메일',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: '잘못된 이메일을 입력하고 제출하여 접근성 오류 바인딩을 확인하세요.',
    emailError: '유효한 이메일 주소를 입력하세요.',
    agreeLabel: 'AA 대비 및 44px 터치 영역 준수',
    radioLegend: '배포 채널',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: '로컬 Stdio MCP' },
    ],
    submitLabel: '폼 검증',
    confirmTrigger: '확인 대화상자 열기',
    confirmTitle: '프로덕션 API 토큰을 폐기할까요?',
    confirmBody: '네이티브 <dialog role="alertdialog">는 처리 중 closedby="none"으로 잠깁니다.',
    confirmCancel: '취소',
    confirmAction: '토큰 폐기',
    confirmedStatus: '토큰이 폐기되었습니다 (데모).',
  },
  es: {
    bannerTitle: 'Validación Estricta WCAG 2.2 AA Activa',
    bannerBody: 'Los errores en línea se vinculan con aria-describedby y role="alert".',
    restoreBanner: 'Mostrar AlertBanner',
    dismissBanner: 'Descartar aviso',
    emailLabel: 'Correo Laboral',
    emailPlaceholder: 'ops@precision-lab.dev',
    emailHelper: 'Ingresa un correo inválido y envía para probar la accesibilidad.',
    emailError: 'Ingresa un correo electrónico válido.',
    agreeLabel: 'Aplicar contraste AA y objetivos táctiles de 44px',
    radioLegend: 'Canal de Despliegue',
    tiers: [
      { value: 'edge', label: 'Cloudflare Workers Edge' },
      { value: 'stdio', label: 'Local Stdio MCP' },
    ],
    submitLabel: 'Validar Formulario',
    confirmTrigger: 'Abrir ConfirmAlertDialog',
    confirmTitle: '¿Revocar token de API de producción?',
    confirmBody: 'El <dialog role="alertdialog"> bloquea closedby="none" durante la carga.',
    confirmCancel: 'Cancelar',
    confirmAction: 'Revocar Token',
    confirmedStatus: 'Token revocado (estado demo).',
  },
};

export function FormValidationKitDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const emailId = useId();
  const helperId = useId();
  const errorId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  const [bannerOpen, setBannerOpen] = useState(true);
  const [email, setEmail] = useState('ops@precision-lab.dev');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [agreed, setAgreed] = useState(true);
  const [channel, setChannel] = useState('edge');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const validate = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(copy.emailError);
      return;
    }
    setEmailError(undefined);
    setStatusMsg('OK');
  };

  const openConfirm = () => {
    setConfirmOpen(true);
    dialogRef.current?.showModal();
  };

  const closeConfirm = () => {
    setConfirmOpen(false);
    dialogRef.current?.close();
  };

  return (
    <div className="space-y-4">
      {bannerOpen ? (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--brand-primary)] bg-[var(--surface-canvas)] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{copy.bannerTitle}</p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{copy.bannerBody}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label={copy.dismissBanner}
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center self-end rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] sm:self-center"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setBannerOpen(true)}
          className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          {copy.restoreBanner}
        </button>
      )}

      <div className="grid gap-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <label htmlFor={emailId} className="block text-xs font-medium text-[var(--text-primary)]">
            {copy.emailLabel}
          </label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(undefined);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                validate();
              }
            }}
            placeholder={copy.emailPlaceholder}
            aria-invalid={emailError ? 'true' : undefined}
            aria-describedby={`${helperId}${emailError ? ` ${errorId}` : ''}`}
            className={`min-h-11 w-full rounded-lg border bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none md:text-sm ${
              emailError
                ? 'border-red-600 dark:border-red-400'
                : 'border-[var(--border-hairline)] focus-visible:border-[var(--brand-primary)]'
            }`}
          />
          <p id={helperId} className="text-xs text-[var(--text-muted)]">
            {copy.emailHelper}
          </p>
          {emailError && (
            <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{emailError}</span>
            </p>
          )}

          <label className="flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 rounded-lg py-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--brand-primary)] ${
                agreed
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-transparent'
              }`}
            >
              {agreed && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
            </span>
            <span className="text-sm font-medium text-[var(--text-primary)]">{copy.agreeLabel}</span>
          </label>
        </div>

        <div className="min-w-0 space-y-3">
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-[var(--text-primary)]">{copy.radioLegend}</legend>
            {copy.tiers.map((tier) => {
              const selected = channel === tier.value;
              return (
                <label
                  key={tier.value}
                  className={`flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 rounded-xl border px-3.5 py-2 transition-colors ${
                    selected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="demo-deploy-channel"
                    value={tier.value}
                    checked={selected}
                    onChange={() => setChannel(tier.value)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--brand-primary)] ${
                      selected ? 'border-[var(--brand-primary)]' : 'border-[var(--border-hairline)]'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-transform motion-reduce:transition-none ${
                        selected ? 'scale-100 bg-[var(--brand-primary)]' : 'scale-0'
                      }`}
                    />
                  </span>
                  <span className="text-sm font-medium text-[var(--text-primary)]">{tier.label}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={validate}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] hover:opacity-90"
            >
              {copy.submitLabel}
            </button>
            <button
              type="button"
              onClick={openConfirm}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-red-600"
            >
              {copy.confirmTrigger}
            </button>
            {statusMsg && (
              <span className="font-mono text-xs text-[var(--text-muted)]">{statusMsg}</span>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        role="alertdialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClose={() => setConfirmOpen(false)}
        onPointerDown={(e) => {
          if (e.target === dialogRef.current) closeConfirm();
        }}
        className="precision-dialog max-h-[85dvh] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] shadow-lg"
      >
        <div className="space-y-4 p-5" data-open={confirmOpen}>
          <div className="space-y-1.5">
            <h3 id={titleId} className="font-site-display text-lg font-semibold text-[var(--text-primary)]">
              {copy.confirmTitle}
            </h3>
            <p id={descId} className="text-sm text-[var(--text-muted)]">
              {copy.confirmBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={closeConfirm}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
            >
              {copy.confirmCancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusMsg(copy.confirmedStatus);
                closeConfirm();
              }}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-red-50 hover:bg-red-800"
            >
              {copy.confirmAction}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
