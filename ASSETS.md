# LIFE CITY 3D assets

The game loads external GLB assets at runtime with Three.js GLTFLoader. The model catalog and asset records are maintained in the public GitHub repository [mintdotgg/free-3d-models](https://github.com/mintdotgg/free-3d-models); the binary GLB files are served from Mint's CDN.

| Asset | Use | License | Source |
|---|---|---|---|
| 1990s Pop-Up Headlight Car | Player car and traffic | CC0 1.0 | https://mint.gg/free-3d-models/1990s-pop-up-headlight-car |
| 1990s Tuner Coupe | Traffic fleet | CC0 1.0 | https://mint.gg/free-3d-models/1990s-tuner-coupe |
| 1970s Japanese Coupe | Traffic fleet | CC0 1.0 | https://mint.gg/free-3d-models/1970s-japanese-coupe |
| Anime Style Japanese House | Japanese neighbourhood buildings | CC0 1.0 | https://mint.gg/free-3d-models/anime-style-japanese-house |
| Cherry Blossom Tree | Sakura street decoration | CC0 1.0 | https://mint.gg/free-3d-models/cherry-blossom-tree |
| Outdoor Vending Machine | Japanese street decoration | CC0 1.0 | https://mint.gg/free-3d-models/outdoor-vending-machine |

All listed models are identified as CC0 1.0 in the source catalog. The procedural world remains as a fallback if remote assets fail to load. Models are fetched by the browser at runtime, so the game needs an internet connection to display them. The repository stays lightweight; the external model hosts and browser loading performance still require live gameplay verification.
