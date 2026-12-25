import type { CSSProperties } from 'react'
import { shapeByKey, type ShapeKey } from '#/lib/shapes'

/** A white, soft-edged silhouette, the way an object shows up on a sun print. */
export function Photogram({ shape, className = '', style }: { shape: ShapeKey; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`photogram ${className}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false" style={style}>
      <path d={shapeByKey[shape].d} />
    </svg>
  )
}
