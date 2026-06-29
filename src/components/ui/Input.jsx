import React from 'react';
import './components.css';

export default function Input({ label, error, className = '', ...props }) {
    return (
        <div className={`input-wrapper ${className}`}>
            {label && <label className="input-label">{label}</label>}
            <input className="input-field" {...props} />
            {error && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{error}</span>}
        </div>
    );
}
