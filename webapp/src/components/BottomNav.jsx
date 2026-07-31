import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Students', path: '/dashboard' },
  { key: 'grades', label: 'Grades', path: '/classification' },
  { key: 'audit-log', label: 'Reports', path: '/audit-log' },
  { key: 'profile', label: 'Settings', path: '/profile' },
];

export default function BottomNav({ active }) {
  const navigate = useNavigate();

  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map((item) => {
        const isActive = active === item.key;
        return (
          <button
            key={item.key}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {/* Khối màu tím lướt giọt nước bằng Framer Motion */}
            {isActive && (
              <motion.div
                layoutId="active-pill"
                className="nav-indicator"
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 25, // Độ nảy và co giãn như chất lỏng/giọt nước
                }}
              />
            )}
            <span className="nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}