---
description: 'Seven OpenCaptcha challenge types, answer shapes and validation notes.'
---

# Seven challenge types

| Type       | Interaction                               | Answer         | Track    |
| ---------- | ----------------------------------------- | -------------- | -------- |
| `slide`    | Drag the piece into the gap               | `{ x, y }`     | Required |
| `words`    | Click target characters in order          | `{ points }`   | No       |
| `icon`     | Click target icons in order               | `{ points }`   | No       |
| `sentence` | Click the characters of a phrase in order | `{ points }`   | No       |
| `rotate`   | Rotate the image upright                  | `{ angle }`    | No       |
| `concat`   | Align the image seam                      | `{ offset }`   | Required |
| `pow`      | Invisible proof of work                   | `{ solution }` | No       |

## How to choose

- **Default**: `smart`; the backend decides whether to pass silently.
- **Fast interaction**: `words` / `icon` / `sentence`.
- **More spatial interaction**: `slide` / `rotate` / `concat`.
- **No image assets**: `pow`.

## Notes

### Slide

Drag the piece into the gap. The server checks X/Y tolerance and whether the track looks human.

### Word / icon / sentence

Click the requested targets in order. `icon` and `sentence` share the `words` answer shape; only the content differs.

### Rotate

The image is pre-rotated. The correct angle must stay on the server, never in the response.

### Align

The right half is shifted horizontally. The user drags it back; the answer is measured in natural pixels.

### PoW

The server sends `salt` and `difficulty`; the client finds a SHA-256 nonce with leading zeroes. No image assets required.

## Try it

[Open the live demo](/en/demo/) and switch between all seven types.
