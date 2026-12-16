import { useState } from 'react';
import { Calendar, Check, QrCode, ShieldCheck } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    monthly: string;
    annual: string;
    saveBadge: string;
    recommended: string;
    perSeat: string;
    bookingTitle: string;
    confirmBtn: string;
    confirmedBtn: string;
    trustVietqr: string;
    trustFee: string;
  }
> = {
  en: {
    monthly: 'Monthly',
    annual: 'Annual',
    saveBadge: 'Save 20%',
    recommended: 'Recommended',
    perSeat: '/ seat / mo',
    bookingTitle: 'Reserve architecture review',
    confirmBtn: 'Confirm & generate VietQR',
    confirmedBtn: 'Reservation locked (demo)',
    trustVietqr: 'VietQR 24/7 instant bank settlement',
    trustFee: 'Instant lock & zero hidden fees',
  },
  vi: {
    monthly: 'Hàng tháng',
    annual: 'Hàng năm',
    saveBadge: 'Tiết kiệm 20%',
    recommended: 'Khuyên dùng',
    perSeat: '/ chỗ / tháng',
    bookingTitle: 'Đặt lịch rà soát kiến trúc',
    confirmBtn: 'Xác nhận & tạo mã VietQR',
    confirmedBtn: 'Đã giữ lịch (mẫu)',
    trustVietqr: 'Thanh toán VietQR 24/7 tức thì',
    trustFee: 'Giữ chỗ ngay, không phí ẩn',
  },
  zh: {
    monthly: '按月',
    annual: '按年',
    saveBadge: '省 20%',
    recommended: '推荐方案',
    perSeat: '/ 席位 / 月',
    bookingTitle: '预约架构评审',
    confirmBtn: '确认并生成 VietQR',
    confirmedBtn: '已锁定预约（演示）',
    trustVietqr: 'VietQR 24/7 即时银行结算',
    trustFee: '即时锁定且无隐藏费用',
  },
  ja: {
    monthly: '月払い',
    annual: '年払い',
    saveBadge: '20% OFF',
    recommended: '推奨',
    perSeat: '/ 席 / 月',
    bookingTitle: 'アーキテクチャレビュー予約',
    confirmBtn: '確定して VietQR を生成',
    confirmedBtn: '予約を確定しました（デモ）',
    trustVietqr: 'VietQR 24時間即時決済対応',
    trustFee: '即時予約・追加手数料なし',
  },
  ko: {
    monthly: '월간',
    annual: '연간',
    saveBadge: '20% 할인',
    recommended: '추천',
    perSeat: '/ 좌석 / 월',
    bookingTitle: '아키텍처 리뷰 예약',
    confirmBtn: '확인 및 VietQR 생성',
    confirmedBtn: '예약 확정됨 (데모)',
    trustVietqr: 'VietQR 24/7 즉시 은행 정산',
    trustFee: '즉시 확정 · 숨겨진 수수료 없음',
  },
  es: {
    monthly: 'Mensual',
    annual: 'Anual',
    saveBadge: 'Ahorra 20%',
    recommended: 'Recomendado',
    perSeat: '/ puesto / mes',
    bookingTitle: 'Reservar revisión de arquitectura',
    confirmBtn: 'Confirmar y generar VietQR',
    confirmedBtn: 'Reserva confirmada (demo)',
    trustVietqr: 'Liquidación bancaria VietQR 24/7',
    trustFee: 'Bloqueo instantáneo sin cargos ocultos',
  },
};

export function PricingAndBookingTrustDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const [interval, setInterval] = useState<'monthly' | 'annual'>('annual');
  const [selectedTier, setSelectedTier] = useState('pro');
  const [selectedSlot, setSelectedSlot] = useState('11:00');
  const [confirmed, setConfirmed] = useState(false);

  const tiers = [
    { id: 'starter', name: 'Starter', price: interval === 'annual' ? 15 : 19, recommended: false },
    { id: 'pro', name: 'Studio Pro', price: interval === 'annual' ? 39 : 49, recommended: true },
    { id: 'enterprise', name: 'Enterprise', price: interval === 'annual' ? 119 : 149, recommended: false },
  ];

  const slots = ['09:30', '11:00', '14:30', '16:00'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={interval === 'monthly'}
            onClick={() => setInterval('monthly')}
            className={`min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
              interval === 'monthly'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {copy.monthly}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={interval === 'annual'}
            onClick={() => setInterval('annual')}
            className={`inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
              interval === 'annual'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>{copy.annual}</span>
            <span className="rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ring-1 ring-current/30">
              {copy.saveBadge}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.15fr_1fr]">
        {tiers.map((tier) => {
          const active = selectedTier === tier.id;
          return (
            <article
              key={tier.id}
              className={`min-w-0 flex flex-col justify-between rounded-xl border p-4 ${
                tier.recommended
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{tier.name}</h3>
                  {tier.recommended && (
                    <span className="rounded-full bg-[var(--brand-primary)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--brand-foreground)]">
                      {copy.recommended}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    ${tier.price}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {copy.perSeat}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTier(tier.id)}
                className={`mt-4 inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  tier.recommended
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />}
                <span>{tier.name}</span>
              </button>
            </article>
          );
        })}
      </div>

      <section className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{copy.bookingTitle}</h3>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {slots.map((slot) => {
            const active = selectedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedSlot(slot);
                  setConfirmed(false);
                }}
                className={`min-h-11 touch-manipulation rounded-lg border px-3 font-mono text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2.5 text-xs">
          <span className="text-[var(--text-muted)]">Thu, Dec 18 · {selectedSlot}</span>
          <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            1,500,000 VND
          </span>
        </div>

        <button
          type="button"
          onClick={() => setConfirmed(true)}
          className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          {confirmed ? copy.confirmedBtn : copy.confirmBtn}
        </button>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.trustVietqr}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.trustFee}</span>
          </span>
        </footer>
      </section>
    </div>
  );
}
