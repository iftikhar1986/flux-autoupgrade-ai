export function downloadBlob(
  blob: Blob,
  name: string,
  attach = false,
  delay = 1000,
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  if (attach) document.body.appendChild(a);
  a.click();
  if (attach) a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), delay);
}
