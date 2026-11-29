import { InlineNotice } from "./InlineNotice";

/**
 * Ringkasan error 422 di atas form (UX-1 8): "N field perlu diperbaiki" + tautan ke tiap field.
 * @param {{ errors: Record<string, string>, labels: Record<string, string> }} props
 */
export function FormErrorSummary({ errors, labels }) {
  const names = Object.keys(errors);
  if (names.length === 0) return null;
  return (
    <InlineNotice role="alert" tone="error">
      <p className="font-medium text-ink">{names.length} field perlu diperbaiki</p>
      <ul className="mt-1 list-disc pl-5">
        {names.map((name) => (
          <li key={name}>
            <a
              href={`#field-${name}`}
              className="underline underline-offset-2"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`field-${name}`)?.focus();
              }}
            >
              {labels[name] ?? name}
            </a>
            : {errors[name]}
          </li>
        ))}
      </ul>
    </InlineNotice>
  );
}
