import { motion } from 'motion/react'
import type { FamRuleView } from '@/application/views'
import { useData } from '@/presentation/providers/DataContext'
import { GameImage } from '@/presentation/components/ui/GameImage'

/** ファムトリック 1 つ。押すと裏返って、効果の文が見える。 */
export function FamRuleCard({ rule, index }: { rule: FamRuleView; index: number }) {
  const { image } = useData()
  const src = image('fam_rules', rule.id)
  return (
    <motion.article
      className="glass-card group relative h-full overflow-hidden rounded-3xl"
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-hell/30 via-bar-velvet to-sin/30">
        {src ? (
          <GameImage
            src={src}
            alt=""
            className="h-full w-full"
            imgClassName="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <span
            aria-hidden
            className="font-display absolute inset-0 flex items-center justify-center text-6xl font-black text-white/10"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bar-ink via-bar-ink/20 to-transparent" />
        <span className="absolute top-3 left-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white/70">
          #{rule.id}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-bold">{rule.name}</h3>
        <p className="text-muted mt-1.5 text-sm leading-relaxed">{rule.description}</p>
      </div>
    </motion.article>
  )
}
