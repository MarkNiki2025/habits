import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/Card';
import './LoginPage.css';
import {z} from "zod";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const loginSchema = z.object({
  email: z
    .email("Enter a valid email address")
    .trim()
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Enter your password"),
});

type TLogin = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TLogin>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });
  function onSubmit(_data: TLogin) {
    // Authentication API hookup will go here.
  }
  return (
    <main className="login-page">
      <Card className="login-card" aria-labelledby="login-title">
        <div className="login-brand" aria-label="Habitly">
          <span className="login-brand-mark" aria-hidden="true">h</span>
          <span>habitly</span>
        </div>

        <CardHeader className="login-intro">
          <p className="login-eyebrow">WELCOME BACK</p>
          <CardTitle className="login-title" id="login-title">
            Good to see you again.
          </CardTitle>
          <CardDescription className="login-subtitle">
            Sign in and keep your good streak going.
          </CardDescription>
        </CardHeader>
        <CardContent className="login-content">
          <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
            <label className="login-label" htmlFor="email">Email address</label>
            <input
              className="login-input"
              type="email"
              id="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p className="login-field-error" id="email-error">{errors.email.message}</p>
            )}
            <div className="login-password-heading">
              <label className="login-label" htmlFor="password">Password</label>
              <a className="login-text-link" href="#forgot-password">Forgot password?</a>
            </div>
            <div className="login-password-wrap">
              <input
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                id="password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
              <button
                className="login-show-password"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <p className="login-field-error" id="password-error">{errors.password.message}</p>
            )}
            <button className="login-submit" type="submit" disabled={isSubmitting}>
              Sign in <span aria-hidden="true">→</span>
            </button>
          </form>
        </CardContent>
        <CardFooter className="login-card-footer">
          <p className="login-signup">
            New to habitly?{' '}
            <a className="login-text-link" href="#signup">Create an account</a>
          </p>
          <p className="login-footer">Small steps. Strong habits.</p>
        </CardFooter>
      </Card>
      <aside className="login-side-note" aria-hidden="true">
        <span className="login-sparkle">✳</span>
        <span>One day at a time.</span>
      </aside>
    </main>
  );
}
