export async function copyText(text) {
  await navigator.clipboard.writeText(text);
}

export function downloadTxt(name, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(name || "content").replace(/\s+/g, "-").toLowerCase().slice(0, 50)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
