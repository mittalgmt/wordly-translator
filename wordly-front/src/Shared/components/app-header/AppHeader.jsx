import { Disclosure, DisclosureButton } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from "../../../assets/images/logo.svg"

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Profile', href: '/profile' },
  { name: 'Settings', href: '/profile-settings' },
]

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef()
  const navigate = useNavigate()

  const fetchAuthStatus = async () => {
    try {
      const response = await fetch("/api/users/profile/", {
        credentials: "include",
        headers: { "Accept": "application/json" },
      })

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Not JSON response")
      }

      const data = await response.json()
      if (data?.authenticated && data.user) {
        setAuthUser(data.user)
        setIsAuthenticated(true)
      } else {
        setAuthUser(null)
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error("Error fetching auth status:", error.message)
      setAuthUser(null)
      setIsAuthenticated(false)
    }
  }

  useEffect(() => {
    fetchAuthStatus()

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout/', {
        method: 'POST',
        credentials: 'include',
      })
      setIsAuthenticated(false)
      setAuthUser(null)
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <Disclosure as="nav" className="sticky top-0 z-40 bg-gray-800 h-20 px-8 text-white">
      {({ open }) => (
        <>
          <div className="flex items-center justify-between h-full">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <img className="h-6" src={logo} alt="Logo" />
              <span className="text-lg font-bold">Wordly</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden sm:block relative">
              <ul className="navitems flex items-center justify-center h-full space-x-6">
                {isAuthenticated ? (
                  <>
                    {navigation.map((item) => (
                      <li key={item.name}>
                        <Link to={item.href} className="hover:text-green-400 transition-colors">
                          {item.name}
                        </Link>
                      </li>
                    ))}
                    <li className="relative" ref={dropdownRef}>
                      <div
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                      >
                        <img
                          className="h-8 w-8 rounded-full object-cover"
                          src={authUser?.profile?.avatar || "https://via.placeholder.com/32"}
                          alt="Avatar"
                        />
                        <span>{authUser?.profile?.name || authUser?.username || "User"}</span>
                        <svg
                          className={`w-4 transform transition-transform duration-300 ${
                            dropdownOpen ? 'rotate-180' : ''
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>

                      {dropdownOpen && (
                        <div
                          className="absolute right-0 mt-2 bg-white text-black shadow-lg rounded-lg w-48 py-2 z-30 transition-all duration-300 transform scale-95 opacity-0 animate-dropdown"
                        >
                          <ul className="flex flex-col">
                            <li>
                              <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100 text-right">
                                My Profile
                              </Link>
                            </li>
                            <li>
                              <Link to="/profile-edit" className="block px-4 py-2 hover:bg-gray-100 text-right">
                                Edit Profile
                              </Link>
                            </li>
                            <li>
                              <Link to="/profile-settings" className="block px-4 py-2 hover:bg-gray-100 text-right">
                                Settings
                              </Link>
                            </li>
                            <li>
                              <button onClick={handleLogout} className="w-full px-4 py-2 hover:bg-gray-100 text-right">
                                Log Out
                              </button>
                            </li>
                          </ul>
                        </div>
                      )}
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="hover:text-green-400">Login</Link>
                    </li>
                    <li>
                      <Link
                        to="/register"
                        className="bg-[#388E3C] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#FFC107] ml-4"
                      >
                        Sign Up
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>

            {/* Mobile Menu Button */}
            <div className="sm:hidden">
              <DisclosureButton className="flex items-center justify-center p-2 text-white hover:bg-gray-700 rounded-md">
                <span className="sr-only">Open main menu</span>
                {open ? <XMarkIcon className="block h-6 w-6" /> : <Bars3Icon className="block h-6 w-6" />}
              </DisclosureButton>
            </div>
          </div>

          {/* Mobile Menu Panel */}
          <Disclosure.Panel className="sm:hidden bg-gray-800 px-2 pt-2 pb-3 space-y-1">
            {isAuthenticated ? (
              <>
                {navigation.map((item) => (
                  <DisclosureButton
                    key={item.name}
                    as={Link}
                    to={item.href}
                    className="block px-3 py-2 text-white hover:bg-gray-700 rounded-md"
                  >
                    {item.name}
                  </DisclosureButton>
                ))}
                <DisclosureButton
                  as="button"
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded-md"
                >
                  Log Out
                </DisclosureButton>
              </>
            ) : (
              <>
                <DisclosureButton
                  as={Link}
                  to="/login"
                  className="block px-3 py-2 text-white hover:bg-gray-700 rounded-md"
                >
                  Login
                </DisclosureButton>
                <DisclosureButton
                  as={Link}
                  to="/register"
                  className="block px-3 py-2 text-white hover:bg-gray-700 rounded-md"
                >
                  Sign Up
                </DisclosureButton>
              </>
            )}
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  )
}
