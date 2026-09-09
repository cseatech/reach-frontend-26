import React, { useState, useEffect } from 'react';
import { getEventImageCandidates } from '../../utils/eventImage';

interface EventImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  eventName: string;
  fallbackSrc?: string;
}

export const EventImage: React.FC<EventImageProps> = ({
  eventName,
  fallbackSrc = '/events_images/placeholder.jpg',
  alt,
  className,
  ...props
}) => {
  const candidates = getEventImageCandidates(eventName);
  const [candidateIndex, setCandidateIndex] = useState<number>(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [eventName]);

  const handleError = () => {
    if (candidateIndex < candidates.length - 1) {
      setCandidateIndex((prev) => prev + 1);
    }
  };

  const currentSrc = candidates[candidateIndex] || fallbackSrc;

  return (
    <img
      src={currentSrc}
      alt={alt || eventName}
      onError={handleError}
      className={className}
      {...props}
    />
  );
};
