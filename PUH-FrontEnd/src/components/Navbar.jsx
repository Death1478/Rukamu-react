import { Link, useLocation } from 'react-router-dom';

export function Navbar() {
  const location = useLocation();
  const links = [
    { to: '/', label: 'Home' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/upload', label: 'Upload' },
    { to: '/manage', label: 'Kelola Konten' },
    { to: '/analytics', label: 'Analitik' },
    { to: '/categories', label: 'Kategori' },
  ];

  return (
    <nav className="bg-white border-b px-4 py-3 shadow-sm">
      <ul className="flex gap-4">
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              className={`font-medium ${
                location.pathname === to ? 'text-blue-600' : 'text-gray-600'
              } hover:text-blue-500`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navbar;
