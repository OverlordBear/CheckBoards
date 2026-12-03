export function useRequestSeq() {
  let seq = 0;

  return {
    next() {
      seq += 1;
      return seq;
    },
    isCurrent(token) {
      return token === seq;
    },
    invalidate() {
      seq += 1;
    },
  };
}
