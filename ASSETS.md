# LIFE CITY 3D assets

The visual upgrade loads two external GLB assets at runtime through Three.js GLTFLoader.

| Asset | Use | License | Source |
|---|---|---|---|
| Blue City Car | Player car and ambient traffic | CC0 1.0 | https://mint.gg/free-3d-models/blue-city-car |
| Realistic City Building | Selected downtown building facades | CC0 1.0 | https://mint.gg/free-3d-models/realistic-city-building |

Both GLB files include their textures. The game keeps its procedural meshes as a fallback if a remote asset cannot be loaded.

The GLB assets are hosted by Mint's CDN and are fetched by the browser on first load. This keeps the repository lightweight, but the game needs an internet connection to display these detailed models. Browser scale, orientation, and performance still need hands-on gameplay verification.
