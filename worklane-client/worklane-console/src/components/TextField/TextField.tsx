import { type InputHTMLAttributes, type ReactNode, useId, useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import './TextField.css';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  icon?: ReactNode;
  hint?: string;
  suffix?: string;
}

export function TextField({ label, icon, hint, suffix, type = 'text', ...rest }: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const inputClass = `wl-field__input${icon ? ' wl-field__input--icon' : ''}${isPassword ? ' wl-field__input--toggle' : ''}${suffix ? ' wl-field__input--suffix' : ''}`;

  return (
    <div className="wl-field">
      <label className="wl-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="wl-field__control">
        {icon && <span className="wl-field__icon">{icon}</span>}
        <input
          id={id}
          className={inputClass}
          type={isPassword && visible ? 'text' : type}
          {...rest}
        />
        {suffix && <span className="wl-field__suffix">{suffix}</span>}
        {isPassword && (
          <button
            type="button"
            className="wl-field__toggle"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <FiEyeOff /> : <FiEye />}
          </button>
        )}
      </div>
      {hint && <p className="wl-field__hint">{hint}</p>}
    </div>
  );
}
