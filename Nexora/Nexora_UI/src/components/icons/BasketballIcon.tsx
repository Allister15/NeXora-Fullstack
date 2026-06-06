// Lucide-react ships with `Volleyball` but not `Basketball` in this version,
// so this is a hand-rolled basketball mark that follows the exact lucide
// drawing conventions: viewBox 24×24, currentColor stroke, round caps & joins,
// 2px stroke width — so it sits next to other Lucide icons without looking
// stylistically off.

type Props = React.SVGProps<SVGSVGElement> & {
  size?: number
}

export default function BasketballIcon({
  size = 24,
  ...rest
}: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {/* Ball outline */}
      <circle cx="12" cy="12" r="10" />
      {/* Vertical seam */}
      <path d="M12 2v20" />
      {/* Horizontal seam */}
      <path d="M2 12h20" />
      {/* Curved side seams that give the basketball its recognisable look */}
      <path d="M4.93 4.93C7.5 7.5 9 9.75 9 12s-1.5 4.5-4.07 7.07" />
      <path d="M19.07 4.93C16.5 7.5 15 9.75 15 12s1.5 4.5 4.07 7.07" />
    </svg>
  )
}
