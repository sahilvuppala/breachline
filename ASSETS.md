# V2 art credits

## Scanned surfaces and environments

[Poly Haven](https://polyhaven.com/license) releases these assets under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Files are served from this repository. Source downloads and catalogue metadata are not needed at runtime.

| Local file stem | Source | Artist |
| --- | --- | --- |
| steel | [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate) | Rob Tuytel |
| cement | [Hangar Concrete Floor](https://polyhaven.com/a/hangar_concrete_floor) | Dimitrios Savva |
| wall | [Concrete Slab Wall](https://polyhaven.com/a/concrete_slab_wall) | Dimitrios Savva |
| stone | [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) | Rob Tuytel |
| paving | [Cobblestone Floor 08](https://polyhaven.com/a/cobblestone_floor_08) | Rob Tuytel |
| cedar | [Japanese Cedar Planks](https://polyhaven.com/a/japanese_cedar_planks) | Charlotte Baglioni, Rico Cilliers |
| snow | [Snow 02](https://polyhaven.com/a/snow_02) | Rob Tuytel |
| road | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel |
| cloud | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal, Jarod Guest |
| alps | [Lago d'Isola](https://polyhaven.com/a/lago_disola) | Andreas Mischok |
| city | [Shanghai Bund](https://polyhaven.com/a/shanghai_bund) | Greg Zaal |

Textures were resampled and compressed to WebP. Steel uses a neutral tint for painted finishes. The -nr maps pack the OpenGL tangent normal X/Y and roughness into RGB. Panoramas were tone mapped from HDR.

The four preview-*.webp files are 430 × 250 captures of the V2 in-game map card cameras, rendered locally with full shading.

## Original work and dependencies

Breachline generates the architectural meshes, material assignments, glass, foliage, lanterns, signs, supporting props, guns, armour, hands, impact effects and animation in code. V2.2 finish patterns and signature animation frames are drawn procedurally in `feedback.js`. All audio, including the six signature sounds, uses original Web Audio oscillator and filtered noise envelopes. No external game models, logos, fonts, sounds or character packs are included. Emblems and stall illustrations are original. System typefaces are drawn by the browser.

The existing runtime uses [Three.js r170](https://github.com/mrdoob/three.js/blob/r170/LICENSE) and [PeerJS](https://github.com/peers/peerjs/blob/master/LICENSE) under the MIT licence. The optional Node server uses [ws](https://github.com/websockets/ws/blob/8.23.4/LICENSE) under MIT. Three.js's RGBE loader and Sharp were used offline to prepare the WebP maps. The loader and Sharp are not new game dependencies.
