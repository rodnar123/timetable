// components/common/ModernFormElements.tsx
'use client';

import React from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

// Modern Input Component
interface ModernInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  required?: boolean;
  helperText?: string;
}

export const ModernInput = React.forwardRef<HTMLInputElement, ModernInputProps>(
  ({ label, icon: Icon, error, required = false, helperText, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            {Icon && <Icon className="w-4 h-4 text-slate-500" />}
            <span>{label}</span>
            {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            {...props}
            className={`w-full px-4 py-3 border-2 rounded-lg transition-all focus:outline-none text-slate-900 placeholder:text-slate-400
              ${error 
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/10 bg-red-50' 
                : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'
              }
            `}
          />
          {error && (
            <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }
);

ModernInput.displayName = 'ModernInput';

// Modern Textarea Component
interface ModernTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  required?: boolean;
  helperText?: string;
}

export const ModernTextarea = React.forwardRef<HTMLTextAreaElement, ModernTextareaProps>(
  ({ label, icon: Icon, error, required = false, helperText, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            {Icon && <Icon className="w-4 h-4 text-slate-500" />}
            <span>{label}</span>
            {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          {...props}
          className={`w-full px-4 py-3 border-2 rounded-lg transition-all focus:outline-none resize-none text-slate-900 placeholder:text-slate-400
            ${error 
              ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/10 bg-red-50' 
              : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'
            }
          `}
        />
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }
);

ModernTextarea.displayName = 'ModernTextarea';

// Modern Select Component
interface ModernSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  required?: boolean;
  helperText?: string;
  options?: { value: string; label: string }[];
}

export const ModernSelect = React.forwardRef<HTMLSelectElement, ModernSelectProps>(
  ({ label, icon: Icon, error, required = false, helperText, options = [], ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            {Icon && <Icon className="w-4 h-4 text-slate-500" />}
            <span>{label}</span>
            {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            {...props}
            className={`w-full px-4 py-3 border-2 rounded-lg transition-all focus:outline-none text-slate-900 appearance-none bg-white
              ${error 
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/10 bg-red-50' 
                : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'
              }
            `}
          >
            {options.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }
);

ModernSelect.displayName = 'ModernSelect';

// Modern Password Input Component
interface ModernPasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  required?: boolean;
  helperText?: string;
}

export const ModernPasswordInput = React.forwardRef<HTMLInputElement, ModernPasswordInputProps>(
  ({ label, error, required = false, helperText, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-medium text-slate-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type={showPassword ? 'text' : 'password'}
            {...props}
            className={`w-full px-4 py-3 border-2 rounded-lg transition-all focus:outline-none text-slate-900 placeholder:text-slate-400
              ${error 
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/10 bg-red-50' 
                : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'
              }
            `}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }
);

ModernPasswordInput.displayName = 'ModernPasswordInput';

// Modern Checkbox Component
interface ModernCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
}

export const ModernCheckbox = React.forwardRef<HTMLInputElement, ModernCheckboxProps>(
  ({ label, description, ...props }, ref) => {
    return (
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          ref={ref}
          type="checkbox"
          {...props}
          className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/10 mt-0.5"
        />
        {label && (
          <div>
            <span className="text-sm font-medium text-slate-700">{label}</span>
            {description && (
              <p className="text-xs text-slate-500 mt-1">{description}</p>
            )}
          </div>
        )}
      </label>
    );
  }
);

ModernCheckbox.displayName = 'ModernCheckbox';

// Modern Radio Group Component
interface ModernRadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const ModernRadio = React.forwardRef<HTMLInputElement, ModernRadioProps>(
  ({ label, ...props }, ref) => {
    return (
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          ref={ref}
          type="radio"
          {...props}
          className="w-5 h-5 border-2 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/10"
        />
        {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      </label>
    );
  }
);

ModernRadio.displayName = 'ModernRadio';

// Form Section Header
interface FormSectionProps {
  icon?: LucideIcon;
  title: string;
  children: React.ReactNode;
  description?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({ icon: Icon, title, children, description }) => {
  return (
    <div className="border-t border-slate-200 pt-8 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-3 mb-6">
        {Icon && (
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          {description && (
            <p className="text-sm text-slate-600 mt-1">{description}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};

// Form Grid
interface FormGridProps {
  columns?: 1 | 2 | 3 | 4;
  children: React.ReactNode;
}

export const FormGrid: React.FC<FormGridProps> = ({ columns = 2, children }) => {
  const colsMap = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  };

  return (
    <div className={`grid ${colsMap[columns]} gap-5`}>
      {children}
    </div>
  );
};
