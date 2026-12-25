/** Figures with what they are, two to a row. */
export function FactList({ facts }: { facts: { value: string; unit?: string; label: string }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-3.5">
      {facts.map((fact) => (
        <li key={fact.label}>
          <p className="font-semibold">
            <span className="text-lg">{fact.value}</span>
            {fact.unit && ` ${fact.unit}`}
          </p>
          <p className="text-muted-foreground">{fact.label}</p>
        </li>
      ))}
    </ul>
  );
}
