import { motion } from "framer-motion";
import { TrendingUp, Users, DollarSign, AlertTriangle } from "lucide-react";

const examples = [
  {
    icon: TrendingUp,
    title: "Revenue trends",
    hint: "Compare last quarter's revenue with current projections.",
    prompt: "Compare last quarter's revenue with current projections.",
  },
  {
    icon: Users,
    title: "Customer churn",
    hint: "Identify segments with high churn risk in the last 30 days.",
    prompt: "Identify customer segments with high churn risk in the last 30 days.",
  },
  {
    icon: DollarSign,
    title: "Pipeline health",
    hint: "Break down the sales pipeline by stage and region.",
    prompt: "Break down the current sales pipeline by stage and region.",
  },
  {
    icon: AlertTriangle,
    title: "Executive risks",
    hint: "Surface operational risks leadership should know this week.",
    prompt: "What operational risks should leadership know about this week?",
  },
];

interface Props {
  onPick: (q: string) => void;
}

export function WelcomeScreen({ onPick }: Props) {
  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 pb-24 pt-12">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-20 right-0 h-[500px] w-[500px] rounded-full bg-indigo-500/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute top-40 left-10 h-[400px] w-[400px] rounded-full bg-violet-500/[0.06] blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
        className="relative flex flex-col items-center text-center"
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/[0.06] px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-indigo-300">
          <span className="h-1 w-1 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
          Executive Intelligence
        </div>
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
          Analyze your business with{" "}
          <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-indigo-400 bg-clip-text text-transparent">
            intelligent context.
          </span>
        </h1>
        <p className="mt-5 max-w-xl text-balance text-[15px] leading-relaxed text-muted-foreground md:text-base">
          Ask natural-language questions about your company's operations,
          pipeline, revenue and performance — and get boardroom-ready insights.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
        }}
        className="relative mt-12 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {examples.map((ex) => (
          <motion.button
            key={ex.title}
            variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.25 }}
            onClick={() => onPick(ex.prompt)}
            className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-left backdrop-blur-sm transition-all hover:border-indigo-500/30 hover:bg-white/[0.04]"
          >
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-500/0 via-transparent to-violet-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-muted-foreground transition-all group-hover:bg-indigo-500/15 group-hover:text-indigo-300">
              <ex.icon className="h-4 w-4" />
            </div>
            <div className="text-sm font-semibold text-foreground">{ex.title}</div>
            <div className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {ex.hint}
            </div>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
