import React from 'react';
import { cn } from '../lib/utils';

export const MagicalButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '',
  disabled = false,
  ...props 
}) => {
  const variants = {
    primary: 'magical-btn',
    gold: 'magical-btn magical-btn-gold',
    outline: 'magical-btn bg-transparent hover:bg-purple-royal/50',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        variants[variant],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default MagicalButton;
