import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { detectUserTimezone } from '@/features/auth/authApi';
import { registerUser } from '@/features/auth/authSession';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/Card';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type TRegister = z.infer<typeof registerSchema>;

const inputClassName = 'h-11 w-full rounded-[10px] border border-[#e6e8e1] bg-white px-3.5 text-[13px] text-[#20231f] outline-none transition placeholder:text-[#a3a69f] focus:border-[#7c987e] focus:ring-[3px] focus:ring-[#4b694f]/10 aria-[invalid=true]:border-red-500';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TRegister>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  });

  async function onSubmit(data: TRegister) {
    setSubmitError(null);

    try {
      const timezone = detectUserTimezone();
      await registerUser(data.name, data.email, data.password, timezone);
      navigate('/', { replace: true });
    } catch (error: unknown) {
      setSubmitError(
        getApiErrorMessage(error, 'Unable to create account. Please try again.'),
      );
    }
  }

  return (
    <main className="grid h-svh place-items-center overflow-hidden bg-linear-to-br from-[#f0f4eb] via-[#f7f8f3] to-[#eee1c9] p-1.5 text-[#20231f] sm:p-2">
      <Card className="max-h-full w-full max-w-[440px] gap-0 overflow-y-auto rounded-[20px] border-[#e0e3da]/90 bg-white/95 px-4 py-2.5 shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)] sm:px-6 sm:py-3">
        <div className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.7px]">
          <span className="grid size-6.5 place-items-center rounded-[9px] bg-[#4b694f] text-base font-bold leading-none text-white" aria-hidden="true">h</span>
          <span>habitly</span>
        </div>

        <CardHeader className="mt-2 gap-0">
          <p className="mb-1 text-[9px] font-bold tracking-[1.5px] text-[#4b694f]">GET STARTED</p>
          <CardTitle className="font-[inherit] text-[clamp(23px,5vw,27px)] leading-[1.05] font-semibold tracking-[-1.2px] text-[#20231f]" id="register-title">
            Create your account.
          </CardTitle>
          <CardDescription className="mt-1 text-xs leading-snug text-[#797d75]">Start with one small step.</CardDescription>
        </CardHeader>
        <CardContent className="mt-2">
          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)} noValidate>
            {submitError && (
              <div
                className="mb-2.5 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2 text-xs leading-snug text-red-700"
                role="alert"
              >
                {submitError}
              </div>
            )}

            <label className="mb-1.5 block text-xs font-semibold text-[#333830]" htmlFor="name">Name</label>
            <input
              className={inputClassName}
              id="name"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-[11px] leading-snug text-red-700" id="name-error">{errors.name.message}</p>}

            <label className="mt-1.5 mb-1 block text-xs font-semibold text-[#333830]" htmlFor="email">Email address</label>
            <input
              className={inputClassName}
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-[11px] leading-snug text-red-700" id="email-error">{errors.email.message}</p>}

            <label className="mt-1.5 mb-1 block text-xs font-semibold text-[#333830]" htmlFor="password">Password</label>
            <div className="relative">
              <input
                className={`${inputClassName} pr-[58px]`}
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="new-password"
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

            <button className="mt-2 flex h-10 cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-[#4b694f] text-[13px] font-bold text-white transition hover:-translate-y-px hover:bg-[#3f5d43] disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : <>Create account <span aria-hidden="true">→</span></>}
            </button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="m-0 text-center text-xs text-[#797d75]">
            Already have an account?{" "}
            <Link className="font-semibold text-[#4b694f] hover:underline hover:underline-offset-4" to="/login">Sign in</Link>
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
