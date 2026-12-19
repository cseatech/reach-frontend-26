import React,{useState} from 'react';
import { getEventImage } from '../../utils/eventImage';

interface EventImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  eventName: string;
  fallbackSrc?: string;
}

export const EventImage: React.FC<EventImageProps> = ({
  eventName,
  fallbackSrc = '/events_images/placeholder.jpg',
  alt,
  className,
  decoding = 'async',
  loading = 'lazy',
  ...props
}) => {
  const imgSrc = getEventImage(eventName);
  const [currentSrc, setCurrentSrc] = useState(imgSrc);

  const handleError = () => {
    setCurrentSrc(fallbackSrc);
  };
  return (
    <img
      src={currentSrc}
      alt={alt || eventName}
      decoding={decoding}
      loading={loading}
      onError={handleError}
      className={className}
      {...props}
    />
  );
};
