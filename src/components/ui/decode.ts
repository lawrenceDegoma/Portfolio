const GLYPHS = "▖▘▝▗▚▞█░▒01<>/\\";

/** Scrambles `el`'s text and resolves it left to right, like a HUD readout.
    Returns a cleanup that stops and snaps to the final text. */
export function decodeText(el: HTMLElement, text: string) {
  let f = 0;
  const id = setInterval(() => {
    f++;
    el.textContent = [...text].map((ch, k) => (ch === " " || k < f * 1.6 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (f * 1.6 >= text.length) clearInterval(id);
  }, 28);
  return () => {
    clearInterval(id);
    el.textContent = text;
  };
}
