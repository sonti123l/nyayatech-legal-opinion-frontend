import React from "react";

interface EditAiIconProps {
  className?: string; // for Tailwind or custom styling
  width?: number;
  height?: number;
  fill?: string;
}

const EditAiIcon: React.FC<EditAiIconProps> = ({
  className = "",
  width = 24,
  height = 24,
  fill = "currentColor",
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill={fill}
    className={className}
  >
    <path d="M3 21v-3.75l11-11 3.75 3.75-11 11H3zm16.707-13.293c.39-.39.39-1.024 0-1.414l-2.707-2.707a.997.997 0 00-1.414 0l-1.586 1.586 3.75 3.75 1.957-1.215z"/>
  </svg>
);

export default EditAiIcon;
