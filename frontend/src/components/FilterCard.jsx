import React, { useEffect, useState } from 'react';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox'; // ✅ make sure this exists or create it
import { useDispatch } from 'react-redux';
import { setSearchedQuery } from '@/redux/jobSlice';

const filterData = [
  {
    filterType: "Location",
    array: ["Delhi NCR", "Bangalore", "Hyderabad", "Pune", "Mumbai"]
  },
  {
    filterType: "Industry",
    array: ["Frontend Developer", "Backend Developer", "FullStack Developer"]
  },
  {
    filterType: "Salary",
    array: ["0-40k", "42-1lakh", "1lakh to 5lakh"]
  },
];

const FilterCard = () => {
  const [selectedFilters, setSelectedFilters] = useState({});
  const dispatch = useDispatch();

  const toggleFilter = (filterType, value) => {
    setSelectedFilters((prev) => {
      const current = prev[filterType] || [];
      if (current.includes(value)) {
        // Remove value
        return { ...prev, [filterType]: current.filter((item) => item !== value) };
      } else {
        // Add value
        return { ...prev, [filterType]: [...current, value] };
      }
    });
  };

  const clearFilters = () => {
    setSelectedFilters({});
    dispatch(setSearchedQuery("")); // Clear Redux too
  };

  useEffect(() => {
    // Combine all selected filters into a flat comma-separated string
    const allSelected = Object.values(selectedFilters).flat();
    dispatch(setSearchedQuery(allSelected.join(",")));
  }, [selectedFilters]);

  return (
    <div className="w-full bg-white p-4 sm:p-5 rounded-md shadow-md">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg mb-3">Filter Jobs</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="text-red-500 border-red-300 hover:bg-red-50"
        >
          Clear All
        </Button>
      </div>

      <hr className="mb-4" />

      {filterData.map((section, index) => (
        <div key={index} className="mb-5">
          <h2 className="font-semibold text-md mb-2">{section.filterType}</h2>
          {section.array.map((item, idx) => {
            const itemId = `id-${index}-${idx}`;
            const isChecked = selectedFilters[section.filterType]?.includes(item) || false;
            return (
              <div key={itemId} className="flex items-center space-x-2 my-2">
                <Checkbox
                  id={itemId}
                  checked={isChecked}
                  onChange={() => toggleFilter(section.filterType, item)}
                />
                <Label htmlFor={itemId} className="text-sm">{item}</Label>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default FilterCard;
