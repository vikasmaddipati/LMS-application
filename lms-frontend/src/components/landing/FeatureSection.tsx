// src/components/landing/FeatureSection.tsx
import FeatureCard from "@/components/landing/FeatureCard";
import { FaChartLine, FaShieldAlt, FaUserFriends, FaCog } from "react-icons/fa";

const features = [
  {
    icon: <FaChartLine size={32} />,
    title: "Advanced Analytics",
    description: "Real‑time dashboards, AI‑driven insights, and custom reporting.",
  },
  {
    icon: <FaShieldAlt size={32} />,
    title: "Enterprise Security",
    description: "Granular RBAC, SSO, audit logs, and compliance certifications.",
  },
  {
    icon: <FaUserFriends size={32} />,
    title: "Collaboration",
    description: "Social learning, discussion forums, and team workspaces.",
  },
  {
    icon: <FaCog size={32} />,
    title: "Customization",
    description: "White‑label branding, extensible plugins, and API integrations.",
  },
];

export default function FeatureSection() {
  return (
    <section id="features" className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white mb-12">
          Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, idx) => (
            <FeatureCard key={idx} icon={f.icon} title={f.title} description={f.description} />
          ))}
        </div>
      </div>
    </section>
  );
}
