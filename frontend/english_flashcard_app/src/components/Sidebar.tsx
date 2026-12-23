import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import type { RootState } from "../stores/store";

const Sidebar = () => {
  const { isOpen } = useSelector((state: RootState) => state.sidebar);
  const location = useLocation();

  const isActive = (path: string | readonly string[]) => {
    if (typeof path === "string") {
      return location.pathname.includes(path);
    }
    return path.some((p) => location.pathname.includes(p));
  };

  return (
    <nav
      className={`bg-dark text-white sidebar ${
        isOpen ? "show-sidebar" : ""
      } d-xl-block`}
    >
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link
            className={`nav-link text-start text-white sidebar-link ${
              isActive("dashboard") ? "active" : ""
            }`}
            to="/dashboard"
          >
            Dashboard
          </Link>
        </li>
        <li className="nav-item">
          <Link
            className={`nav-link text-start text-white sidebar-link ${
              isActive(["topic", "vocab"]) ? "active" : ""
            }`}
            to="/topics"
          >
            Topics
          </Link>
        </li>
        <li className="nav-item">
          <Link
            className={`nav-link text-start text-white sidebar-link ${
              isActive(["settings"]) ? "active" : ""
            }`}
            to="/settings"
          >
            Settings
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Sidebar;
