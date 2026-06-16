interface CalorieRingProps {
  calories: number
  goal:     number
  size?:    number
}

const RADIUS = 34
const C = 2 * Math.PI * RADIUS // ≈ 213.63

export default function CalorieRing({ calories, goal, size = 120 }: CalorieRingProps) {
  const strokeDashoffset = C * (1 - Math.min(calories / goal, 1))
  const stroke           = calories > goal ? '#D85A30' : '#1D9E75'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-label={`${calories.toLocaleString('th-TH')} จาก ${goal.toLocaleString('th-TH')} แคลอรี่`}
      role="img"
    >
      {/* Track ring */}
      <circle
        cx="40" cy="40" r={RADIUS}
        fill="none"
        stroke="#E8E6E0"
        strokeWidth="6"
      />
      {/* Progress ring — starts at 12 o'clock via rotate(-90) */}
      <circle
        cx="40" cy="40" r={RADIUS}
        fill="none"
        stroke={stroke}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 40 40)"
        style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
      />
      {/* Calorie count */}
      <text
        x="40" y="35"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="14"
        fontWeight="700"
        fill="#1a1a18"
      >
        {calories.toLocaleString('th-TH')}
      </text>
      {/* Sub-label */}
      <text
        x="40" y="50"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="7.5"
        fill="#5F5E5A"
      >
        / {goal.toLocaleString('th-TH')} kcal
      </text>
    </svg>
  )
}
