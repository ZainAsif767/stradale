import { brand } from "./instrument"

export function Brand({ className }: { className?: string }) {
  return (
    <span className={className ? `wordmark ${className}` : "wordmark"}>
      <svg aria-hidden="true" viewBox="0 0 35 16">
        <path d="M8 0h7L7 16H0zm10 0h7l-8 16h-7zm10 0h7l-8 16h-7z" />
      </svg>
      {brand}
    </span>
  )
}

const rotation = {
  right: 0,
  left: 180,
  up: -90,
  down: 90,
  "up-right": -45,
  "down-right": 45,
}

type ArrowProps = {
  direction?: keyof typeof rotation
  size?: number
  className?: string
}

export function Arrow({ direction = "right", size = 20, className }: ArrowProps) {
  return (
    <svg
      aria-hidden="true"
      data-arrow={direction}
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="square"
    >
      <path d="M2 12h19m-7-7 7 7-7 7" transform={`rotate(${rotation[direction]} 12 12)`} />
    </svg>
  )
}
