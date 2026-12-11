# LIFE CITY — Unity port (prototype branch)

This is the first Unity foundation for the browser game. The existing Three.js version remains untouched on `main`.

## Open it
1. Install Unity Hub and a Unity 6.3 LTS editor.
2. In Unity Hub choose **Add > Add project from disk** and select this `UnityProject` folder.
3. Wait for the editor to import scripts.
4. Choose **LIFE CITY > Generate playable scene** from the top menu.
5. Open `Assets/Scenes/LifeCity.unity` and press **Play**.

The scene generator is an editor command because generated scene YAML is intentionally not hand-written.

## Prototype controls
- W / A / S / D — drive or walk
- Space — handbrake
- Left Shift — nitro
- E — enter / leave the car
- N — switch day/night

## Included in this first port
- Procedural 9 × 9 street grid and building blocks based on the browser game's 62 m block spacing
- Buildings placed inside blocks, clear road corridors, sidewalks and a central crosswalk
- Rigidbody-driven player car and collision geometry
- Third-person follow camera
- Walk mode with CharacterController
- Day/night lighting cycle
- Eight gold pickups, each worth 250 ₽, with saved cash
- Basic HUD

## Important scope
This is a playable Unity starting point, not a finished one-to-one conversion. Browser-only Three.js code, textures, UI, traffic, pedestrians, garage catalogue, vehicle models, and touch controls still need deliberate Unity equivalents. No Unity Editor/player build can be run by the GitHub connection itself; open the project in Unity to import and test it.

## Original browser game
The original version is still available in the repository root and on the `main` branch.
