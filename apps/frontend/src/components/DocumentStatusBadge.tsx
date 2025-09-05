'use client';

import React, { useEffect, useState } from 'react';
import { useDocument } from '@/hooks/useDocument';

interface DocumentStatusBadgeProps {
  documentId: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  label: string;
  enabled?: boolean;
}

const DocumentStatusBadge: React.FC<DocumentStatusBadgeProps> = ({
  documentId,
  status,
  label,
  enabled = true,
}) => {
  const [needRefetch, setNeedRefetch] = useState(false);
  const [refetchCount, setRefetchCount] = useState(0);

  const { document } = useDocument(documentId, {
    enabled,
    staleTime: needRefetch ? 0 : 5 * 60 * 1000, // 0 when needRefetch is true, 5 minutes otherwise
    refetchInterval: needRefetch ? Math.min(1000 * Math.pow(1.5, refetchCount), 10000) : false, // Growing interval, max 10 seconds
    refetchIntervalInBackground: needRefetch,
  });

  // Check if we need to continue refetching based on processing status
  useEffect(() => {
    if (document) {
      const shouldRefetch = document.dataProcessingStatus === 'PENDING';
      setNeedRefetch(shouldRefetch);

      if (shouldRefetch) {
        setRefetchCount((prev) => prev + 1);
      } else {
        setRefetchCount(0);
      }
    }
  }, [document]);

  // Use the real-time status from the hook if available, otherwise fall back to the prop
  const currentStatus = document?.dataProcessingStatus || status;

  const getStatusBadge = (status: 'SUCCESS' | 'FAILED' | 'PENDING', label: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'SUCCESS':
        return (
          <span className={`${baseClasses} bg-green-100 text-green-800`}>
            {label}: Success
          </span>
        );
      case 'FAILED':
        return (
          <span className={`${baseClasses} bg-red-100 text-red-800`}>
            {label}: Failed
          </span>
        );
      case 'PENDING':
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-800 flex items-center`}>
            <div className="animate-spin rounded-full h-3 w-3 border-b border-yellow-600 mr-1"></div>
            {label}: Pending
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gray-100 text-gray-800`}>
            {label}: Unknown
          </span>
        );
    }
  };

  return getStatusBadge(currentStatus, label);
};

export default DocumentStatusBadge;
