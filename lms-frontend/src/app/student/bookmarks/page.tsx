'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Bookmark, BookOpen, Video, Map, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, COURSE, LEARNING_PATH, WEBINAR

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await api.get('/bookmarks');
      setBookmarks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (resourceType: string, resourceId: string) => {
    try {
      await api.post('/bookmarks/toggle', { resourceType, resourceId });
      setBookmarks(prev => prev.filter(b => !(b.resourceType === resourceType && b.resourceId === resourceId)));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBookmarks = filter === 'ALL' ? bookmarks : bookmarks.filter(b => b.resourceType === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case 'COURSE': return <BookOpen size={16} className="text-blue-500" />;
      case 'LEARNING_PATH': return <Map size={16} className="text-purple-500" />;
      case 'WEBINAR': return <Video size={16} className="text-red-500" />;
      default: return <Bookmark size={16} />;
    }
  };

  const getLink = (type: string, id: string) => {
    switch (type) {
      case 'COURSE': return `/student/courses/${id}`;
      case 'LEARNING_PATH': return `/student/learning-paths/${id}`;
      case 'WEBINAR': return `/student/webinars/${id}`;
      default: return '#';
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading your bookmarks...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <BackButton href="/student" />
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Bookmark className="text-primary-600" /> Saved Resources
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Access all your bookmarked courses, paths, and webinars.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 overflow-x-auto">
        {['ALL', 'COURSE', 'LEARNING_PATH', 'WEBINAR'].map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === tab 
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {tab === 'ALL' ? 'All Saved' : tab.replace('_', ' ')}
            <span className="ml-2 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full text-xs">
              {tab === 'ALL' ? bookmarks.length : bookmarks.filter(b => b.resourceType === tab).length}
            </span>
          </button>
        ))}
      </div>

      {filteredBookmarks.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <Bookmark size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No bookmarks found</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            You haven't saved any {filter !== 'ALL' ? filter.replace('_', ' ').toLowerCase() : 'resources'} yet. Browse the catalog and click the bookmark icon to save items for later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBookmarks.map((bookmark) => (
            <div key={bookmark.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col hover:border-primary-500 transition-colors">
              <div className="h-32 bg-gray-100 dark:bg-gray-800 relative">
                {bookmark.resource.thumbnailUrl ? (
                  <img src={bookmark.resource.thumbnailUrl} alt={bookmark.resource.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    {getIcon(bookmark.resourceType)}
                  </div>
                )}
                <button 
                  onClick={() => removeBookmark(bookmark.resourceType, bookmark.resourceId)}
                  className="absolute top-2 right-2 p-2 bg-white dark:bg-gray-900 rounded-full shadow hover:text-red-500 transition-colors text-primary-500"
                  title="Remove bookmark"
                >
                  <Bookmark size={16} className="fill-current" />
                </button>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                    {getIcon(bookmark.resourceType)} {bookmark.resourceType.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="font-semibold text-lg line-clamp-2 mb-2">{bookmark.resource.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 flex-1 mb-4">
                  {bookmark.resource.description || 'No description provided.'}
                </p>
                <Link 
                  href={getLink(bookmark.resourceType, bookmark.resourceId)}
                  className="flex items-center justify-center gap-2 w-full py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors"
                >
                  View details <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
