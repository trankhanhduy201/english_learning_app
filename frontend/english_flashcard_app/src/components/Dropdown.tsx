import type { ChangeEventHandler, SelectHTMLAttributes } from "react";

interface DropdownOption {
  key: string | number;
  text: string;
}

interface DropdownProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "options"> {
  name?: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  options?: DropdownOption[];
  onChange?: ChangeEventHandler<HTMLSelectElement>;
}

const Dropdown = ({
  name,
  value,
  defaultValue,
  options = [],
  onChange,
  className = "form-control",
  disabled = false,
  ...props
}: DropdownProps) => {
  return (
    <select
      name={name}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      className={className}
      disabled={disabled}
      {...props}
    >
      {options.map((item) => (
        <option key={name + item.key} value={item.key}>
          {item.text}
        </option>
      ))}
    </select>
  );
};

export default Dropdown;
