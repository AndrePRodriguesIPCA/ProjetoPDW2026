import {Link} from "react-router"

export default function GameButton({to, children, variant = "secondary"}) {
  return (
    <Link to={to} className={`game-button game-button--${variant}`}>
      {children}
    </Link>
  )
}