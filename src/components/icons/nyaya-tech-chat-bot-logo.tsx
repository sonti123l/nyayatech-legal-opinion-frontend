export function CustomIcon() {
  return (
    <div className="bg-black p-2 rounded-full inline-flex items-center justify-center">
      <svg
        width={20}
        height={20}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Circle */}
        <circle cx={10} cy={10} r={10} fill="black" />

        {/* Letter/Path */}
        <path
          d="M15.314 27V14.4H17.114L23.54 24.066V14.4H25.34V27H23.54L17.114 17.352V27H15.314Z"
          fill="white"
        />
      </svg>
    </div>
  );
}
