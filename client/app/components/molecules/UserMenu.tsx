"use client";
import React, { useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  User,
  LogOut,
  ShoppingCart,
  ChevronRight,
  Store,
  ShoppingBag,
  Shield,
  Check,
  MessageCircle,
  FileText,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { useSignOutMutation } from "@/app/store/apis/AuthApi";
import useClickOutside from "@/app/hooks/dom/useClickOutside";
import useEventListener from "@/app/hooks/dom/useEventListener";
import { useAppDispatch } from "@/app/store/hooks";
import { logout, switchRole, ActiveRole } from "@/app/store/slices/AuthSlice";
import { useAuth } from "@/app/hooks/useAuth";

const UserMenu = ({ menuOpen, closeMenu, user }) => {
  const [signout] = useSignOutMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const menuRef = useRef(null);
  const { activeRole, hasMultipleRoles, verificationStatus, isPendingVerification, isRejectedVerification } = useAuth();

  useClickOutside(menuRef, () => closeMenu());

  useEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
    }
  });

  const handleSignOut = async () => {
    try {
      await signout();
      dispatch(logout());
      router.push("/sign-in");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleRoleSwitch = (role: ActiveRole) => {
    dispatch(switchRole(role));
    closeMenu();
    
    // Redirect based on role
    if (role === "ADMIN") {
      router.push("/dashboard");
    } else if (role === "USER" && user?.isSeller) {
      router.push("/seller");
    } 
  };

  const roleOptions = [
    {
      role: "BUYER" as ActiveRole,
      label: "Shopping Mode",
      icon: <ShoppingBag size={18} className="text-blue-500" />,
      href: "/shop",
      available: true, // Everyone can access shopping
    },
    // Seller option - sellers use isSeller boolean
    {
      label: "Seller Dashboard",
      icon: <Store size={18} className="text-green-500" />,
      href: "/seller",
      available: user.isSeller,
    },
    {
      role: "ADMIN" as ActiveRole,
      label: "Admin Panel",
      icon: <Shield size={18} className="text-purple-500" />,
      href: "/dashboard",
      available: user?.role === "ADMIN",
    },
  ];

  const menuItems = [
    {
      routes: [
        {
          href: "/",
          label: "Home",
          icon: <Home size={18} className="text-indigo-500" />,
          show: true,
        },
        {
          href: "/orders",
          label: "My Orders",
          icon: <ShoppingCart size={18} className="text-emerald-500" />,
          show: true,
        },
        {
          href: "/profile",
          label: "Profile",
          icon: <User size={18} className="text-blue-500" />,
          show: true,
        },
        {
          href: "/chat",
          label: "Messages",
          icon: <MessageCircle size={18} className="text-blue-500" />,
          show: true,
        },
        // Verification status menu items
        {
          href: verificationStatus === "APPROVED" ? "/verification-status" :
               isPendingVerification ? "/verification-status" :
               isRejectedVerification ? "/verification" : "/verification",
          label: verificationStatus === "APPROVED" ? "Verification Status" :
                 isPendingVerification ? "Verification Pending" :
                 isRejectedVerification ? "Re-submit Verification" : "Submit Verification",
          icon: verificationStatus === "APPROVED" ?
            <Check size={18} className="text-green-500" /> :
            isPendingVerification ?
            <Clock size={18} className="text-yellow-500" /> :
            isRejectedVerification ?
            <AlertTriangle size={18} className="text-red-500" /> :
            <FileText size={18} className="text-indigo-500" />,
          show: true, // Always show verification menu item
        },
        // {
        //   href: "/support",
        //   label: "Contact Support",
        //   icon: <Group size={18} className="text-blue-500" />,
        //   show: true,
        // },
      ],
    },
    {
      routes: [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: <LayoutDashboard size={18} className="text-purple-500" />,
          show: user?.role === "ADMIN",
        },
        {
          href: "/seller",
          label: "Seller Dashboard",
          icon: <LayoutDashboard size={18} className="text-purple-500" />,
          show: user?.isSeller == true && user?.sellerStatus === "APPROVED",
        }
      ],
    },
  ];

  const menuVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.15, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: { duration: 0.1, ease: "easeIn" },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          ref={menuRef}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={menuVariants}
          className="absolute right-0 top-12 w-64 bg-white shadow-xl rounded-lg z-50 border border-gray-100 overflow-hidden"
          style={{
            boxShadow:
              "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
          }}
        >
          <div className="absolute top-[-8px] right-4 w-4 h-4 bg-white transform rotate-45 border-l border-t border-gray-100" />

          <div className="py-2 max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Verification Status Indicator */}
            {verificationStatus && (
              <div className="mb-3 pb-3 border-b border-gray-200">
                <div className="px-4 py-2">
                  <div className="flex items-center space-x-2">
                    {verificationStatus === "APPROVED" && (
                      <>
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-700">Verified Student</span>
                      </>
                    )}
                    {verificationStatus === "PENDING" && (
                      <>
                        <Clock className="w-4 h-4 text-yellow-600" />
                        <span className="text-sm font-medium text-yellow-700">Verification Pending</span>
                      </>
                    )}
                    {verificationStatus === "REJECTED" && (
                      <>
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-medium text-red-700">Verification Rejected</span>
                      </>
                    )}
                  </div>
                  {verificationStatus === "PENDING" && (
                    <p className="text-xs text-gray-500 mt-1">
                      Your documents are being reviewed by our admin team.
                    </p>
                  )}
                  {verificationStatus === "REJECTED" && (
                    <p className="text-xs text-gray-500 mt-1">
                      Please re-submit your verification documents.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Role Switcher - Show if user has multiple roles */}
            {hasMultipleRoles && (
              <div className="mb-3 pb-3 border-b border-gray-200">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Switch Mode
                </div>
                {roleOptions
                  .filter((option) => option.available && option.role !== undefined)
                  .map((option) => (
                    <motion.div key={option.role} variants={itemVariants}>
                      <button
                        onClick={() => handleRoleSwitch(option.role as ActiveRole)}
                        className={`w-full flex items-center px-4 py-2.5 gap-3 hover:bg-gray-50/80 text-gray-700 text-sm transition-colors duration-150 relative group ${
                          activeRole === option.role ? "bg-indigo-50" : ""
                        }`}
                      >
                        <span className="flex-shrink-0">{option.icon}</span>
                        <span className="flex-1 text-left">{option.label}</span>
                        {activeRole === option.role && (
                          <Check size={16} className="text-indigo-600" />
                        )}
                        <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-transparent group-hover:bg-indigo-500 transition-all duration-200" />
                      </button>
                    </motion.div>
                  ))}
              </div>
            )}

            {/* Regular Menu Items */}
            {menuItems.map((section, sectionIndex) => {
              const visibleRoutes = section.routes.filter(
                (route) => route.show
              );
              if (visibleRoutes.length === 0) return null;

              return (
                <div key={sectionIndex} className="mb-2 last:mb-0">
                  {visibleRoutes.map((route) => (
                    <motion.div key={route.href} variants={itemVariants}>
                      <Link
                        href={route.href}
                        className="flex items-center px-4 py-2.5 gap-3 hover:bg-gray-50/80 text-gray-700 text-sm transition-colors duration-150 relative group"
                        onClick={closeMenu}
                      >
                        <span className="flex-shrink-0">{route.icon}</span>
                        <span className="flex-1">{route.label}</span>
                        <ChevronRight
                          size={16}
                          className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                        <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-transparent group-hover:bg-indigo-500 transition-all duration-200" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              );
            })}
          </div>

          <motion.div
            variants={itemVariants}
            className="mt-1 border-t border-gray-100"
          >
            <button
              onClick={() => {
                handleSignOut();
                closeMenu();
              }}
              className="flex items-center w-full px-4 py-3 gap-3 text-red-600 hover:bg-red-50/80 transition-colors duration-150 text-sm"
            >
              <LogOut size={18} />
              <span>Sign out</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UserMenu;
