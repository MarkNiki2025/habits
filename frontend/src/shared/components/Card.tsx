import type { HTMLAttributes } from 'react';
import './Card.css';

type CardProps = HTMLAttributes<HTMLDivElement>;

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Card({ className, ...props }: CardProps) {
  return <section className={classes('ui-card', className)} {...props} />;
}

export function CardHeader({ className, ...props }: CardProps) {
  return <header className={classes('ui-card-header', className)} {...props} />;
}

export function CardTitle({ className, ...props }: CardProps) {
  return <h2 className={classes('ui-card-title', className)} {...props} />;
}

export function CardDescription({ className, ...props }: CardProps) {
  return <p className={classes('ui-card-description', className)} {...props} />;
}

export function CardContent({ className, ...props }: CardProps) {
  return <div className={classes('ui-card-content', className)} {...props} />;
}

export function CardFooter({ className, ...props }: CardProps) {
  return <footer className={classes('ui-card-footer', className)} {...props} />;
}
