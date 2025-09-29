// components/ui/checkbox.jsx
import React from "react";

const Checkbox = ({ id, checked, onChange }) => {
  return (
    <input
      id={id}
      type="checkbox"
      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
      checked={checked}
      onChange={onChange}
    />
  );
};

export { Checkbox };
