import { generateTimeOptions } from '@/shared/lib/time';
import { Select } from './Select';

export interface TimeSelectProps {
  value: string;
  onChange: (value: string) => void;
  stepMinutes?: number;
  label?: string;
  error?: string;
  className?: string;
  disabled?: boolean;
}

export const TimeSelect = ({
  value,
  onChange,
  stepMinutes = 15,
  label,
  error,
  className,
  disabled = false
}: TimeSelectProps) => {
  const options = generateTimeOptions(stepMinutes);

  return (
    <Select
      label={label}
      error={error}
      options={options}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={className}
      placeholder="Seleccionar hora"
    />
  );
};