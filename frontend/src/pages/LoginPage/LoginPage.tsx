import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '@/features/auth/authSession';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/Card';

const loginSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  password: z.string().min(1, 'Enter your password'),
});

type TLogin = z.infer<typeof loginSchema>;

type RedirectState = {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
};

function getSafeRedirectPath(state: unknown): string {
  const from = (state as RedirectState | null)?.from;
  const pathname = from?.pathname;

  if (typeof pathname === 'string' && pathname.startsWith('/') && !pathname.startsWith('//')) {
    return `${pathname}${from?.search ?? ''}${from?.hash ?? ''}`;
  }

  return '/';
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TLogin>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  async function onSubmit(data: TLogin) {
    setSubmitError(null);

    try {
      await loginUser(data.email, data.password);
      navigate(getSafeRedirectPath(location.state), { replace: true });
    } catch (error: unknown) {
      setSubmitError(getApiErrorMessage(error, 'Unable to sign in. Please try again.'));
    }
  }

  return (
    <main className="relative grid min-h-svh place-items-center overflow-y-auto bg-linear-to-br from-[#f0f4eb] via-[#f7f8f3] to-[#eee1c9] px-4 py-3 text-[#20231f] sm:py-6">
      <Card className="w-full max-w-110 gap-0 rounded-[20px] border-[#e0e3da]/90 bg-white/95 px-5 py-5 shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)] sm:px-7.5 sm:py-6">
        <div className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.7px]">
          <span className="grid size-7.75 place-items-center rounded-[11px] bg-[#4b694f] text-xl font-bold leading-none text-white" aria-hidden="true">h</span>
          <span>habitly</span>
        </div>

        <CardHeader className="mt-0 gap-0">
          <p className="mb-2.5 text-[10px] font-bold tracking-[1.65px] text-[#4b694f]">WELCOME BACK</p>
          <CardTitle className="max-w-85 font-[inherit] text-[clamp(27px,6vw,32px)] leading-[1.12] font-semibold tracking-[-1.7px] text-[#20231f]" id="login-title">
            Good to see you again.
          </CardTitle>
          <CardDescription className="mt-2 text-sm leading-relaxed text-[#797d75]">
            Sign in and keep your good streak going.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5">
          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)} noValidate>
            {submitError && (
              <div
                className="mb-3.5 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-snug text-red-700"
                role="alert"
              >
                {submitError}
              </div>
            )}

            <label className="mb-2 block text-xs font-semibold text-[#333830]" htmlFor="email">Email address</label>
            <input
              className="h-11 w-full rounded-[10px] border border-[#e6e8e1] bg-white px-3.5 text-[13px] text-[#20231f] outline-none transition placeholder:text-[#a3a69f] focus:border-[#7c987e] focus:ring-[3px] focus:ring-[#4b694f]/10 aria-[invalid=true]:border-red-500"
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-[11px] leading-snug text-red-700" id="email-error">{errors.email.message}</p>}

            <label className="mt-3.5 mb-2 block text-xs font-semibold text-[#333830]" htmlFor="password">Password</label>
            <div className="relative">
              <input
                className="h-11 w-full rounded-[10px] border border-[#e6e8e1] bg-white py-0 pr-[58px] pl-3.5 text-[13px] text-[#20231f] outline-none transition placeholder:text-[#a3a69f] focus:border-[#7c987e] focus:ring-[3px] focus:ring-[#4b694f]/10 aria-[invalid=true]:border-red-500"
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
              <button
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer bg-transparent p-1 text-[11px] font-semibold text-[#797d75]"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-[11px] leading-snug text-red-700" id="password-error">{errors.password.message}</p>}

            <button className="mt-4.5 flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-[#4b694f] text-[13px] font-bold text-white transition hover:-translate-y-px hover:bg-[#3f5d43] disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : <>Sign in <span aria-hidden="true">→</span></>}
            </button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="m-0 text-center text-xs text-[#797d75]">
            New to habitly?{' '}
            <Link className="font-semibold text-[#4b694f] hover:underline hover:underline-offset-4" to="/register">Create an account</Link>
          </p>
          <p className=" border-[#eff0eb] text-center text-[10px] tracking-[.35px] text-[#9a9d95]">Small steps. Strong habits.</p>
        </CardFooter>
      </Card>

      <aside className="absolute right-7 bottom-6 hidden items-center gap-2 text-[11px] text-[#8c9287] sm:flex" aria-hidden="true">
        <span className="text-base text-[#4b694f]">✳</span>
        <span>One day at a time.</span>
      </aside>
    </main>
  );
}
