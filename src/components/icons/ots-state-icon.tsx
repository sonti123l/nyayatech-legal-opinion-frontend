import React from "react";

const OtsStateIcon = ({ className }: { className?: string }) => {
  const pathStyle: React.CSSProperties = {
    fill: "none",
    stroke: "#000000",
    strokeWidth: 30,
    strokeLinecap: "butt",
    strokeLinejoin: "miter",
    strokeMiterlimit: 10,
    strokeDasharray: "none",
    strokeOpacity: 1,
  };

  return (
    <svg
      className={className}
      version="1.1"
      id="svg111"
      xmlSpace="preserve"
      width="682.66669"
      height="682.66669"
      viewBox="0 0 682.66669 682.66669"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs id="defs115">
        <clipPath clipPathUnits="userSpaceOnUse" id="clipPath125">
          <path d="M 0,512 H 512 V 0 H 0 Z" id="path123" />
        </clipPath>
      </defs>
      <g id="g117" transform="matrix(1.3333333,0,0,-1.3333333,0,682.66667)">
        <g id="g119">
          <g id="g121" clipPath="url(#clipPath125)">
            <g id="g127" transform="translate(205.6464,303.9881)">
              <path
                d="m 0,0 -74.102,26.248 h -80.037 v -47.741 l -36.508,-36.509 v -118.319 l 55.445,-55.445 h 94.801 L 3.128,-277.93 h 47.391 v 27.558 l 34.81,29.145 h 74.714 l 18.605,-67.757 h 63.54 l -21.064,86.354 25.977,49.847 v 86.356 l 44.231,76.525 v 43.53 H 249.208 L 187.775,-3.24 174.436,-50.279 H 98.782 l -18.58,26.495"
                style={pathStyle}
                id="path129"
              />
            </g>
            <g id="g131" transform="translate(351.0334,401.9689)">
              <path
                d="m 0,0 c 0,-69.236 -95.034,-151.072 -95.034,-151.072 0,0 -95.034,81.836 -95.034,151.072 0,52.486 42.548,95.034 95.034,95.034 C -42.548,95.034 0,52.486 0,0 Z"
                style={pathStyle}
                id="path133"
              />
            </g>
            <g id="g135" transform="translate(286.0192,401.9689)">
              <path
                d="m 0,0 c 0,-16.587 -13.446,-30.033 -30.033,-30.033 -16.587,0 -30.033,13.446 -30.033,30.033 0,16.587 13.446,30.033 30.033,30.033 C -13.446,30.033 0,16.587 0,0 Z"
                style={pathStyle}
                id="path137"
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};

export default OtsStateIcon;
