import { X } from "lucide-react"
import { useNavigate } from "react-router-dom"

type Props = {
    isOpen: boolean
    onClose: () => void
}

export default function AuthModal({
    isOpen,
    onClose,
}: Props) {

    const navigate = useNavigate()

    if (!isOpen) return null

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center">

            {/* Backdrop */}
            <div
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md mx-4 bg-white dark:bg-[#0f172a] rounded-3xl p-8 shadow-2xl">

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <X size={22} />
                </button>

                <div className="text-center mb-8">

                    <h2 className="text-3xl font-bold mb-2">
                        Welcome to Nexora
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400">
                        Choose how you'd like to continue
                    </p>

                </div>

                <div className="space-y-4">

                    <button
                        onClick={() => navigate("/login")}
                        className="
              w-full
              py-3
              rounded-2xl
              bg-cyan-500
              hover:bg-cyan-400
              text-white
              font-bold
              transition-all
            "
                    >
                        Login
                    </button>

                    <button
                        onClick={() => navigate("/register")}
                        className="
              w-full
              py-3
              rounded-2xl
              border
              border-cyan-500
              text-cyan-500
              hover:bg-cyan-500/10
              font-bold
              transition-all
            "
                    >
                        Create Account
                    </button>

                </div>

            </div>

        </div>
    )
}