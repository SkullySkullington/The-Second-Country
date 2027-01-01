import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const assets = [
  {
    name: 'Linden',
    filename: 'linden.glb',
    bytes: 499280,
    sha256: 'aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f',
    url: 'https://www.getcarve.app/api/models/character.glb?pack=adventurers&preset=villager&hat=None&outfit=Tunic&weapon=None&extra=None&mood=Curious&cloak=Cape&style=Waves&palette=Pine&tint=1&dye=1&sha256=aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f',
  },
  {
    name: 'Bramble',
    filename: 'bramble.glb',
    bytes: 754668,
    sha256: '5c96166fea68d8999108d31fa923c64d8fc4f0d1cf1e46e9d47f1b8ae97990d0',
    url: 'https://www.getcarve.app/files/sha256/5c96166fea68d8999108d31fa923c64d8fc4f0d1cf1e46e9d47f1b8ae97990d0/models/mubblewick-moss-bun.glb',
  },
];

const outputDirectory = resolve('public/assets/characters');

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function isVerifiedFile(path, asset) {
  try {
    const bytes = await readFile(path);
    return bytes.length === asset.bytes && sha256(bytes) === asset.sha256;
  } catch {
    return false;
  }
}

async function ensureAsset(asset) {
  const outputPath = resolve(outputDirectory, asset.filename);
  if (await isVerifiedFile(outputPath, asset)) {
    console.log('[character-assets] ' + asset.name + ' CC0 GLB already present and SHA-256 verified.');
    return;
  }

  const response = await fetch(asset.url, {
    headers: { Accept: 'model/gltf-binary,application/octet-stream' },
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    throw new Error('Could not download the free CC0 ' + asset.name + ' model: HTTP ' + response.status + '.');
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  const actualSha = sha256(bytes);
  if (bytes.length !== asset.bytes || actualSha !== asset.sha256) {
    throw new Error(
      asset.name + ' GLB integrity check failed. Expected ' + asset.bytes + ' bytes / ' + asset.sha256 +
      ', received ' + bytes.length + ' bytes / ' + actualSha + '.'
    );
  }
  if (bytes.subarray(0, 4).toString('ascii') !== 'glTF' || bytes.readUInt32LE(4) !== 2) {
    throw new Error('The downloaded ' + asset.name + ' asset is not a valid GLB 2.0 file.');
  }

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, bytes);
  console.log(
    '[character-assets] Downloaded and verified ' + asset.name + ' CC0 GLB (' +
    bytes.length + ' bytes, SHA-256 ' + actualSha + ').'
  );
}

for (const asset of assets) {
  await ensureAsset(asset);
}
