import { fetchCountries, writeLangFiles } from "./sync.js";

async function run() {
  const countries = await fetchCountries();
  await writeLangFiles(countries);
}

try {
  await run();
} catch (err) {
  console.error(err);
}
