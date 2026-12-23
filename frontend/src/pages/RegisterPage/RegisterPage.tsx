import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { detectUserTimezone } from '@/features/auth/authApi';
import { registerUser } from '@/features/auth/authSession';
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

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type TRegister = z.infer<typeof registerSchema>;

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
    <main className="relative grid h-svh place-items-center overflow-hidden bg-linear-to-br from-indigo-50 via-surface to-indigo-100 p-1.5 text-indigo-950 sm:p-2">
      <Card className="max-h-full w-full max-w-110 gap-0 overflow-y-auto rounded-[20px] border-[#e0e3da]/90 bg-surface/95 px-4 py-2.5 shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)] sm:px-6 sm:py-3">
        <div className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.7px]">
          <span className="grid size-6.5 place-items-center rounded-[9px] bg-[#4b694f] text-base font-bold leading-none text-white" aria-hidden="true">h</span>
          <span>habitly</span>
        </div>

        <CardHeader className="mt-2 gap-0">
          <p className="mb-1 text-[9px] font-bold tracking-[1.5px] text-[#4b694f]">GET STARTED</p>
          <CardTitle className="font-[inherit] text-[clamp(23px,5vw,27px)] leading-[1.05] font-semibold tracking-[-1.2px] text-indigo-950" id="register-title">
            Create your account.
          </CardTitle>
          <CardDescription className="mt-1 text-xs leading-snug text-[#797d75]">Start with one small step.</CardDescription>
        </CardHeader>

        <CardContent className="mt-2">
          <form className="flex flex-col gap-2" onSubmit={handleSubmit(onSubmit)} noValidate>
            {submitError && (
              <div
                className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2 text-xs leading-snug text-red-700"
                role="alert"
              >
                {submitError}
              </div>
            )}

            <Input
              id="name"
              type="text"
              label="Name"
              placeholder="Your name"
              autoComplete="name"
              error={errors.name?.message}
              {...register('name')}
            />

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
                  autoComplete="new-password"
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
              className="mt-1 border-[#4b694f]! bg-[#4b694f]! hover:bg-[#3f5d43]!"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : <>Create account <span aria-hidden="true">→</span></>}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="m-0 text-center text-xs text-[#797d75]">
            Already have an account?{' '}
            <Link className="font-semibold text-[#4b694f] hover:underline hover:underline-offset-4" to="/login">Sign in</Link>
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