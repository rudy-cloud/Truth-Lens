import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, EyeOff, Loader2, Info, Cloud, XCircle, Search, ExternalLink, HelpCircle, Lock, Server } from 'lucide-react';
import { AnalysisResult, ReliabilityStatus } from '../types';

interface StatusBadgeProps {
  result: AnalysisResult | null;
  loading: boolean;
  imageUrl: string;
  onDeepScan: () => void;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ result, loading, imageUrl, onDeepScan }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleReverseSearch = (e: React.MouseEvent) => {
    e.stopPropagation();
    const searchUrl = `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imageUrl)}`;
    window.open(searchUrl, '_blank');
  };

  const handleDeepScanClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeepScan();
  };

  // Loading State
  if (loading || (!result && loading)) {
    return (
      <div className="absolute top-3 left-3 z-10 animate-pulse">
        <div className="bg-black/50 backdrop-blur-md rounded-full p-2 text-white shadow-lg border border-white/20">
          <Loader2 size={20} className="animate-spin" />
        </div>
      </div>
    );
  }

  if (!result) return null;

  // Determine Visuals based on Status
  let config = {
    color: 'bg-gray-500',
    icon: <Info size={18} />,
    label: 'Analyzing',
    borderColor: 'border-gray-400'
  };

  switch (result.status) {
    case ReliabilityStatus.VERIFIED:
      config = {
        color: 'bg-emerald-500',
        icon: <ShieldCheck size={18} fill="currentColor" className="text-white" />,
        label: 'Verified Source',
        borderColor: 'border-emerald-300'
      };
      if (result.verificationSource === 'cloud_ledger') {
        config.icon = <Cloud size={18} fill="currentColor" className="text-white" />;
        config.label = 'Cloud Matched';
      }
      break;
    case ReliabilityStatus.MANIPULATED:
      const aiProb = result.ai ? (result.ai.probability * 100).toFixed(1) : '>95';
      config = {
        color: 'bg-red-600',
        icon: <AlertTriangle size={18} fill="currentColor" className="text-white" />,
        label: `AI Generated (${aiProb}%)`,
        borderColor: 'border-red-400'
      };
      break;
    case ReliabilityStatus.SUSPICIOUS:
      const susProb = result.ai ? (result.ai.probability * 100).toFixed(1) : '~70';
      config = {
        color: 'bg-orange-500',
        icon: <HelpCircle size={18} className="text-white" />,
        label: `Suspicious (${susProb}%)`,
        borderColor: 'border-orange-300'
      };
      break;
    case ReliabilityStatus.UNKNOWN:
      config = {
        color: 'bg-amber-400',
        icon: <EyeOff size={18} className="text-white" />,
        label: 'Unverified',
        borderColor: 'border-amber-300'
      };
      break;
    case ReliabilityStatus.ERROR:
      config = {
        color: 'bg-gray-700',
        icon: <XCircle size={18} className="text-white" />,
        label: 'Error',
        borderColor: 'border-gray-500'
      };
      break;
  }

  return (
    <div 
      className="absolute top-3 left-3 z-20 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* The Icon Badge */}
      <div 
        className={`
          flex items-center justify-center w-10 h-10 rounded-full 
          shadow-[0_4px_12px_rgba(0,0,0,0.3)] text-white cursor-pointer
          transition-all duration-300 ease-out
          ${config.color} ${isHovered ? 'scale-110 ring-4 ring-white/30' : 'ring-2 ring-white/20'}
        `}
      >
        {config.icon}
      </div>

      {/* The "Truth Card" Tooltip */}
      <div 
        className={`
          absolute top-12 left-0 w-64 p-0 rounded-xl overflow-hidden
          bg-white/95 backdrop-blur-xl shadow-2xl
          transform transition-all duration-300 origin-top-left
          border border-gray-100
          ${isHovered ? 'opacity-100 scale-100 translate-y-2' : 'opacity-0 scale-95 translate-y-0 pointer-events-none'}
        `}
      >
        {/* Card Header */}
        <div className={`px-4 py-3 ${config.color} text-white`}>
          <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
            {config.icon}
            <span>{config.label}</span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 text-xs text-gray-700 space-y-3">
          
          {/* Privacy Indicator Header */}
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2">
             <div className="flex items-center gap-1.5 text-gray-500">
               {result.scanMode === 'local' ? <Lock size={10} /> : <Server size={10} />}
               <span className="font-semibold">{result.scanMode === 'local' ? 'On-Device Analysis' : 'Cloud Verified'}</span>
             </div>
             {result.scanMode === 'local' && (
               <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Private</span>
             )}
          </div>

          {result.status === ReliabilityStatus.VERIFIED && result.c2pa && (
            <>
              {result.verificationSource === 'cloud_ledger' && (
                <div className="bg-blue-50 text-blue-800 p-2 rounded border border-blue-100 mb-2">
                  <p className="font-semibold flex items-center gap-1">
                    <Cloud size={12} /> Soft Binding
                  </p>
                  <p className="opacity-90 leading-tight mt-1">
                    Metadata was stripped but recovered via Content Ledger match.
                  </p>
                </div>
              )}
              
              <div className="space-y-1">
                <p className="font-semibold text-gray-900">Signed By</p>
                <p className="font-mono text-[10px] bg-gray-100 p-1 rounded border border-gray-200 truncate">
                  {result.c2pa.signer}
                </p>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-gray-500">Device</span>
                <span className="font-medium text-gray-900">{result.c2pa.cameraModel}</span>
              </div>
            </>
          )}

          {result.status === ReliabilityStatus.MANIPULATED && result.ai && (
            <>
              <div className="space-y-1">
                <p className="font-semibold text-gray-900">Analysis Confidence</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${(result.ai.probability * 100).toFixed(0)}%` }}
                  ></div>
                </div>
                <p className="text-right text-red-600 font-bold">
                  {(result.ai.probability * 100).toFixed(1)}% Artificial
                </p>
              </div>
              <p className="text-gray-500">
                {result.scanMode === 'local' 
                  ? "Local analysis detects high probability of manipulation."
                  : "Deep cloud analysis confirms AI generation signatures."}
              </p>
            </>
          )}

          {result.status === ReliabilityStatus.SUSPICIOUS && result.ai && (
            <>
              <div className="bg-orange-50 text-orange-800 p-2 rounded border border-orange-100">
                <p className="font-semibold">Inconclusive Results</p>
                <p className="mt-1 opacity-90">
                  AI Probability is elevated ({(result.ai.probability * 100).toFixed(1)}%), but not definitive.
                </p>
              </div>
            </>
          )}

          {result.status === ReliabilityStatus.UNKNOWN && (
            <>
              <p className="leading-relaxed">
                No cryptographic signature found.
              </p>
            </>
          )}

          {/* Deep Scan Action - Only if Local and not already definitively C2PA verified */}
          {result.scanMode === 'local' && result.status !== ReliabilityStatus.VERIFIED && (
             <div className="pt-2 border-t border-gray-100">
                <button 
                  onClick={handleDeepScanClick}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded shadow-sm transition-colors"
                >
                  <Cloud size={12} />
                  <span className="font-medium">Deep Scan</span>
                </button>
                <p className="text-center text-[9px] text-gray-400 mt-1">
                  Sends image hash to cloud server for analysis.
                </p>
             </div>
          )}

          {/* Reverse Search Action */}
          <div className="pt-2 border-t border-gray-100">
            <button 
              onClick={handleReverseSearch}
              className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-700 py-1.5 rounded transition-colors"
            >
              <Search size={12} />
              <span className="font-medium">Context Check</span>
              <ExternalLink size={10} />
            </button>
          </div>

          {/* Timestamp Footer */}
          <div className="pt-2 mt-1 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400">
            <span>{result.verificationSource || 'Local Analysis'}</span>
            <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusBadge;