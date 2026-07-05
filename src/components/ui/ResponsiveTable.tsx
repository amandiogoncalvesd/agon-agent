import React from 'react';

export interface Column {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
  className?: string;
}

interface ResponsiveTableProps {
  columns: Column[];
  data: any[];
  keyExtractor: (row: any) => string;
  emptyText?: string;
  loading?: boolean;
}

export function ResponsiveTable({
  columns,
  data,
  keyExtractor,
  emptyText = 'Nenhum registo encontrado.',
  loading = false
}: ResponsiveTableProps) {
  if (loading) {
    return (
      <div className="w-full py-12 text-center">
        <div className="w-8 h-8 border-2 border-[#C89B3C] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-gray-400 font-mono">A carregar...</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full py-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
        <p className="text-sm text-gray-400 font-mono">{emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-100">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-gray-50 uppercase text-[9px] font-mono text-gray-400 border-b">
              {columns.map(col => (
                <th key={col.key} className={`p-3 ${col.className || ''}`}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map(row => (
              <tr key={keyExtractor(row)} className="hover:bg-gray-50/60 transition-colors">
                {columns.map(col => (
                  <td key={col.key} className={`p-3 ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {data.map(row => (
          <div key={keyExtractor(row)} className="bg-white border border-gray-100 rounded-2xl p-4 space-y-2 shadow-sm">
            {columns.map(col => (
              <div key={col.key} className="flex justify-between items-start gap-3 text-xs">
                <span className="text-gray-400 font-mono uppercase text-[9px] shrink-0">{col.label}</span>
                <span className="text-right text-gray-700 break-words">
                  {col.render ? col.render(row) : row[col.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

export function DataCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-gray-100 rounded-2xl p-4 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
