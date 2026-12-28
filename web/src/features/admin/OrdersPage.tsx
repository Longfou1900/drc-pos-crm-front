import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Loader2, Plus, Search, X } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, ApiError } from '../../shared/api/client';
import { dateTime } from '../../shared/i18n';
import { EmptyState, ErrorState, Spinner } from '../../shared/ui/controls';
import { useAuth } from '../auth/auth-store';

type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';
type PaymentMethod = 'CASH' | 'KHQR' | 'BANK_TRANSFER' | 'COD';

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string | null;
  amount: string;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  paidBy: string | null;
  telegramNotifiedAt: string | null;
  notes: string | null;
  createdAt: string;
}

interface MarkPaidResponse {
  order: Order;
  alreadyPaid: boolean;
  notificationQueued: boolean;
}

interface ToastState {
  id: number;
  kind: 'success' | 'info' | 'error';
  message: string;
}

const METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  KHQR: 'Bakong KHQR',
  BANK_TRANSFER: 'Bank Transfer',
  COD: 'Cash on Delivery',
};

function formatOrderAmount(amount: string, currency: string): string {
  const num = Number(amount);
  const formatted = Number.isFinite(num) ? num.toFixed(2) : amount;
  return `${formatted} ${currency}`;
}

export function OrdersPage() {
  const { t, i18n } = useTranslation();
  const can = useAuth(s => s.can);
  const qc = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNPAID' | 'PAID'>('ALL');
  const [search, setSearch] = useState('');
  const [payingIds, setPayingIds] = useState<string[]>([]);
  const payingRef = useRef<Set<string>>(new Set());
  const [toast, setToast] = useState<ToastState | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newCustomer, setNewCustomer] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCurrency, setNewCurrency] = useState<'USD' | 'KHR'>('USD');
  const [newMethod, setNewMethod] = useState<PaymentMethod>('KHQR');
  const [newNotes, setNewNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const canConfirmPayment = can('payment.confirm');
  const canCreateOrder = can('pos.sell');

  const showToast = useCallback((kind: ToastState['kind'], message: string) => {
    setToast({ id: Date.now(), kind, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(current => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const queryParams = new URLSearchParams();
  if (statusFilter !== 'ALL') queryParams.set('status', statusFilter);
  if (search.trim()) queryParams.set('search', search.trim());
  const qs = queryParams.toString();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['orders', statusFilter, search.trim()],
    queryFn: () => api<Order[]>(`/orders${qs ? `?${qs}` : ''}`),
  });

  const payMutation = useMutation({
    mutationFn: (orderId: string) =>
      api<MarkPaidResponse>(`/orders/${orderId}/pay`, { method: 'PATCH', json: {} }),
    onSuccess: (res) => {
      qc.setQueriesData<Order[]>({ queryKey: ['orders'] }, (old) =>
        old ? old.map(o => (o.id === res.order.id ? res.order : o)) : old,
      );
      void qc.invalidateQueries({ queryKey: ['orders'] });
      if (res.alreadyPaid) {
        showToast('info', t('orders.alreadyPaidToast', { id: res.order.orderNumber }));
      } else {
        showToast('success', t('orders.paidSuccessToast', { id: res.order.orderNumber }));
      }
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t('orders.paidErrorToast');
      showToast('error', msg);
    },
    onSettled: (_data, _err, orderId) => {
      payingRef.current.delete(orderId);
      setPayingIds(Array.from(payingRef.current));
    },
  });

  const handleMarkPaid = (order: Order) => {
    if (order.paymentStatus !== 'UNPAID') return;
    if (payingRef.current.has(order.id)) return;
    payingRef.current.add(order.id);
    setPayingIds(Array.from(payingRef.current));
    payMutation.mutate(order.id);
  };

  const createMutation = useMutation({
    mutationFn: () =>
      api<Order>('/orders', {
        method: 'POST',
        json: {
          customerName: newCustomer.trim(),
          customerPhone: newPhone.trim() || undefined,
          amount: Number(newAmount),
          currency: newCurrency,
          paymentMethod: newMethod,
          notes: newNotes.trim() || undefined,
        },
      }),
    onSuccess: (created) => {
      setCreateOpen(false);
      setNewCustomer('');
      setNewPhone('');
      setNewAmount('');
      setNewCurrency('USD');
      setNewMethod('KHQR');
      setNewNotes('');
      setFormError(null);
      void qc.invalidateQueries({ queryKey: ['orders'] });
      showToast('success', t('orders.createdToast', { id: created.orderNumber }));
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : t('orders.createError'));
    },
  });

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(newAmount);
    if (newCustomer.trim().length < 2) {
      setFormError(t('orders.customerRequired'));
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError(t('orders.amountInvalid'));
      return;
    }
    createMutation.mutate();
  };

  const statusBadge = (status: PaymentStatus) => {
    if (status === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-ok/15 px-2.5 py-0.5 text-xs font-bold text-ok">
          <CheckCircle2 size={12} />
          PAID
        </span>
      );
    }
    if (status === 'REFUNDED') {
      return (
        <span className="inline-flex items-center rounded-full bg-danger/15 px-2.5 py-0.5 text-xs font-bold text-danger">
          REFUNDED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
        UNPAID
      </span>
    );
  };

  const orders = data ?? [];
  const unpaidCount = orders.filter(o => o.paymentStatus === 'UNPAID').length;
  const paidCount = orders.filter(o => o.paymentStatus === 'PAID').length;

  return (
    <div className="space-y-5">
      {/* Toast notification */}
      {toast && (
        <div
          role={toast.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl animate-page-in ${
            toast.kind === 'success'
              ? 'border-ok/30 bg-surface text-ink'
              : toast.kind === 'error'
                ? 'border-danger/40 bg-surface text-danger'
                : 'border-brand/30 bg-surface text-ink'
          }`}
        >
          <span className="flex-1 font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={t('common.close')}
            className="text-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t('orders.title')}</h1>
          <p className="mt-1 text-sm text-muted">
            {t('orders.summary', { total: orders.length, unpaid: unpaidCount, paid: paidCount })}
          </p>
        </div>
        {canCreateOrder && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
          >
            <Plus size={16} />
            <span>{t('orders.newOrder')}</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'UNPAID', 'PAID'] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                statusFilter === s
                  ? 'border-brand bg-brand text-brand-ink'
                  : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              {t(`orders.filter.${s.toLowerCase()}`)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('orders.searchPlaceholder')}
            aria-label={t('orders.searchPlaceholder')}
          />
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <ErrorState text={t('admin.loadError')} onRetry={refetch} />
      ) : orders.length === 0 ? (
        <div className="card">
          <EmptyState text={t('orders.empty')} />
        </div>
      ) : (
        <>
          {/* Mobile card layout */}
          <div className="grid gap-3 md:hidden">
            {orders.map(o => {
              const isPaying = payingIds.includes(o.id);
              return (
                <div key={o.id} className="card space-y-3 p-4 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold text-brand">{o.orderNumber}</div>
                      <div className="mt-0.5 font-semibold">{o.customerName}</div>
                      {o.customerPhone && <div className="text-xs text-muted">{o.customerPhone}</div>}
                    </div>
                    {statusBadge(o.paymentStatus)}
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs">
                    <span className="text-muted">{METHOD_LABELS[o.paymentMethod]}</span>
                    <span className="text-sm font-extrabold">{formatOrderAmount(o.amount, o.currency)}</span>
                  </div>
                  {o.paidAt && (
                    <div className="text-xs text-muted">
                      {t('orders.paidAt')}: {dateTime(o.paidAt, i18n.language)}
                    </div>
                  )}
                  {o.paymentStatus === 'UNPAID' && canConfirmPayment && (
                    <button
                      type="button"
                      className="btn-primary w-full"
                      disabled={isPaying}
                      aria-busy={isPaying}
                      onClick={() => handleMarkPaid(o)}
                    >
                      {isPaying ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>{t('orders.processing')}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={15} />
                          <span>{t('orders.markPaid')}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop table layout */}
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-muted">
                  <th className="p-4">{t('orders.orderId')}</th>
                  <th className="p-4">{t('orders.customer')}</th>
                  <th className="p-4">{t('orders.amount')}</th>
                  <th className="p-4">{t('orders.method')}</th>
                  <th className="p-4">{t('orders.status')}</th>
                  <th className="p-4">{t('orders.paidAt')}</th>
                  <th className="p-4 text-right">{t('orders.action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map(o => {
                  const isPaying = payingIds.includes(o.id);
                  return (
                    <tr key={o.id} className="hover:bg-bg/40">
                      <td className="whitespace-nowrap p-4 font-mono text-xs font-bold text-brand">
                        {o.orderNumber}
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{o.customerName}</div>
                        {o.customerPhone && <div className="text-xs text-muted">{o.customerPhone}</div>}
                      </td>
                      <td className="whitespace-nowrap p-4 font-bold">
                        {formatOrderAmount(o.amount, o.currency)}
                      </td>
                      <td className="whitespace-nowrap p-4 text-muted">
                        {METHOD_LABELS[o.paymentMethod]}
                      </td>
                      <td className="whitespace-nowrap p-4">{statusBadge(o.paymentStatus)}</td>
                      <td className="whitespace-nowrap p-4 text-xs text-muted">
                        {o.paidAt ? dateTime(o.paidAt, i18n.language) : '—'}
                      </td>
                      <td className="whitespace-nowrap p-4 text-right">
                        {o.paymentStatus === 'UNPAID' && canConfirmPayment ? (
                          <button
                            type="button"
                            className="btn-primary min-h-[34px] px-3 py-1.5 text-xs"
                            disabled={isPaying}
                            aria-busy={isPaying}
                            onClick={() => handleMarkPaid(o)}
                          >
                            {isPaying ? (
                              <>
                                <Loader2 size={14} className="animate-spin" />
                                <span>{t('orders.processing')}</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={14} />
                                <span>{t('orders.markPaid')}</span>
                              </>
                            )}
                          </button>
                        ) : o.paymentStatus === 'PAID' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ok">
                            <CheckCircle2 size={14} />
                            {t('orders.confirmed')}
                          </span>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Create Order Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-overlay/50 backdrop-blur-sm"
            onClick={() => !createMutation.isPending && setCreateOpen(false)}
          />
          <form onSubmit={handleCreateSubmit} className="card relative z-10 w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{t('orders.newOrder')}</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-muted hover:bg-bg hover:text-ink"
                aria-label={t('common.close')}
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                {formError}
              </p>
            )}

            <label className="block text-sm font-medium">
              {t('orders.customer')}
              <input
                className="input mt-1"
                value={newCustomer}
                onChange={e => setNewCustomer(e.target.value)}
                required
              />
            </label>

            <label className="block text-sm font-medium">
              {t('cart.phone')}
              <input
                className="input mt-1"
                value={newPhone}
                onChange={e => setNewPhone(e.target.value)}
              />
            </label>

            <div className="grid grid-cols-[1fr_6rem] gap-3">
              <label className="block text-sm font-medium">
                {t('orders.amount')}
                <input
                  className="input mt-1"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={newAmount}
                  onChange={e => setNewAmount(e.target.value)}
                  required
                />
              </label>
              <label className="block text-sm font-medium">
                {t('orders.currency')}
                <select
                  className="input mt-1"
                  value={newCurrency}
                  onChange={e => setNewCurrency(e.target.value as 'USD' | 'KHR')}
                >
                  <option value="USD">USD</option>
                  <option value="KHR">KHR</option>
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium">
              {t('orders.method')}
              <select
                className="input mt-1"
                value={newMethod}
                onChange={e => setNewMethod(e.target.value as PaymentMethod)}
              >
                <option value="KHQR">Bakong KHQR</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
                <option value="COD">Cash on Delivery</option>
              </select>
            </label>

            <label className="block text-sm font-medium">
              {t('orders.notes')}
              <input
                className="input mt-1"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="btn-ghost"
                disabled={createMutation.isPending}
                onClick={() => setCreateOpen(false)}
              >
                {t('common.close')}
              </button>
              <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>{t('orders.processing')}</span>
                  </>
                ) : (
                  t('orders.create')
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
