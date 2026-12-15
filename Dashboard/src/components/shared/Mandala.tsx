const OUTER_PETALS = Array.from({ length: 16 }, (_, index) => index * 22.5)
const INNER_PETALS = Array.from({ length: 8 }, (_, index) => index * 45)

const Mandala = ({ className }: { className?: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      fill="none"
      stroke="#1F2B26"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <defs>
        <path
          id="petal-outer"
          d="M200 8 C224 44 224 88 200 122 C176 88 176 44 200 8Z"
        />
        <path
          id="petal-inner"
          d="M200 126 C218 142 218 160 200 172 C182 160 182 142 200 126Z"
        />
      </defs>
      <g strokeOpacity=".7">
        <circle cx="200" cy="200" r="197" />
        <circle cx="200" cy="200" r="191" />
      </g>
      {OUTER_PETALS.map((angle) => (
        <use
          key={`outer-${angle}`}
          href="#petal-outer"
          transform={`rotate(${angle} 200 200)`}
        />
      ))}
      <circle cx="200" cy="200" r="78" fill="#FBC498" />
      <circle
        cx="200"
        cy="200"
        r="84"
        strokeDasharray="1.5 5"
        strokeLinecap="round"
      />
      <g fill="#FAC461">
        {INNER_PETALS.map((angle) => (
          <use
            key={`inner-${angle}`}
            href="#petal-inner"
            transform={`rotate(${angle} 200 200)`}
          />
        ))}
      </g>
      <circle cx="200" cy="200" r="26" fill="#AEC4B8" />
      <circle cx="200" cy="200" r="9" fill="#1F2B26" />
    </svg>
  )
}

export default Mandala
