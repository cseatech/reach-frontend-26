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
      onError={handleError}
      className={className}
      {...props}
    />
  );
};
