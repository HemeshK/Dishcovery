interface WireframeCardProps {
  children: React.ReactNode;
  title?: string;
  onClick?: () => void;
}

export function WireframeCard({ children, title, onClick }: WireframeCardProps) {
  return (
    <div 
      className={`border-2 border-gray-400 bg-white p-4 ${onClick ? 'cursor-pointer hover:bg-gray-50' : ''}`}
      onClick={onClick}
    >
      {title && <h3 className="font-medium mb-2 text-lg">{title}</h3>}
      {children}
    </div>
  );
}