import { memo } from "react";

interface FieldErrorsProps {
  errors: unknown[] | string
}

const FieldErrors = memo((
  { errors }: FieldErrorsProps
) => {
  if (!errors) return null;
  const errorItems = Array.isArray(errors) ? errors : [errors];
  if (errorItems.length === 0) return null;
  return (
    <ul className="mb-0 mt-2">
      {errorItems.map((error, index) => (
        <li className="text-danger" key={index}>
          {error}
        </li>
      ))}
    </ul>
  );
});

export default FieldErrors;
