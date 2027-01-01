import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const expected = {
  sha256: 'aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f',
  bytes: 499280,
};

const recipe = {
  pack: 'adventurers',
  preset: 'villager',
  hat: 'None',
  outfit: 'Tunic',
  weapon: 'None',
  extra: 'None',
  mood: 'Curious',
  cloak: 'Cape',
  style: 'Waves',
  palette: 'Pine',
  tint: 1,
  dye: 1,
};

const url = new URL('https://www.getcarve.app/api/models/character.glb');
for (const [key, value] of Object.entries(recipe)) {
  url.searchParams.set(key, String(value));
}
url.searchParams.set('sha256', expected.sha256);

const outputPath = resolve('public/assets/characters/linden.glb');

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function isVerifiedFile(path) {
  try {
    const bytes = await readFile(path);
    return bytes.length === expected.bytes && sha256(bytes) === expected.sha256;
  } catch {
    return false;
  }
}

if (await isVerifiedFile(outputPath)) {
  console.log('[character-assets] Linden CC0 GLB already present and SHA-256 verified.');
} else {
  const response = await fetch(url, {
    headers: { Accept: 'model/gltf-binary,application/octet-stream' },
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    throw new Error(`Could not download the free CC0 Linden model: HTTP ${response.status}.`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  const actualSha = sha256(bytes);
  if (bytes.length !== expected.bytes || actualSha !== expected.sha256) {
    throw new Error(
      `Linden GLB integrity check failed. Expected ${expected.bytes} bytes / ${expected.sha256}, received ${bytes.length} bytes / ${actualSha}.`
    );
  }
  if (bytes.subarray(0, 4).toString('ascii') !== 'glTF' || bytes.readUInt32LE(4) !== 2) {
    throw new Error('The downloaded Linden asset is not a valid GLB 2.0 file.');
  }

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, bytes);
  console.log(`[character-assets] Downloaded and verified Linden CC0 GLB (${bytes.length} bytes, SHA-256 ${actualSha}).`);
}
