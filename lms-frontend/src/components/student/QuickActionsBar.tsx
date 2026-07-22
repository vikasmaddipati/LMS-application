// src/components/student/QuickActionsBar.tsx
import Link from "next/link";
import { FaBookOpen, FaPlayCircle, FaVideo, FaComments, FaUserGraduate } from "react-icons/fa";

export default function QuickActionsBar() {
  return (
    <div className="flex flex-wrap gap-4">
      <Link
        href="/catalog"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaBookOpen className="mr-2" />
        Browse Catalog
      </Link>
      <Link
        href="/my-courses"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaPlayCircle className="mr-2" />
        My Courses
      </Link>
      <Link
        href="/live"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaVideo className="mr-2" />
        Live Classes
      </Link>
      <Link
        href="/community"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaComments className="mr-2" />
        Community
      </Link>
      <Link
        href="/assignments"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaUserGraduate className="mr-2" />
        Assignments
      </Link>
    </div>
  );
}
