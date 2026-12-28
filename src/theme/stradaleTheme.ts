import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral/built"

export const stradaleTheme = defineTheme({
  extends: neutralTheme,
  name: "stradale",
  radius: { base: 6, multiplier: 1 },
  typography: {
    body: { family: "var(--stradale-sans)", fallbacks: "sans-serif" },
    heading: { family: "var(--stradale-sans)", fallbacks: "sans-serif" },
    code: { family: "var(--stradale-mono)", fallbacks: "monospace" }
  },
  adaptations: {
    rules: [{
      when: { width: { below: "sm" } },
      value: {
        components: {
          tab: {
            base: {
              paddingInline: "var(--spacing-1-5)",
              fontSize: "clamp(0.75rem, 3.55vw, var(--font-size-sm))"
            }
          }
        }
      }
    }]
  },
  tokens: {
    "--color-background-body": ["#f6f4ee", "#141515"],
    "--color-background-surface": ["#ffffff", "#1b1f22"],
    "--color-background-card": ["#ffffff", "#1b1f22"],
    "--color-background-muted": ["#ece9e1", "#262b2e"],
    "--color-text-primary": ["#201f1c", "#f5f5ef"],
    "--color-text-secondary": ["#67645e", "#b1b7b9"],
    "--color-text-accent": ["#b43b21", "#ff7063"],
    "--color-border": ["#d6d2ca", "#3c4245"],
    "--color-border-emphasized": ["#b9bcb9", "#636b71"],
    "--color-border-control": ["#a4a6a3", "#788087"],
    "--color-accent": ["#b43b21", "#e03e32"],
    "--color-on-accent": "#ffffff",
    "--color-accent-muted": ["#faeae7", "#412320"],
    "--color-icon-accent": ["#b43b21", "#ff7063"]
  },
  localTokens: {
    "--font-editorial": "var(--stradale-serif, serif)",
    "--film-white": "#fffcf6",
    "--film-shadow": ["#17120d", "#090c10"],
    "--film-grade": ["#17120d12", "#090c103d"],
    "--film-mark": "#f26944",
    "--page-gutter": "6vw",
    "--page-space": "clamp(6.5rem, 10vw, 12.5rem)",
    "--hairline": "0.0625rem",
    "--caption-size": "clamp(0.65rem, 0.76vw, 0.8rem)",
    "--ink": ["#201f1c", "#f5f5ef"],
    "--draft-paper": ["#fbfbf9", "#181c1f"],
    "--signal": ["#c54427", "#ff6152"],
    "--graph-blue": ["#326987", "#7eb5d2"],
    "--graph-gold": ["#996917", "#edbe69"]
  }
})
