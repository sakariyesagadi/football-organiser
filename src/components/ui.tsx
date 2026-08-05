import Link from "next/link";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        {title}
      </h2>
      {action && (
        <Link
          href={action.href}
          className="text-sm font-medium text-green-700 hover:text-green-800"
        >
          {action.label} →
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 py-8 text-center text-sm text-gray-500">
      {children}
    </div>
  );
}

/** Coloured pill for a subs balance. */
export function BalancePill({ balance }: { balance: number }) {
  if (balance < 0) {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-sm font-semibold text-red-700">
        owes £{Math.abs(balance).toFixed(2)}
      </span>
    );
  }
  if (balance > 0) {
    return (
      <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-semibold text-green-700">
        £{balance.toFixed(2)} credit
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-semibold text-gray-600">
      settled
    </span>
  );
}

/** W/L/D form badges. */
export function FormBadges({ form }: { form: ("W" | "L" | "D")[] }) {
  if (form.length === 0) {
    return <span className="text-sm text-gray-400">no games</span>;
  }
  const color = {
    W: "bg-green-600",
    D: "bg-gray-400",
    L: "bg-red-500",
  } as const;
  return (
    <div className="flex gap-1">
      {form.map((r, i) => (
        <span
          key={i}
          className={`flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-white ${color[r]}`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}
