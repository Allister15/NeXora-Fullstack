import { motion } from "framer-motion"

type Props = {
  children: React.ReactNode
}

export default function PageWrapper({ children }: Props) {
  return (

    <motion.div

      initial={{
        opacity: 0,
        y: 20,
      }}

      animate={{
        opacity: 1,
        y: 0,
      }}

      transition={{
        duration: 0.3,
      }}

      // `min-w-0` ensures grid/flex children with long strings shrink to fit
      // rather than pushing the page beyond the viewport. `break-words` is a
      // page-wide safety net so any forgotten string can never overflow.
      className="w-full min-w-0 [overflow-wrap:anywhere] break-words"
    >

      {children}

    </motion.div>
  )
}