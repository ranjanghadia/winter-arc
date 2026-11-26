import React from 'react';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'standard' | 'interactive' | 'prominent';
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'standard',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'relative rounded-2xl overflow-hidden transition-all duration-300';

  const variantStyles = {
    standard: 'frost-glass',
    interactive: 'frost-glass frost-glass-hover cursor-pointer',
    prominent: 'frost-glass-prominent',
  };

  return (
    <div className={`${baseStyles} ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
