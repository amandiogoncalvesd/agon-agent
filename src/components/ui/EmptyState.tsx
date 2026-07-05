import React from 'react';
import { Inbox, LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({ title = 'Sem dados', description = 'Nenhum registo encontrado.', icon: Icon, action, className = '', children }: EmptyStateProps) {
  return (
    <div className={`w-full py-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 ${className}`}>
      {Icon ? <Icon size={32} className="mx-auto text-gray-300 mb-3" /> : <Inbox size={32} className="mx-auto text-gray-300 mb-3" />}
      <h4 className="text-sm font-serif font-black text-gray-500">{title}</h4>
      <p className="text-xs text-gray-400 font-mono mt-1">{description}</p>
      {action && <div className="mt-4">{action}</div>}
      {children}
    </div>
  );
}
