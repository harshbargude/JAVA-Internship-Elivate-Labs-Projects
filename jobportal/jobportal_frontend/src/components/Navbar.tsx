import React from 'react';
import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth.ts';

// Define the structure for a navigation link
interface NavLinkItem {
  path: string;
  label: string;
}

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const { isAuthenticated, userRole, logout } = useAuth();

  // Logic for the hide/show on scroll navbar
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down
        setIsVisible(false);
      } else {
        // Scrolling up
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Define links based on user role
  const getNavLinks = (): NavLinkItem[] => {
    const commonLinks: NavLinkItem[] = [
      { path: '/jobs', label: 'Find Jobs' },
    ];

    if (isAuthenticated) {
      if (userRole === 'SEEKER') {
        return [
          ...commonLinks,
          { path: '/applications', 'label': 'Applications' },
          { path: '/profile', label: 'My Profile' },
        ];
      }
      if (userRole === 'EMPLOYER') {
        return [
          { path: '/recruiter/dashboard', label: 'Dashboard' },
          { path: '/recruiter/post-job', label: 'Post a Job' },
          { path: '/recruiter/applicants', label: 'Applicants' },
        ];
      }
    }
    // Default links for guests
    return commonLinks;
  };

  const navLinks = getNavLinks();

  const activeLinkStyle = {
    fontWeight: '600',
    textDecoration: 'underline',
    textUnderlineOffset: '6px',
  };

  const renderLinks = (isMobile: boolean = false) => (
    <>
      {navLinks.map((link) => (
        <NavLink
          key={link.path}
          to={link.path}
          onClick={() => isMobile && setIsMenuOpen(false)}
          className="px-3 py-2 text-gray-700 transition hover:text-black"
          style={({ isActive }) => (isActive ? activeLinkStyle : undefined)}
        >
          {link.label}
        </NavLink>
      ))}
    </>
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md shadow-sm transition-transform duration-300 ease-in-out
      ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold tracking-tight text-black">
          Jobify
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center space-x-2 md:flex">
          {renderLinks()}
        </div>

        {/* Auth Buttons - Desktop */}
        <div className="hidden items-center space-x-4 md:flex">
          {isAuthenticated ? (
            <button
              onClick={logout}
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-gray-700 transition hover:text-black"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-2xl">
            {isMenuOpen ? <HiX /> : <HiMenuAlt3 />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-16 left-0 w-full bg-white shadow-lg md:hidden">
          <div className="flex flex-col space-y-4 p-5">
            {renderLinks(true)}
            <hr />
            <div className="flex flex-col space-y-4">
              {isAuthenticated ? (
                <button
                  onClick={() => { logout(); setIsMenuOpen(false); }}
                  className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full text-center rounded-md px-4 py-2 text-sm font-medium border border-gray-300">
                    Log In
                  </Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)} className="w-full text-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;