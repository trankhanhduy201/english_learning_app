import { memo } from "react";

interface RadioOption {
  key: string | number;
  text: string;
}

interface RadioButtonsProps {
  name: string;
  options: readonly RadioOption[];
  selectedOption: string | number;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
}

const RadioButtons = memo(({
  name,
  options,
  selectedOption,
  onChange = undefined,
  disabled = false,
}: RadioButtonsProps) => {
	return (
		<>
			{options.map((option) => (
				<div key={`FormCheck_${option.key}`} className="form-check-inline">
					<input
						className="form-check-input"
						name={name}
						type="radio"
						id={`${name}_${option.key}`}
						defaultChecked={selectedOption === option.key}
						value={option.key}
						onChange={onChange}
						disabled={disabled}
					/>
					<label className="form-check-label ms-1" htmlFor={`${name}_${option.key}`}>
						{option.text}
					</label>
				</div>
			))}
		</>
	)
});

export default RadioButtons;