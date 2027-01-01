# CC0 environment assets

The Oakhaven 3D preview uses individual, downloadable Carve assets under **CC0 1.0 Universal**. The selected files are free to use, including commercially, with no attribution or account requirement. The asset sync script downloads the exact pinned bytes and verifies GLB 2.0 structure, size, and SHA-256 before the production build.

## Red-Roof Cottage

- Source page: https://www.getcarve.app/assets/workshop-cottage
- Original creator/library: Carve Workshop Cottage.
- License: CC0 1.0 Universal.
- Local file: `public/assets/environment/red-roof-cottage.glb`.
- SHA-256: `b22b719546c0581f5b500ef8e8222f7a6745702f535eca168fe2328ed1aab568`.
- Size: 27,276 bytes; 296 triangles; approximately 4.16 × 3.8 × 3.56 model units.
- Static vertex-color model, Y-up.

## Restored Orchard Tree

- Source page: https://www.getcarve.app/assets/rebuild-tree-restored
- Original creator/library: Carve Rebuild collection.
- License: CC0 1.0 Universal.
- Local file: `public/assets/environment/orchard-tree.glb`.
- SHA-256: `a77500dd9ddca6bf9f57d15c57a2b91c36f64f9cb1854bbb2e11d46bd8c511a0`.
- Size: 28,076 bytes; 368 triangles; approximately 2.2274 × 3.5929 × 1.8105 model units.
- Static vertex-color model, Y-up.

These are initial art-direction placeholders for the environment, not user-approved place/story canon. Replace or expand them as the world’s visual identity is decided.

## Detailed Tall Pine Tree

- Source page: https://www.getcarve.app/assets/nature-tall-pine-tree-detailed
- Original creator/library: Kenney, Carve Nature collection.
- License: CC0 1.0 Universal.
- Local file: `public/assets/environment/detailed-pine-tree.glb`.
- SHA-256: `6174e69fe52efc68930e84e4c2ee2c98c9226a7d60038235427dd6f417ddcb04`.
- Size: 9,716 bytes; 166 triangles; approximately 0.386 × 1.935 × 0.392 model units.
- Static vertex-color model, Y-up.

## Wildflower

- Source page: https://www.getcarve.app/assets/nature-flower
- Original creator/library: Kenney, Carve Nature collection.
- License: CC0 1.0 Universal.
- Local file: `public/assets/environment/flower.glb`.
- SHA-256: `05f6ff39a63e0415d95dffd5f69304613745f66ac072a248e2ab5de75d528b48`.
- Size: 5,228 bytes; 74 triangles; approximately 0.1806 × 0.2325 × 0.1811 model units.
- Static vertex-color model, Y-up. It is instanced across flower beds to limit draw calls.

## Modular Bell Tower

The previous tower made from primitive cylinder/cone geometry has been removed. The interactive bell/clapper remains a small gameplay object; the surrounding tower is assembled from four matching Kenney Castle collection GLBs, each CC0 1.0.

- **Square Tower Base:** https://www.getcarve.app/assets/castle-tower-square-base · 2,764 bytes · 28 triangles · SHA-256 `f670791923fee2225b88b89bbb55c8e1e3a202f21cb64ba16bbf0d0d19d42b6f`.
- **Square Tower Section Door:** https://www.getcarve.app/assets/castle-tower-square-mid-door · 15,352 bytes · 340 triangles · SHA-256 `f618fe264b63c33a897546b7a05a3550c8e58602511f1f5f81717f1ca6d0eec2`.
- **Square Tower Section Windows:** https://www.getcarve.app/assets/castle-tower-square-mid-windows · 15,900 bytes · 356 triangles · SHA-256 `8d7cc6f75b8f17c6397119fbc506c53cfa366adea62ee90177b45b28ca142b15`.
- **Castle Square Tower Roof:** https://www.getcarve.app/assets/castle-tower-square-top-roof · 6,864 bytes · 115 triangles · SHA-256 `86bb0e6d1a1634ccf75d93b24d923be9542358965a3b866af27ec36e126f4a13`.

All four pieces are static, vertex-colored GLBs authored Y-up with bottom-center origins. Their source pages specify CC0 1.0, free commercial use, and no attribution/signup. The tower is assembled at a shared scale of 3.7 so all modules stay aligned.
