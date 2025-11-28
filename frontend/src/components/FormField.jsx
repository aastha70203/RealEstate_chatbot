// src/components/FormField.jsx
import React from "react";

/**
 * Simple accessible form field wrapper.
 * Props:
 *  - label (string)
 *  - id (string)
 *  - error (string)
 *  - children (input)
 */
export default function FormField({ label, id, error, children }) {
  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={id} className="block mb-1 text-sm font-medium text-gray-200">
          {label}
        </label>
      )}
      {children}
      {error && <div id={`${id}-error`} className="text-red-400 mt-1 text-sm">{error}</div>}
    </div>
  );
}
