import React from 'react';
import { useState } from 'react';

const ExportDropdown = ({ onExport }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block text-left">
      <button onClick={() => setOpen(!open)} className="bg-blue-600 text-white px-4 py-2 rounded">
        Export ▼
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white border rounded shadow-lg z-10">
          <button className="block w-full text-left px-4 py-2 hover:bg-gray-100" onClick={() => onExport('pdf')}>Export as PDF</button>
          <button className="block w-full text-left px-4 py-2 hover:bg-gray-100" onClick={() => onExport('excel')}>Export as Excel</button>
          <button className="block w-full text-left px-4 py-2 hover:bg-gray-100" onClick={() => onExport('ical')}>Export as iCal</button>
        </div>
      )}
    </div>
  );
};

export default ExportDropdown;
