import type { ReactNode } from 'react';

type MoreProps = {
  title: string;
  hint?: ReactNode;
  children: ReactNode;
  open?: boolean;
  className?: string;
  id?: string;
};

/**
 * A quiet drawer for secondary content.
 * It stays closed until the owner asks for it. Nothing is removed.
 */
export function More({
  title,
  hint,
  children,
  open,
  className = '',
  id,
}: MoreProps) {
  return (
    <details
      className={`quiet-more${className ? ` ${className}` : ''}`}
      open={open}
      id={id}
    >
      <summary>
        <span className="quiet-more__title">{title}</span>
        {hint != null && <small className="quiet-more__hint">{hint}</small>}
      </summary>
      <div className="quiet-more__body">{children}</div>
    </details>
  );
}

type MedallionProps = {
  feature: string;
  count: number | string;
  label: string;
  hint?: string;
  children?: ReactNode;
};

/**
 * The one round centerpiece for a page: one number, one label and the feature name.
 */
export function Medallion({
  feature,
  count,
  label,
  hint,
  children,
}: MedallionProps) {
  return (
    <div className="page-medallion">
      <p className="page-medallion__ring">
        <strong>{count}</strong>
        <span>{label}</span>
      </p>
      <div className="page-medallion__text">
        <h2>{feature}</h2>
        {hint && <p>{hint}</p>}
        {children}
      </div>
    </div>
  );
}
