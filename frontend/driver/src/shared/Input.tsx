import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  secureTextEntry?: boolean;
  containerClassName?: string;
  inputClassName?: string;
  editable?: boolean;
}

export function Input({
  label,
  error,
  icon,
  secureTextEntry = false,
  containerClassName,
  inputClassName,
  editable = true,
  className,
  ...props
}: InputProps) {
  return (
    <div className={`my-2 w-full ${containerClassName || ''}`}>
      {label && (
        <label className="text-lg font-medium mb-3 block text-gray-900">
          {label}
        </label>
      )}
      <div className="flex flex-row items-center relative bg-neutral-100 rounded-full border border-neutral-100 focus-within:border-primary-500/60">
        {icon && (
          <span className="ml-4">
            {icon}
          </span>
        )}
        <input
          type={secureTextEntry ? 'password' : (props.type as string)}
          className={`rounded-full p-4 font-medium text-[15px] flex-1 text-left bg-transparent ${!editable ? 'text-gray-500' : ''} ${inputClassName || ''} ${className || ''}`}
          {...props}
          readOnly={!editable}
        />
      </div>
      {error && <span className="text-sm text-red-500 mt-1">{error}</span>}
    </div>
  );
}
