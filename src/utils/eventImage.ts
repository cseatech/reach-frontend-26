export function getEventImage(eventName: string): string {
  if (!eventName) return '/events_images/placeholder.jpg';
  if(eventName==='Polyglot:Adapt (ACM)') return '/events_images/polyglot.png';
  return `/events_images/${eventName.replace(/\s+/g, '_').toLowerCase()}.png`;
  
}
