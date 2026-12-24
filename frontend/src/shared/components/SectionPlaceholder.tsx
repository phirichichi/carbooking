// frontend/src/components/common/SectionPlaceholder.tsx
import type { LucideIcon } from "lucide-react";

interface SectionPlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export default function SectionPlaceholder({
  title,
  description,
  icon: Icon,
}: SectionPlaceholderProps) {
  return (
    <section className="dashboard-section-page">
      <div className="section-page-heading">
        <div>
          <span className="dashboard-eyebrow">WORKSPACE</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <div className="section-page-icon">
          <Icon size={30} />
        </div>
      </div>

      <div className="dashboard-placeholder section-placeholder">
        <div className="section-placeholder-icon">
          <Icon size={25} />
        </div>

        <h2>{title}</h2>

        <p>
          This section is ready for implementation. Its functionality
          will be connected as we build the corresponding backend APIs
          and frontend components.
        </p>
      </div>
    </section>
  );
}