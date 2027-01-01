interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'success';
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const bgVariants: Record<string, string> = {
  primary: 'bg-[#0286FF] text-white hover:bg-[#0168D0]',
  secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'bg-transparent border-neutral-300 border-[0.5px] text-gray-900 hover:bg-neutral-100',
  success: 'bg-green-500 text-white hover:bg-green-600',
};

const textVariants: Record<string, string> = {
  primary: 'text-white',
  secondary: 'text-gray-900',
  danger: 'text-white',
  outline: 'text-gray-900',
  success: 'text-white',
};

export function Button({
  children,
  variant = 'primary',
  iconLeft,
  iconRight,
  onClick,
  disabled,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full rounded-full p-3 flex flex-row justify-center items-center shadow-md shadow-neutral-400/70 ${bgVariants[variant]} ${className || ''}`}
      {...props}
    >
      {iconLeft && <span style={{ marginRight: 8 }}>{iconLeft}</span>}
      <span className={`text-lg font-bold ${textVariants[variant]}`}>{children}</span>
      {iconRight && <span style={{ marginLeft: 8 }}>{iconRight}</span>}
    </button>
  );
}
