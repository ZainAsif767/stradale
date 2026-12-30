import type { Photo } from "./types"

export const photos = {
  approach: {
    src: "/tipo-01/hero-01-approach.jpg",
    alt: "The satin titanium Tipo 01 noses out of a travertine arch, its bare carbon splitter just above the paving.",
    width: 1280,
    height: 720,
  },
  profile: {
    src: "/tipo-01/hero-02-profile.jpg",
    alt: "The Tipo 01 from its left side, nose to the left: low canopy, a deep intake behind the door and a wing over the tail.",
    width: 1280,
    height: 720,
  },
  v12: {
    src: "/tipo-01/hero-03-v12.jpg",
    alt: "The V12 from above: two rows of machined intake trumpets, creased gold foil on both sides and exhaust headers turned blue and violet.",
    width: 1280,
    height: 720,
  },
  monocoque: {
    src: "/tipo-01/plate-01-monocoque.jpg",
    alt: "A black carbon shell on travertine, with a machined metal suspension assembly full of round holes resting against it.",
    width: 1152,
    height: 864,
  },
  aero: {
    src: "/tipo-01/plate-02-aero.jpg",
    alt: "The tail from low down: tall carbon diffuser strakes beside four heat-blued exhaust outlets, stacked two over two.",
    width: 1152,
    height: 864,
  },
  cockpit: {
    src: "/tipo-01/plate-03-cockpit.jpg",
    alt: "The cockpit: a carbon bucket seat, a gear lever on a bare aluminium linkage and a yoke wheel around one round dial.",
    width: 1152,
    height: 864,
  },
} as const satisfies Record<string, Photo>
