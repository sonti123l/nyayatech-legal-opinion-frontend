export default function BackToGeneration({
  classname,
}: {
  classname: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      className={classname}
    >
      <path
        stroke="currentColor"
        strokeDasharray="10"
        strokeDashoffset="10"
        strokeLinecap="round"
        strokeWidth="4"
        d="M9 12L14 7M9 12L14 17"
        fill="currentColor"
      >
        <animate
          fill="freeze"
          attributeName="stroke-dashoffset"
          dur="0.3s"
          values="8;0"
        />
      </path>
    </svg>
  );
}
