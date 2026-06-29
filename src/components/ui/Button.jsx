import React from 'react';
import './components.css';

export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm';

    const variants = {
        primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500',
        secondary: 'bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-500',
        danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500',
        outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-indigo-500',
        ghost: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    };

    // Map my CSS vars to tailwind-like classes where possible, or just use inline styles if I wasn't using tailwind. 
    // WAIT, I am NOT using Tailwind. The user said Vanilla CSS.
    // The above classes 'bg-indigo-600' etc wont work unless I defined them or use style objects.
    // I should rewrite this to use the CSS variables I defined in index.css and proper BEM or scoped classes.

    // Let's use a module-like approach or just standard classes defined in index.css (or a new components.css).
    // I will use style objects for simplicity and dynamic values, or better, define utility classes in index.css.

    // Actually, I already defined .btn classes? No.
    // I should define component styles in a separate CSS file or use inline styles mapped to variables.
    // Let's use a dedicated CSS file for components `src/components/ui/components.css` and import it.

    return (
        <button
            className={`btn btn-${variant} btn-${size} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
