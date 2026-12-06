---
title: Gambit Research Cipher
date: 2026-07-07
---

[Gambit Research](https://gambitresearch.com/quiz) has a puzzle on their site: a grid of 150 numbers that supposedly hides a message to help you land a job there.

```
158  94 202 194 104 138 118  60 205 196  96 208 183 109 211
194  90 210 191 104 204 201  25 196 197 107 126 201 104 202
204  98 204 189  25 210 190  94 126 157  90 203 184  98 210
118  92 198 183 101 202 187 103 197 187  39 126 166 101 195
183 108 195 118 108 195 196  93 126 207 104 211 200  25 209
197 101 211 202  98 205 196  25 191 196  93 126 153  79 126
202 104 126 191  92 191 196  92 205 186  94 158 189  90 203
184  98 210 200  94 209 187  90 208 185  97 140 185 104 203
118 106 211 197 109 199 196  96 126 200  94 196 187 107 195
196  92 195 144  25 142 142  44 196 134  93 193 138  41 142
```

The page source includes the function that generated it.

```typescript
// You're on the right path!
function scramble(message, a, b, c) {
  return message
    .split("")
    .map((chr, i) => {
      const code = chr.charCodeAt(0);
      switch (i % 3) {
        case 0:
          return (code + a) % 256;
        case 1:
          return (code + b) % 256;
        case 2:
          return (code + c) % 256;
      }
    })
    .join(" ");
}
```

It is a Caesar cipher with three keys. Each character is shifted by `a`, `b` or `c`, cycling every three characters, and the result wraps at 256. We don't know the keys or the message.

## Brute force

Three keys with 256 values each is `256³ ≈ 16.7M` combinations, which is few enough to try them all. We only need a way to recognise the right one. The message is probably English and probably mentions the company, so we look for "gambit".

```python
from itertools import product

cipher = [158, 94, 202, ...]  # the 150 numbers above

def descramble(cipher: list[int], a: int, b: int, c: int) -> str:
    shifts = (a, b, c)
    return "".join(chr((value - shifts[i % 3]) % 256) for i, value in enumerate(cipher))

for a, b, c in product(range(256), repeat=3):
    text = descramble(cipher, a, b, c)
    if "gambit" in text.lower():
        print(f"{a=}, {b=}, {c=}")
        print(text, end="\n\n")
```

Eight keys match, but only one reads cleanly:

```
a=86, b=249, c=94
Hello, Congratulations for solving the Gambit challenge. Please send your solution and CV to icancode@gambitresearch.com quoting reference: 083f0dc400
```

The others are the same message with its case and punctuation scrambled:

```
a=86, b=25, c=94
HEllO, #onGraTulAtiOnsfoR sOlvIngthE GAmbIt ChaLleNge PLeaSe SenD yOursoLutIonanD C6 tO iCanCodE@gAmbItrEseArcH.cOm QuoTinG rEfeRenCe:08f0Dc40
```

There are eight matches because shifting a key by 32 flips the case of every letter it touches, and `.lower()` hides the difference. Here that happened to `b` (`249` and `25` differ by 32 modulo 256).

## What the numbers are

Now that the message is known, we can see where the first six numbers come from. Each character becomes its character code, is shifted by the next key in the cycle, and wraps back around at 256.

![How the first six characters of the message become the first six numbers of the cipher](./cipher.svg)

The wrap is why the numbers look random. `e` is 101, and adding `b = 249` gives 350, which wraps to 94. The result is no longer anywhere near the letter it came from.

## Skipping the search

Brute force works but wastes effort. The diagram shows that each key only affects every third number, so the three keys can be solved independently.

The 15 numbers per row line up with the cycle of three. The first, fourth, seventh and so on all use `a`, the second, fifth and so on use `b`, and the rest use `c`. Each key can be attacked on its own column.

A key can only be correct if every number in its column decodes to a printable character. That alone leaves 6, 11 and 10 candidates per column, and scoring each by how many lowercase letters and spaces it produces picks the right one every time.

```python
import string

def crack(column: list[int]) -> int:
    candidates = [
        key for key in range(256)
        if all(chr((value - key) % 256) in string.printable for value in column)
    ]
    return max(
        candidates,
        key=lambda key: sum(chr((v - key) % 256) in string.ascii_lowercase + " " for v in column),
    )

a, b, c = (crack(cipher[i::3]) for i in range(3))  # 86, 249, 94
```

That is 768 trial decryptions instead of 16.7 million, and no guessing at a word to search for.

When parts of a key are independent, their search spaces add instead of multiplying. That is worth looking for before reaching for brute force.
