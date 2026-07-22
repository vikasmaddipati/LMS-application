// src/components/landing/LogosSection.tsx
import React from "react";

export default function LogosSection() {
  const logos = [
    { name: "University A", text: "Global University" },
    { name: "Enterprise B", text: "Acme Corp" },
    { name: "Gov C", text: "Dept of Ed" },
    { name: "Startup D", text: "EdTech Innovators" },
    { name: "Corp E", text: "Tech Giants" },
  ];

  return (
    <section className="py-12 bg-white dark:bg-gray-800 border-y border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-semibold uppercase text-gray-500 dark:text-gray-400 tracking-wide">
          Trusted by over 10,000 forward-thinking organizations globally
        </p>
        <div className="mt-8 flex justify-center flex-wrap gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {logos.map((logo, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-300">{logo.name[0]}</span>
              </div>
              <span className="text-xl font-bold text-gray-400 dark:text-gray-500">{logo.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
