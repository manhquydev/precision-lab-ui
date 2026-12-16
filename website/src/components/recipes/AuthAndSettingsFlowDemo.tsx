import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    signInEyebrow: string;
    signInTitle: string;
    emailLabel: string;
    passwordLabel: string;
    showPw: string;
    hidePw: string;
    signInBtn: string;
    passkeyBtn: string;
    magicBtn: string;
    invalidCreds: string;
    otpTitle: string;
    otpHint: string;
    otpVerify: string;
    otpVerified: string;
    apiEyebrow: string;
    apiTitle: string;
    copyBtn: string;
    copiedBtn: string;
    rotateBtn: string;
    profileLabel: string;
    saveBtn: string;
    savedBtn: string;
  }
> = {
  en: {
    signInEyebrow: 'Authentication Flow',
    signInTitle: 'Sign in with password or Passkey',
    emailLabel: 'Work email',
    passwordLabel: 'Password',
    showPw: 'Show password',
    hidePw: 'Hide password',
    signInBtn: 'Continue',
    passkeyBtn: 'Passkey',
    magicBtn: 'Magic link',
    invalidCreds: 'Enter a valid email and at least 8 characters to continue.',
    otpTitle: '6-digit verification',
    otpHint: 'Numeric inputMode + one-time-code',
    otpVerify: 'Verify',
    otpVerified: 'Verified',
    apiEyebrow: 'Account & API Key',
    apiTitle: 'Masked credential & profile',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    rotateBtn: 'Rotate',
    profileLabel: 'Workspace name',
    saveBtn: 'Save',
    savedBtn: 'Saved',
  },
  vi: {
    signInEyebrow: 'Luồng Xác Thực',
    signInTitle: 'Đăng nhập bằng mật khẩu hoặc Passkey',
    emailLabel: 'Email công việc',
    passwordLabel: 'Mật khẩu',
    showPw: 'Hiện mật khẩu',
    hidePw: 'Ẩn mật khẩu',
    signInBtn: 'Tiếp tục',
    passkeyBtn: 'Passkey',
    magicBtn: 'Liên kết nhanh',
    invalidCreds: 'Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 8 ký tự.',
    otpTitle: 'Xác minh 6 chữ số',
    otpHint: 'inputMode="numeric" + one-time-code',
    otpVerify: 'Xác nhận',
    otpVerified: 'Đã xác minh',
    apiEyebrow: 'Tài Khoản & Khóa API',
    apiTitle: 'Khóa bảo mật & hồ sơ',
    copyBtn: 'Sao chép',
    copiedBtn: 'Đã chép',
    rotateBtn: 'Xoay khóa',
    profileLabel: 'Tên không gian',
    saveBtn: 'Lưu',
    savedBtn: 'Đã lưu',
  },
  zh: {
    signInEyebrow: '认证流程',
    signInTitle: '使用密码或通行密钥登录',
    emailLabel: '工作邮箱',
    passwordLabel: '密码',
    showPw: '显示密码',
    hidePw: '隐藏密码',
    signInBtn: '继续',
    passkeyBtn: '通行密钥',
    magicBtn: '魔法链接',
    invalidCreds: '请输入有效邮箱和至少 8 位密码。',
    otpTitle: '6 位验证码',
    otpHint: 'numeric 输入模式 + one-time-code',
    otpVerify: '验证',
    otpVerified: '已验证',
    apiEyebrow: '账户与 API 密钥',
    apiTitle: '脱敏密钥与资料',
    copyBtn: '复制',
    copiedBtn: '已复制',
    rotateBtn: '轮换',
    profileLabel: '工作区名称',
    saveBtn: '保存',
    savedBtn: '已保存',
  },
  ja: {
    signInEyebrow: '認証フロー',
    signInTitle: 'パスワードまたはパスキーでサインイン',
    emailLabel: '仕事用メール',
    passwordLabel: 'パスワード',
    showPw: 'パスワードを表示',
    hidePw: 'パスワードを隠す',
    signInBtn: '続行',
    passkeyBtn: 'パスキー',
    magicBtn: 'マジックリンク',
    invalidCreds: '有効なメールと8文字以上のパスワードを入力してください。',
    otpTitle: '6桁認証コード',
    otpHint: 'numeric 入力 + one-time-code',
    otpVerify: '認証',
    otpVerified: '認証済み',
    apiEyebrow: 'アカウントと API キー',
    apiTitle: 'マスク済みキーとプロフィール',
    copyBtn: 'コピー',
    copiedBtn: 'コピー済み',
    rotateBtn: 'ローテート',
    profileLabel: 'ワークスペース名',
    saveBtn: '保存',
    savedBtn: '保存済み',
  },
  ko: {
    signInEyebrow: '인증 흐름',
    signInTitle: '비밀번호 또는 패스키로 로그인',
    emailLabel: '업무용 이메일',
    passwordLabel: '비밀번호',
    showPw: '비밀번호 표시',
    hidePw: '비밀번호 숨기기',
    signInBtn: '계속',
    passkeyBtn: '패스키',
    magicBtn: '매직 링크',
    invalidCreds: '유효한 이메일과 8자 이상의 비밀번호를 입력하세요.',
    otpTitle: '6자리 인증 코드',
    otpHint: 'numeric 입력 + one-time-code',
    otpVerify: '확인',
    otpVerified: '확인됨',
    apiEyebrow: '계정 및 API 키',
    apiTitle: '마스킹된 키 및 프로필',
    copyBtn: '복사',
    copiedBtn: '복사됨',
    rotateBtn: '회전',
    profileLabel: '워크스페이스 이름',
    saveBtn: '저장',
    savedBtn: '저장됨',
  },
  es: {
    signInEyebrow: 'Flujo de Autenticación',
    signInTitle: 'Inicia sesión con contraseña o Passkey',
    emailLabel: 'Correo laboral',
    passwordLabel: 'Contraseña',
    showPw: 'Mostrar contraseña',
    hidePw: 'Ocultar contraseña',
    signInBtn: 'Continuar',
    passkeyBtn: 'Passkey',
    magicBtn: 'Enlace mágico',
    invalidCreds: 'Ingresa un correo válido y al menos 8 caracteres.',
    otpTitle: 'Verificación de 6 dígitos',
    otpHint: 'inputMode="numeric" + one-time-code',
    otpVerify: 'Verificar',
    otpVerified: 'Verificado',
    apiEyebrow: 'Cuenta y Clave API',
    apiTitle: 'Clave enmascarada y perfil',
    copyBtn: 'Copiar',
    copiedBtn: 'Copiado',
    rotateBtn: 'Rotar',
    profileLabel: 'Nombre del espacio',
    saveBtn: 'Guardar',
    savedBtn: 'Guardado',
  },
};

export function AuthAndSettingsFlowDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const emailId = useId();
  const pwId = useId();
  const errId = useId();
  const otpId = useId();
  const profileId = useId();

  const [email, setEmail] = useState('ops@precision-lab.dev');
  const [password, setPassword] = useState('demo-pass-123');
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState('');
  const [otp, setOtp] = useState('482910');
  const [otpVerified, setOtpVerified] = useState(false);
  const [keySuffix, setKeySuffix] = useState('8f4a');
  const [copied, setCopied] = useState(false);
  const [profileName, setProfileName] = useState('Precision Ops');
  const [saved, setSaved] = useState(false);

  const handleSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 8) {
      setAuthError(copy.invalidCreds);
      return;
    }
    setAuthError('');
  };

  const handleImeGuard = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) {
      e.preventDefault();
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {copy.signInEyebrow}
        </p>
        <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
          {copy.signInTitle}
        </h3>

        {authError && (
          <div
            id={errId}
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSignIn} className="mt-4 space-y-3">
          <div className="space-y-1">
            <label htmlFor={emailId} className="block text-xs font-medium text-[var(--text-primary)]">
              {copy.emailLabel}
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleImeGuard}
              aria-describedby={authError ? errId : undefined}
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={pwId} className="block text-xs font-medium text-[var(--text-primary)]">
              {copy.passwordLabel}
            </label>
            <div className="relative flex items-center">
              <input
                id={pwId}
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleImeGuard}
                aria-describedby={authError ? errId : undefined}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-3 pr-12 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw((prev) => !prev)}
                aria-label={showPw ? copy.hidePw : copy.showPw}
                aria-pressed={showPw}
                className="absolute right-0 inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-r-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                {showPw ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {copy.signInBtn}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.passkeyBtn}</span>
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.magicBtn}</span>
            </button>
          </div>
        </form>
      </section>

      <div className="min-w-0 space-y-4">
        <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{copy.otpTitle}</h3>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">{copy.otpHint}</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label htmlFor={otpId} className="sr-only">
              {copy.otpTitle}
            </label>
            <input
              id={otpId}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                setOtpVerified(false);
              }}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-center font-mono text-base tracking-[0.25em] tabular-nums text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
            <button
              type="button"
              onClick={() => setOtpVerified(otp.length === 6)}
              className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {otpVerified ? copy.otpVerified : copy.otpVerify}
            </button>
          </div>
        </section>

        <section className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.apiEyebrow}
            </p>
            <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">{copy.apiTitle}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2.5 font-mono text-xs tabular-nums text-[var(--text-primary)]">
              {`plui_live_••••••••••••${keySuffix}`}
            </code>
            <button
              type="button"
              onClick={() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1400);
              }}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{copied ? copy.copiedBtn : copy.copyBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setKeySuffix((prev) => (prev === '8f4a' ? '3c9e' : '8f4a'))}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.rotateBtn}</span>
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={profileId} className="sr-only">
              {copy.profileLabel}
            </label>
            <input
              id={profileId}
              type="text"
              value={profileName}
              onChange={(e) => {
                setProfileName(e.target.value);
                setSaved(false);
              }}
              onKeyDown={handleImeGuard}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
            <button
              type="button"
              onClick={() => setSaved(true)}
              className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {saved ? copy.savedBtn : copy.saveBtn}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
