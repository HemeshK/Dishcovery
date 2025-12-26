interface WireframeButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
}

export function WireframeButton({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium' 
}: WireframeButtonProps) {
  const baseClasses = "border-2 font-medium cursor-pointer hover:opacity-80";
  
  const variantClasses = {
    primary: "bg-gray-800 text-white border-gray-800",
    secondary: "bg-gray-200 text-gray-800 border-gray-400",
    outline: "bg-white text-gray-800 border-gray-400"
  };
  
  const sizeClasses = {
    small: "px-3 py-1 text-sm",
    medium: "px-4 py-2",
    large: "px-6 py-3 text-lg"
  };

  return (
    <button 
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
    >
      {children}
    </button>
  );
}