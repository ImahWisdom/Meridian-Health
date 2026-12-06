import Icon from "./Icon";

export const aria = (id: string, error?: string, hint?: boolean) => ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined }) as const;

export default function Field({ id, label, error, hint, optional, children }: { id: string; label: string; error?: string; hint?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}{optional && <span className="ml-1 font-normal text-muted">(optional)</span>}</label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-[13px] text-danger"><Icon name="alert" className="mt-px h-4 w-4 shrink-0" />{error}</p>}
    </div>
  );
}

export function GroupError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-[13px] text-danger"><Icon name="alert" className="mt-px h-4 w-4 shrink-0" />{error}</p>;
}
