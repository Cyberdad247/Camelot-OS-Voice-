/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * In-App PWA Install Prompt Button
 */

import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../services/usePWAInstall';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, install } = usePWAInstall();

  if (!isInstallable) return null;

  return (
    <button
      id="pwa-install-button"
      onClick={install}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 ${className}`}
      title="Install Multi-Voice Router PWA to home screen or desktop for offline access"
    >
      <Download size={13} className="text-amber-400" />
      <span className="hidden sm:inline">Install App</span>
    </button>
  );
};
