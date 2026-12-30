import type { CSSProperties, ReactNode, Ref } from "react"
import Image, { getImageProps } from "next/image"
import { cx } from "../cx"
import { lightFor, windowMask } from "./lights"
import { Torch, type TorchHandle } from "./Torch"
import styles from "./Plate.module.css"

export type Photo = { src: string; alt: string; width: number; height: number }

type PlateProps = {
  photo: Photo
  grade?: "night" | "dusk"
  /** "subject" covers, but on narrow screens stops zooming once the car would be cut off. */
  fit?: "subject" | "cover"
  /** Photo point to keep in view, % of the photo. Defaults to the subject's centre. */
  position?: [number, number]
  /** Where on the plate that point should sit, % of the plate. */
  place?: [number, number]
  priority?: boolean
  torch?: boolean
  /** Where the torch rests, % of the photo. */
  rest?: [number, number]
  /** Steers the torch: aim(x, y) and release(), % of the photo. */
  torchRef?: Ref<TorchHandle>
  /** Where the light is, % of the photo, on every frame it moves. */
  onLight?: (x: number, y: number) => void
  /** Adds the travelling blade of light; drive it with --blade 0..1. */
  blade?: boolean
  /** Extra layers in photo coordinates: they pan and scale with the photograph. */
  onPhoto?: ReactNode
  className?: string
  style?: CSSProperties
  ref?: Ref<HTMLDivElement>
  children?: ReactNode
}

export function Plate({
  photo,
  grade = "night",
  fit = "subject",
  position,
  place,
  priority = false,
  torch = false,
  rest,
  torchRef,
  onLight,
  blade = false,
  onPhoto,
  className,
  style,
  ref,
  children
}: PlateProps) {
  const light = lightFor(photo.src)
  const [fx, fy] = position ?? light.focus
  const vars = {
    "--ratio": photo.width / photo.height,
    "--fx0": fx / 100,
    "--fy0": fy / 100,
    "--subject0": light.subject,
    "--sx": `${light.spill[0]}%`,
    "--sy": `${light.spill[1]}%`,
    "--room-gain": light.room,
    "--key-gain": light.key,
    "--bite": light.bite,
    "--window": windowMask(light, photo.width, photo.height),
    ...(place && { "--ax0": place[0] / 100, "--ay0": place[1] / 100 }),
    ...style
  } as CSSProperties
  const [rx, ry] = rest ?? light.focus
  const layer = { src: photo.src, width: photo.width, height: photo.height, sizes: "100vw", draggable: false }
  // Same file as the room layer. Not a second <Image>: Next tracks LCP by src, and the last one rendered would hide the priority.
  const { props: copy } = getImageProps({ ...layer, alt: "" })
  const lit = <img {...copy} alt="" aria-hidden className={styles.photo} loading={priority ? "eager" : "lazy"} />

  return (
    <div ref={ref} className={cx(styles.plate, className)} data-grade={grade} data-fit={fit} style={vars}>
      <div className={styles.frame} data-plate-frame="">
        <div className={styles.room}>
          <Image {...layer} alt={photo.alt} className={styles.photo} priority={priority} fetchPriority={priority ? "high" : undefined} />
        </div>
        <div className={styles.falloff} />
        <div className={styles.key}>{lit}</div>
        {blade && (
          <div className={styles.blade}>
            <div className={styles.slit}>{lit}</div>
          </div>
        )}
        {torch && (
          <Torch ref={torchRef} onLight={onLight} rest={[rx, ry]} className={styles.torch}>
            {lit}
          </Torch>
        )}
        {onPhoto}
        <div className={styles.edges} />
      </div>
      <div className={styles.lens} />
      {children != null && <div className={styles.slot}>{children}</div>}
    </div>
  )
}
