---
description: 'Interaction and use cases for the seven OpenCaptcha challenge types.'
---

# Seven challenge types

| Type       | Interaction                               | Best for                  |
| ---------- | ----------------------------------------- | ------------------------- |
| `slide`    | Drag the piece into the gap               | General use, low friction |
| `words`    | Click target characters in order          | Fast character selection  |
| `icon`     | Click target icons in order               | Visual recognition        |
| `sentence` | Click the characters of a phrase in order | Semantic interaction      |
| `rotate`   | Rotate the image upright                  | Spatial interaction       |
| `concat`   | Align the image seam                      | Spatial interaction       |
| `pow`      | Invisible automatic check                 | No image assets needed    |

## How to choose

- **Default**: `smart`; the backend decides whether to pass silently or pick a challenge.
- **Fast interaction**: `words` / `icon` / `sentence`.
- **More spatial interaction**: `slide` / `rotate` / `concat`.
- **No image assets**: `pow`.

## Interaction notes

- **Slide**: drag the piece into the gap. The server checks the position and whether the drag track looks human.
- **Word / icon / sentence**: click the requested targets in order. The server checks positions and order.
- **Rotate**: rotate the image upright. The server validates the angle.
- **Align**: drag the slider to align the image seam. The server validates the offset.
- **Automatic check**: no interaction; the result is validated by the server.

For every challenge type, the correct answer stays on the server and is never included in the challenge response.

## Try it

[Open the live demo](/en/demo/) and switch between all seven types.
