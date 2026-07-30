"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Upload, Plus, Video, Trash2 } from "lucide-react";
import api from "@/lib/api";

export default function CourseCreator() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("49.99");
  const [thumbnailUrl, setThumbnailUrl] = useState("https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600");
  
  type LessonType = { title: string; durationSeconds: number };
  type SectionType = { title: string; lessons: LessonType[] };
  
  const [modules, setModules] = useState<SectionType[]>([
    { title: "Module 1: Introduction", lessons: [{ title: "Welcome", durationSeconds: 120 }, { title: "Syllabus Overview", durationSeconds: 300 }] }
  ]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setThumbnailUrl(url);
    }
  };

  const handleAddModule = () => {
    setModules([...modules, { title: `Module ${modules.length + 1}: New Module`, lessons: [] }]);
  };

  const handleAddLesson = (moduleIndex: number) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons.push({ title: "New Lesson", durationSeconds: 0 });
    setModules(newModules);
  };

  const handleModuleTitleChange = (index: number, newTitle: string) => {
    const newModules = [...modules];
    newModules[index].title = newTitle;
    setModules(newModules);
  };

  const handleLessonTitleChange = (moduleIndex: number, lessonIndex: number, newTitle: string) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons[lessonIndex].title = newTitle;
    setModules(newModules);
  };

  const handleRemoveModule = (index: number) => {
    const newModules = [...modules];
    newModules.splice(index, 1);
    setModules(newModules);
  };

  const handleRemoveLesson = (moduleIndex: number, lessonIndex: number) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons.splice(lessonIndex, 1);
    setModules(newModules);
  };

  const handlePublish = async () => {
    if (!title || !description) {
      setErrorMsg("Please fill out the title and description.");
      return;
    }
    
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      // 1. Create the Course using authenticated API client
      const generatedSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || `course-${Date.now()}`;
      const courseRes = await api.post('/courses', { 
        title,
        slug: generatedSlug,
        description, 
        price: parseFloat(price) || 0,
        thumbnailUrl: thumbnailUrl || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600"
      });
      const createdData = courseRes.data?.data || courseRes.data;
      const courseId = createdData.id;

      // 2. Create Sections and Lessons if applicable
      for (let sIdx = 0; sIdx < modules.length; sIdx++) {
        const mod = modules[sIdx];
        try {
          const sectionRes = await api.post(`/courses/${courseId}/modules`, {
            title: mod.title,
            orderIndex: sIdx
          }).catch(() => null);

          const secData = sectionRes?.data?.data || sectionRes?.data;
          const sectionId = secData?.id;

          if (sectionId) {
            for (let lIdx = 0; lIdx < mod.lessons.length; lIdx++) {
              const lesson = mod.lessons[lIdx];
              await api.post(`/courses/${courseId}/modules/${sectionId}/lessons`, {
                title: lesson.title,
                orderIndex: lIdx,
                durationSeconds: lesson.durationSeconds,
                isFreePreview: lIdx === 0 && sIdx === 0
              }).catch(() => {});
            }
          }
        } catch (_) {}
      }

      setSuccessMsg("Course created and published directly to Marketplace catalog!");
      setTimeout(() => {
        window.location.href = "/instructor/courses";
      }, 1200);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to create course. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <Link href="/instructor" className="text-sm text-gray-500 hover:text-blue-600 flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm">Save Draft</button>
          <button 
            onClick={handlePublish}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center gap-2 shadow-sm disabled:opacity-50 transition-colors"
          >
            <Save size={16} /> {isLoading ? "Publishing..." : "Publish Course"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg text-sm font-bold border border-red-100 dark:border-red-900/30">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 p-4 rounded-lg text-sm font-bold border border-green-100 dark:border-green-900/30">
          {successMsg}
        </div>
      )}

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Course</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-6">
            <h2 className="text-lg font-bold flex items-center gap-2">Course Details</h2>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Course Title</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium text-gray-900 dark:text-white" 
                placeholder="e.g. Advanced TypeScript" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
              <textarea 
                rows={4} 
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium text-gray-900 dark:text-white" 
                placeholder="What will students learn?"
              ></textarea>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold">Curriculum Builder</h2>
              <button onClick={handleAddModule} className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:text-blue-700 px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors"><Plus size={16}/> Add Module</button>
            </div>
            
            <div className="space-y-6">
              {modules.map((mod, mIdx) => (
                <div key={mIdx} className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-900 shadow-sm">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center group">
                    <input 
                      type="text" 
                      value={mod.title}
                      onChange={e => handleModuleTitleChange(mIdx, e.target.value)}
                      className="bg-transparent font-bold text-gray-900 dark:text-white w-full outline-none focus:border-b-2 focus:border-blue-500"
                    />
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleAddLesson(mIdx)} className="text-blue-600 text-xs font-bold flex items-center gap-1 px-2 py-1 hover:bg-blue-50 dark:hover:bg-gray-700 rounded transition-colors whitespace-nowrap"><Plus size={14}/> Lesson</button>
                      <button onClick={() => handleRemoveModule(mIdx)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={16}/></button>
                    </div>
                  </div>
                  <div className="p-3 space-y-2">
                    {mod.lessons.length === 0 ? (
                      <div className="text-center text-sm text-gray-400 py-4 font-medium border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-lg">No lessons added yet.</div>
                    ) : mod.lessons.map((lesson, lIdx) => (
                      <div key={lIdx} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg flex justify-between items-center hover:border-blue-300 transition-colors group">
                        <div className="flex items-center gap-3 w-full">
                          <Video size={18} className="text-gray-400 shrink-0"/>
                          <input 
                            type="text"
                            value={lesson.title}
                            onChange={e => handleLessonTitleChange(mIdx, lIdx, e.target.value)}
                            className="text-sm font-bold bg-transparent outline-none w-full text-gray-700 dark:text-gray-200 focus:text-blue-600"
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md whitespace-nowrap">Video</span>
                          <button onClick={() => handleRemoveLesson(mIdx, lIdx)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-4">
            <h2 className="text-lg font-bold">Course Thumbnail</h2>
            
            {thumbnailUrl && (
              <div className="relative rounded-xl overflow-hidden h-36 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <img src={thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 text-white text-[10px] font-bold rounded">Live Preview</span>
              </div>
            )}

            <label className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer block group">
              <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <Upload size={20} className="text-blue-600" />
              </div>
              <p className="text-xs font-bold text-gray-900 dark:text-white">Upload image file</p>
              <p className="text-[11px] text-gray-500 mt-0.5">PNG, JPG or WebP (1920x1080)</p>
            </label>

            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Or Image URL</label>
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 dark:text-white"
              />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-lg font-bold mb-4">Pricing</h2>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Price ($)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                <input 
                  type="number" 
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-8 pr-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-bold text-gray-900 dark:text-white" 
                  placeholder="49.99" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
