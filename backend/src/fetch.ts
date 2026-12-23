export default async function fetchSample() {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts/1");
  if (!response.ok) {
    throw new Error("Gagal mengambil data");
  }
  const result = await response.json();
  return result
}
