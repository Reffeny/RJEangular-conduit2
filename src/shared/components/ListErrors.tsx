import type { Errors } from '../../core/models/errors.model';

interface Props {
  errors: Errors | null;
}

export default function ListErrors({ errors }: Props) {
  if (!errors) return null;

  const errorList = Object.entries(errors.errors).flatMap(([field, messages]) =>
    messages.map((msg) => `${field} ${msg}`),
  );

  if (errorList.length === 0) return null;

  return (
    <ul className="error-messages">
      {errorList.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );
}
