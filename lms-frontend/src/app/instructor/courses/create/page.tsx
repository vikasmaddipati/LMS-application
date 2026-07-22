"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Upload, Plus } from "lucide-react";

export default function CourseCreator() {
  const [modules, setModules] = useState([{ title: "Module 1: Introduction", lessons: ["Welcome", "Syllabus Overview"] }]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/instructor" className="text-sm text-gray-500 hover:text-primary-600 flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium">Save Draft</button>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 flex items-center gap-2">
            <Save size={16} /> Publish Course
          </button>
        </div>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Course</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6">
            <h2 className="text-lg font-bold">Course Details</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Title</label>
              <input type="text" className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 outline-none focus:border-primary-500" placeholder="e.g. Advanced TypeScript" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea rows={4} className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 outline-none focus:border-primary-500" placeholder="What will students learn?"></textarea>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold">Curriculum (Drag & Drop)</h2>
              <button className="text-sm font-medium text-primary-600 flex items-center gap-1 hover:text-primary-700"><Plus size={16}/> Add Module</button>
            </div>
            
            <div className="space-y-4">
              {modules.map((mod, mIdx) => (
                <div key={mIdx} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 dark:bg-gray-900/50 p-3 flex justify-between items-center font-medium">
                    {mod.title}
                    <button className="text-primary-600 text-xs flex items-center gap-1"><Plus size={14}/> Add Lesson</button>
                  </div>
                  <div className="p-2 space-y-2">
                    {mod.lessons.map((lesson, lIdx) => (
                      <div key={lIdx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-3 rounded flex justify-between items-center hover:shadow-sm cursor-move">
                        <span className="text-sm flex items-center gap-2"><Video size={16} className="text-gray-400"/> {lesson}</span>
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">Draft</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h2 className="text-lg font-bold mb-4">Course Thumbnail</h2>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer">
              <Upload size={32} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload image</p>
              <p className="text-xs text-gray-500 mt-1">1920x1080 recommended</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h2 className="text-lg font-bold mb-4">Pricing</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($)</label>
              <input type="number" className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 outline-none focus:border-primary-500" placeholder="e.g. 49.99" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
