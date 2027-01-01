import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const assets = [
  {
    name: 'Red-Roof Cottage',
    filename: 'red-roof-cottage.glb',
    bytes: 27276,
    sha256: 'b22b719546c0581f5b500ef8e8222f7a6745702f535eca168fe2328ed1aab568',
    url: 'https://www.getcarve.app/files/sha256/b22b719546c0581f5b500ef8e8222f7a6745702f535eca168fe2328ed1aab568/models/workshop-cottage.glb',
  },
  {
    name: 'Restored Orchard Tree',
    filename: 'orchard-tree.glb',
    bytes: 28076,
    sha256: 'a77500dd9ddca6bf9f57d15c57a2b91c36f64f9cb1854bbb2e11d46bd8c511a0',
    url: 'https://www.getcarve.app/files/sha256/a77500dd9ddca6bf9f57d15c57a2b91c36f64f9cb1854bbb2e11d46bd8c511a0/models/rebuild-tree-restored.glb',
  },
  {
    name: 'Detailed Tall Pine Tree',
    filename: 'detailed-pine-tree.glb',
    bytes: 9716,
    sha256: '6174e69fe52efc68930e84e4c2ee2c98c9226a7d60038235427dd6f417ddcb04',
    url: 'https://www.getcarve.app/files/sha256/6174e69fe52efc68930e84e4c2ee2c98c9226a7d60038235427dd6f417ddcb04/models/nature-tall-pine-tree-detailed.glb',
  },
  {
    name: 'Wildflower',
    filename: 'flower.glb',
    bytes: 5228,
    sha256: '05f6ff39a63e0415d95dffd5f69304613745f66ac072a248e2ab5de75d528b48',
    url: 'https://www.getcarve.app/files/sha256/05f6ff39a63e0415d95dffd5f69304613745f66ac072a248e2ab5de75d528b48/models/nature-flower.glb',
  },
  {
    name: 'Square Tower Base',
    filename: 'square-tower-base.glb',
    bytes: 2764,
    sha256: 'f670791923fee2225b88b89bbb55c8e1e3a202f21cb64ba16bbf0d0d19d42b6f',
    url: 'https://www.getcarve.app/files/sha256/f670791923fee2225b88b89bbb55c8e1e3a202f21cb64ba16bbf0d0d19d42b6f/models/castle-tower-square-base.glb',
  },
  {
    name: 'Square Tower Section Door',
    filename: 'square-tower-section-door.glb',
    bytes: 15352,
    sha256: 'f618fe264b63c33a897546b7a05a3550c8e58602511f1f5f81717f1ca6d0eec2',
    url: 'https://www.getcarve.app/files/sha256/f618fe264b63c33a897546b7a05a3550c8e58602511f1f5f81717f1ca6d0eec2/models/castle-tower-square-mid-door.glb',
  },
  {
    name: 'Square Tower Section Windows',
    filename: 'square-tower-section-windows.glb',
    bytes: 15900,
    sha256: '8d7cc6f75b8f17c6397119fbc506c53cfa366adea62ee90177b45b28ca142b15',
    url: 'https://www.getcarve.app/files/sha256/8d7cc6f75b8f17c6397119fbc506c53cfa366adea62ee90177b45b28ca142b15/models/castle-tower-square-mid-windows.glb',
  },
  {
    name: 'Castle Square Tower Roof',
    filename: 'square-tower-roof.glb',
    bytes: 6864,
    sha256: '86bb0e6d1a1634ccf75d93b24d923be9542358965a3b866af27ec36e126f4a13',
    url: 'https://www.getcarve.app/files/sha256/86bb0e6d1a1634ccf75d93b24d923be9542358965a3b866af27ec36e126f4a13/models/castle-tower-square-top-roof.glb',
  },
];

const outputDirectory = resolve('public/assets/environment');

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
    console.log('[world-assets] ' + asset.name + ' CC0 GLB is present and SHA-256 verified.');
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
    '[world-assets] Downloaded and verified ' + asset.name + ' CC0 GLB (' +
    bytes.length + ' bytes, SHA-256 ' + actualSha + ').'
  );
}

for (const asset of assets) {
  await ensureAsset(asset);
}
