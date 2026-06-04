export const generateRandomLightColor = () => {
  const hue = Math.floor(Math.random() * 360);       
  const saturation = 25 + Math.random() * 15;        
  const lightness = 88 + Math.random() * 7;       
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};
