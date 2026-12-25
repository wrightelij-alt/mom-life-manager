import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'secondary',
  size = 'medium',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`ui-button ui-button--${variant} ui-button--${size}${className ? ` ${className}` : ''}`}
    />
  );
}

export interface BentoCardProps {
  title: string;
  eyebrow?: string;
  featured?: boolean;
  wide?: boolean;
  children: ReactNode;
}

export function BentoCard({ title, eyebrow, featured = false, wide = false, children }: BentoCardProps) {
  return (
    <article
      className={`dashboard-card${featured ? ' dashboard-card--featured' : ''}${wide ? ' dashboard-card--wide' : ''}`}
    >
      <header className="dashboard-card__header">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
        </div>
      </header>
      {children}
    </article>
  );
}

export type StateKind = 'loading' | 'empty' | 'error';

export interface StateMessageProps {
  kind: StateKind;
  title: string;
  children: ReactNode;
}

export function StateMessage({ kind, title, children }: StateMessageProps) {
  const role = kind === 'loading' ? 'status' : kind === 'error' ? 'alert' : undefined;

  return (
    <div className={`state-message state-message--${kind}`} role={role}>
      {kind === 'loading' && <span className="state-message__spinner" aria-hidden="true" />}
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
