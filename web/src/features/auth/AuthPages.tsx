import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { api, ApiError } from '../../shared/api/client';
import { isStaff, useAuth } from './auth-store';

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const registerSchema = z.object({ email: z.string().email(), fullName: z.string().min(2), password: z.string().min(10) });

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center py-4">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="mb-5 text-2xl font-extrabold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const login = useAuth(s => s.login);
  const [error, setError] = useState('');
  const [needsVerifyEmail, setNeedsVerifyEmail] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async v => {
    setError('');
    setNeedsVerifyEmail('');
    try {
      await login(v.email, v.password);
      nav(from ?? (isStaff(useAuth.getState().user) ? '/admin' : '/'), { replace: true });
    } catch (e) {
      const msg = e instanceof ApiError && e.status !== 401 ? e.message : t('auth.invalid');
      setError(msg);
      if (e instanceof ApiError && e.status === 403 && /verify/i.test(e.message)) {
        setNeedsVerifyEmail(v.email);
      }
    }
  });

  return (
    <Shell title={t('auth.login')}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <label className="block text-sm font-medium">
          {t('auth.email')}
          <input type="email" autoComplete="email" className="input mt-1.5" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <span className="mt-1 block text-xs text-danger">{t('auth.emailInvalid')}</span>}
        </label>
        <label className="block text-sm font-medium">
          {t('auth.password')}
          <input type="password" autoComplete="current-password" className="input mt-1.5" {...register('password')} />
        </label>
        {error && (
          <div role="alert" className="space-y-1 text-sm text-danger">
            <p>{error}</p>
            {needsVerifyEmail && (
              <Link
                className="inline-block font-semibold text-brand underline"
                to={`/verify-email?email=${encodeURIComponent(needsVerifyEmail)}`}
              >
                {t('auth.goVerify')}
              </Link>
            )}
          </div>
        )}
        <button className="btn-primary w-full" disabled={isSubmitting}>{t('auth.login')}</button>
      </form>
      <p className="mt-5 text-sm text-muted">
        {t('auth.noAccount')} <Link className="font-semibold text-brand" to="/register">{t('nav.register')}</Link>
      </p>
    </Shell>
  );
}

export function RegisterPage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async v => {
    setError('');
    try {
      await api('/auth/register', { method: 'POST', json: v });
      nav(`/verify-email?email=${encodeURIComponent(v.email.trim().toLowerCase())}&sent=1`, { replace: true });
    } catch (e) {
      setError((e as Error).message);
    }
  });

  return (
    <Shell title={t('nav.register')}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <label className="block text-sm font-medium">
          {t('auth.fullName')}
          <input className="input mt-1.5" autoComplete="name" {...register('fullName')} />
          {errors.fullName && <span className="mt-1 block text-xs text-danger">{t('auth.nameMin')}</span>}
        </label>
        <label className="block text-sm font-medium">
          {t('auth.email')}
          <input type="email" className="input mt-1.5" autoComplete="email" {...register('email')} />
          {errors.email && <span className="mt-1 block text-xs text-danger">{t('auth.emailInvalid')}</span>}
        </label>
        <label className="block text-sm font-medium">
          {t('auth.password')}
          <input type="password" className="input mt-1.5" autoComplete="new-password" {...register('password')} />
          {errors.password && <span className="mt-1 block text-xs text-danger">{t('auth.passwordMin')}</span>}
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button className="btn-primary w-full" disabled={isSubmitting}>{t('auth.registerBtn')}</button>
      </form>
      <p className="mt-5 text-sm text-muted">
        {t('auth.haveAccount')} <Link className="font-semibold text-brand" to="/login">{t('auth.login')}</Link>
      </p>
    </Shell>
  );
}

const verifyCodeSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
});

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const token = (params.get('token') ?? '').trim();
  const initialEmail = (params.get('email') ?? '').trim();
  const justSent = params.get('sent') === '1';

  const [status, setStatus] = useState<'form' | 'verifying' | 'success'>(token ? 'verifying' : 'form');
  const [errorMsg, setErrorMsg] = useState('');
  const [resendDone, setResendDone] = useState(false);
  const [resending, setResending] = useState(false);
  const [codeValue, setCodeValue] = useState('');
  const startedRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof verifyCodeSchema>>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { email: initialEmail, code: '' },
  });

  // Backward-compatible support for clickable token links if opened
  useEffect(() => {
    if (!token || startedRef.current) return;
    startedRef.current = true;
    api('/auth/verify-email', { method: 'POST', json: { token } })
      .then(() => setStatus('success'))
      .catch((e) => {
        setStatus('form');
        setErrorMsg(e instanceof ApiError ? e.message : t('auth.verifyInvalid'));
      });
  }, [token, t]);

  const onVerifyCode = handleSubmit(async v => {
    setErrorMsg('');
    setResendDone(false);
    try {
      await api('/auth/verify-email-code', {
        method: 'POST',
        json: { email: v.email.trim().toLowerCase(), code: v.code.trim() },
      });
      setStatus('success');
    } catch (e) {
      setErrorMsg(e instanceof ApiError ? e.message : t('auth.codeInvalid'));
    }
  });

  const onResend = async () => {
    const email = getValues('email').trim().toLowerCase();
    if (!z.string().email().safeParse(email).success) {
      setErrorMsg(t('auth.emailInvalid'));
      return;
    }
    setErrorMsg('');
    setResendDone(false);
    setResending(true);
    try {
      await api('/auth/resend-verification', { method: 'POST', json: { email } });
      setResendDone(true);
    } catch (e) {
      setErrorMsg(e instanceof ApiError ? e.message : t('auth.resendFailed'));
    } finally {
      setResending(false);
    }
  };

  if (status === 'verifying') {
    return (
      <Shell title={t('auth.verifyTitle')}>
        <p role="status" className="text-sm text-muted">{t('auth.verifying')}</p>
      </Shell>
    );
  }

  if (status === 'success') {
    return (
      <Shell title={t('auth.verifySuccessTitle')}>
        <p className="text-sm font-medium text-ok">{t('auth.verifySuccess')}</p>
        <Link to="/login" className="btn-primary mt-5 w-full">{t('auth.login')}</Link>
      </Shell>
    );
  }

  return (
    <Shell title={t('auth.verifyTitle')}>
      {justSent && !errorMsg && (
        <p role="status" className="mb-3 rounded-lg bg-brand-soft px-3 py-2 text-xs font-medium text-brand">
          {t('auth.codeSentNotice')}
        </p>
      )}
      <p className="mb-4 text-xs text-muted">{t('auth.checkSpam')}</p>

      <form onSubmit={onVerifyCode} className="space-y-4" noValidate>
        <label className="block text-sm font-medium">
          {t('auth.email')}
          <input type="email" autoComplete="email" className="input mt-1.5" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <span className="mt-1 block text-xs text-danger">{t('auth.emailInvalid')}</span>}
        </label>

        <label className="block text-sm font-medium">
          {t('auth.codeLabel')}
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            className="input mt-1.5 text-center font-mono text-2xl font-extrabold tracking-[0.45em]"
            value={codeValue}
            onChange={e => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCodeValue(digits);
              setValue('code', digits, { shouldValidate: digits.length === 6 });
            }}
            aria-invalid={!!errors.code}
          />
          {errors.code && <span className="mt-1 block text-xs text-danger">{t('auth.codeFormat')}</span>}
        </label>

        {errorMsg && <p role="alert" className="text-sm text-danger">{errorMsg}</p>}
        {resendDone && <p role="status" className="text-sm text-ok">{t('auth.resendSent')}</p>}

        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? t('common.loading') : t('auth.verifyBtn')}
        </button>

        <button
          type="button"
          className="btn-ghost w-full"
          disabled={resending}
          onClick={onResend}
        >
          {resending ? t('common.loading') : t('auth.resendBtn')}
        </button>
      </form>

      <p className="mt-4 text-sm text-muted">
        <Link className="font-semibold text-brand" to="/login">{t('auth.login')}</Link>
      </p>
    </Shell>
  );
}
