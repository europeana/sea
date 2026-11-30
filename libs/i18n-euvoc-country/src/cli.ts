import { fetchCountries, writeLangFiles } from "./sync.js";

async function run() {
  const countries = await fetchCountries();
  await writeLangFiles(countries);
}

run().catch(console.error);
