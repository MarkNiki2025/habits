import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '@/features/auth/authSession';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/Card';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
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
    <main className="relative grid min-h-svh place-items-center overflow-y-auto bg-linear-to-br from-indigo-50 via-surface to-indigo-100 px-4 py-3 text-indigo-950 sm:py-6">
      <Card className="w-full max-w-110 gap-0 rounded-[20px] border-[#e0e3da]/90 bg-surface/95 px-5 py-5 shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)] sm:px-7.5 sm:py-6">
        <div className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.7px]">
          <span className="grid size-7.75 place-items-center rounded-[11px] bg-[#4b694f] text-xl font-bold leading-none text-white" aria-hidden="true">h</span>
          <span>habitly</span>
        </div>

        <CardHeader className="mt-0 gap-0">
          <p className="mb-2.5 text-[10px] font-bold tracking-[1.65px] text-[#4b694f]">WELCOME BACK</p>
          <CardTitle className="max-w-85 font-[inherit] text-[clamp(27px,6vw,32px)] leading-[1.12] font-semibold tracking-[-1.7px] text-indigo-950" id="login-title">
            Good to see you again.
          </CardTitle>
          <CardDescription className="mt-2 text-sm leading-relaxed text-[#797d75]">
            Sign in and keep your good streak going.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5">
          <form className="flex flex-col gap-3.5" onSubmit={handleSubmit(onSubmit)} noValidate>
            {submitError && (
              <div
                className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-snug text-red-700"
                role="alert"
              >
                {submitError}
              </div>
            )}

            <Input
              id="email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-900" htmlFor="password">Password</label>
              <div className="relative">
                <Input
                  className="pr-16"
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-1 right-1 shadow-none!"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-1 border-[#4b694f]! bg-[#4b694f]! hover:bg-[#3f5d43]!"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : <>Sign in <span aria-hidden="true">→</span></>}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="m-0 text-center text-xs text-[#797d75]">
            New to habitly?{' '}
            <Link className="font-semibold text-[#4b694f] hover:underline hover:underline-offset-4" to="/register">Create an account</Link>
          </p>
          <p className="m-0 text-center text-[10px] tracking-[.35px] text-[#9a9d95]">Small steps. Strong habits.</p>
        </CardFooter>
      </Card>

      <aside className="absolute right-7 bottom-6 hidden items-center gap-2 text-[11px] text-[#8c9287] sm:flex" aria-hidden="true">
        <span className="text-base text-[#4b694f]">✳</span>
        <span>One day at a time.</span>
      </aside>
    </main>
  );
}