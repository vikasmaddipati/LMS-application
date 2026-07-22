import React from "react";
import { Search, Filter } from "lucide-react";

export default function MarketplaceSidebar() {
  const categories = ["Engineering", "Design", "Business", "Marketing", "Data Science"];
  const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
  const durations = ["0-2 Hours", "3-5 Hours", "5-10 Hours", "10+ Hours"];

  return (
    <div className="w-full md:w-64 shrink-0 space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
          <Filter size={18} /> Filters
        </h3>
        
        <div className="space-y-6">
          {/* Categories */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Category</h4>
            <div className="space-y-2">
              {categories.map((c) => (
                <label key={c} className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{c}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Level */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Skill Level</h4>
            <div className="space-y-2">
              {levels.map((l) => (
                <label key={l} className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{l}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Duration</h4>
            <div className="space-y-2">
              {durations.map((d) => (
                <label key={d} className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{d}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
