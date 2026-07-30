interface PlaceholderWarningProps {
  items: string[];
}

export function PlaceholderWarning({ items }: PlaceholderWarningProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
      <p className="font-semibold">Before sending: this draft contains items to confirm.</p>
      <p className="mt-1">Replace all ⚠️ TO CONFIRM items before sending.</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
