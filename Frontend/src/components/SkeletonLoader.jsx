import './SkeletonLoader.css';

export function JobCardSkeleton({ count = 3 }) {
  return (
    <div className="skeleton-list">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.15}s` }}>
          <div className="skel-header">
            <div className="skeleton skel-avatar" />
            <div className="skel-header-text">
              <div className="skeleton skel-title" />
              <div className="skeleton skel-subtitle" />
            </div>
          </div>
          <div className="skeleton skel-body" />
          <div className="skeleton skel-body short" />
          <div className="skel-tags">
            <div className="skeleton skel-tag" />
            <div className="skeleton skel-tag" />
            <div className="skeleton skel-tag" />
          </div>
          <div className="skel-footer">
            <div className="skeleton skel-circle" />
            <div className="skeleton skel-text-sm" />
            <div className="skel-spacer" />
            <div className="skeleton skel-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="skeleton-sidebar">
      <div className="skeleton skel-sidebar-title" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skel-sidebar-section">
          <div className="skeleton skel-section-header" />
          <div className="skeleton skel-option" />
          <div className="skeleton skel-option short" />
          <div className="skeleton skel-option" />
        </div>
      ))}
    </div>
  );
}
