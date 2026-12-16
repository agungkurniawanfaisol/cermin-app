/** Pure: domain ke-i terkunci jika belum selesai dan ada sebelumnya belum selesai. */
export function applyDomainLocks<T extends { completed: boolean }>(
  domains: T[],
): Array<T & { locked: boolean }> {
  let prevAllDone = true;
  return domains.map((d) => {
    const locked = !d.completed && !prevAllDone;
    if (!d.completed) prevAllDone = false;
    return { ...d, locked };
  });
}
