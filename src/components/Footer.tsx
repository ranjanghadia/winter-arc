import React from 'react';
import { Link } from 'react-router-dom';
import { ARC_CONFIG } from '../config/arcConfig';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-900 bg-[#04060d] text-slate-400 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-extrabold text-xs">
                ❄
              </div>
              <span className="font-extrabold tracking-wider text-white text-lg">
                {ARC_CONFIG.appName}
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed mb-4">
              &ldquo;{ARC_CONFIG.tagline}&rdquo;
            </p>
            <p className="text-xs text-slate-500 max-w-md">
              A 90-day seasonal discipline protocol engineered for high performers, software engineers, and athletes seeking complete bodily and mental sovereignty.
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4 font-mono-nums">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-cyan-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Features & Protocols
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-cyan-300 transition-colors">
                  The Winter Philosophy
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-cyan-300 transition-colors">
                  Initiate Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-cyan-300 transition-colors">
                  Start 90-Day Arc
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Disciplines */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4 font-mono-nums">
              Core Pillars
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Ironclad Goals
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Atomic Habits
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Progress Auditing
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Deep Work Coding
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  Physical Conditioning
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-300 transition-colors">
                  High-Signal Study
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {ARC_CONFIG.year} {ARC_CONFIG.appName}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span>Non-Negotiable Execution</span>
            <span aria-hidden="true">·</span>
            <span>90-Day Standard</span>
            <span aria-hidden="true">·</span>
            <span>Zero Excuses</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
