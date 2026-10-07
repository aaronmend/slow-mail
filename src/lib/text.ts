/** First line of a letter for card previews. */
export const preview = (body: string, n = 70) => {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > n ? `${flat.slice(0, n)}…` : flat || "Empty letter";
};
