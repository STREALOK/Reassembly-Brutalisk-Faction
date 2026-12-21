# Ironworks

Six ships, two Kiln stations and fourteen optional weapon and equipment swaps for Brutalisk.

**Start with Bolt Cutter against Rivet Gun.** The hook reaches 1,200 units, the clamps reach 800 and the flame jets reach 350. One pilot wants to close all three gaps. The other wants a clean torpedo shot down the middle.

[Open the fleet plate](fleet.svg) · [Browse the layouts](../Brutalisk/ships/) · [Try a refit](#fourteen-refits)

![Ironworks hulls with key weapon and deck positions](fleet.svg)

## Flight cards

Each drawing uses the actual block positions and rotations, with simplified symbols. Ships face right. Scale varies by hull. Points below sum explicit `points` fields only. Check final prices and handling in the game.

| Hull | Blocks | Listed points | First pass |
| --- | ---: | ---: | --- |
| [Rivet Gun](../Brutalisk/ships/88_Rivet%20Gun.lua) | 21 | 229 | Fire the Bunker Buster down the centre and wind up the twin Grinders as you turn through the pass. The Hammer pods and main drives share the swept wings. Lose one wing and check the yaw. |
| [Bolt Cutter](../Brutalisk/ships/88_Bolt%20Cutter.lua) | 40 | 292 | Pull with the centre hook, pin with the two shoulder beams and light the Furnace Breath turrets at the tips. If a jaw breaks, open the range and use the Grinders. |
| [Ladle Crane](../Brutalisk/ships/88_Ladle%20Crane.lua) | 35 | 550 | Drones launch above the spine. The hook and Arc Lance hang below it. Chase on the crane side so the first hit lands away from your flight deck. Two Ore Bins bring total listed storage to 800. |
| [Lock Gate](../Brutalisk/ships/88_Lock%20Gate.lua) | 43 | 872 | The Mass Drivers run 96 units apart. Against a narrow hull, put one barrel on target and let the second miss wide. Use the reverse Rams to brake before the second shot. |
| [Drop Hammer](../Brutalisk/ships/88_Drop%20Hammer.lua) | 57 | 925 | The Hornet Spine sits in a walled throat. Keep it pointed through the turn, then bring the two Shrapnel Halos close. Lateral Tripwire Layers cover the escape. |
| [Walking Beam](../Brutalisk/ships/88_Walking%20Beam.lua) | 65 | 2225 | Four diagonal arms each carry a Great Hangar and a Great Gantry. Throw Locusts forward while the first gunships form up. A cut through one arm costs a quarter of the deck. |
| [Bell Foundry](../Brutalisk/ships/88_Bell%20Foundry.lua) | 105 | 2170 | Each spoke carries one Hangar Bay between two Launch Gantries. Approach along a diagonal, take out the Siege Lookouts and cut a spoke to silence three drone lanes. |
| [Ore Exchange](../Brutalisk/ships/88_Ore%20Exchange.lua) | 62 | 2132 | The two arms frame an open approach with inward Clamp Beams. Skirt the Spore Mortars to hit the Great Hangars from outside. The six Ore Bins bring total listed storage to 3,800. |

## Field trials

Use the [usual Brutalisk installation](../README.md#install) with the branch copy of the mod. If you already have a copy installed, add just the eight linked ship files to a test copy. Enable only one copy of Brutalisk at a time. The mod needs no extra runtime. The starter, block definitions, faction settings and fortress list are unchanged. Bell Foundry and Ore Exchange are station blueprints for manual trials. They have no new region spawn entries.

1. **Clipping test** — Fly Rivet Gun across Bolt Cutter's nose. Check for a clean straight torpedo launch while the missiles turn in from outside.
2. **Stopping test** — Accelerate Lock Gate, reverse and fire at a hull narrower than the gap between the rails. Compare one-barrel aim with a centred salvo.
3. **Broken wing test** — Sever one Walking Beam arm. Check that the remaining decks launch cleanly, then try a hard turn. Repeat on Ladle Crane with the crane missing.
4. **Busy screen test** — Send Drop Hammer through one side of Bell Foundry. Look for Hornets stalling in the tube or vanishing among the drones. Try Ore Exchange next and watch the first spore volley.

These are playtest prompts. The layouts have passed static checks and still need a game load and combat pass.

## Fourteen refits

Each row changes all copies of one block type in the named hull. These variants stay out of the live ship folder. Run `node Ironworks/check.mjs --show "Fire Tongs"` from the repository root to print a complete layout. Substitute any refit name in quotes. To try it, save only the printed layout as UTF-8 in the test copy's `ships` folder, for example `88_Fire Tongs.lua`. The tool writes no files.

| Base | Refit | Swap | Δ points | Test |
| --- | --- | --- | ---: | --- |
| Rivet Gun | Shot Tower | 1 × Bunker Buster Tube → Locust Barrage | -15 | Trade the single straight torpedo for a stream of seekers. Try it on a weaving fighter. |
| Rivet Gun | Fan Dancer | 2 × Hammer Missile Pod → Tripwire Layer | 0 | Cast mines off both wing tips as you turn away. See if a pursuer cuts the corner. |
| Bolt Cutter | Fire Tongs | 2 × Clamp Beam → Furnace Breath | -18 | Keep the hook and bring four burners. Time the kill before the target slips loose. |
| Bolt Cutter | Tin Snips | 2 × Grinder Gatling → Scrap Flak | +12 | Let autofire guard the handles while both jaws stay on the target. |
| Ladle Crane | Live Wire | 1 × Arc Lance → Blight Lance | +20 | Hold a runner at long range until the drones catch up. Watch the end of the crane. |
| Ladle Crane | Tow Line | 1 × Clamp Beam → Chain Hook | -5 | Pull from two heights. Check whether the second hook makes close passes easier. |
| Lock Gate | Spot Weld | 1 × Blight Lance → Siege Howitzer | -10 | Lob a shell between rail shots at targets inside howitzer range. |
| Lock Gate | Light Duty | 2 × Furnace → Capacitor Ring | -60 | Run six Capacitor Rings. Check shield recovery after three paired volleys. |
| Drop Hammer | Hot Pour | 2 × Shrapnel Halo → Slag Bomb | -40 | Drop Slag Bombs into the swarm. Try a broad target moving across the splash radius. |
| Drop Hammer | Counterpunch | 2 × Tripwire Layer → Hammer Missile Pod | 0 | Let guided missiles curl out from the handles during the approach. |
| Walking Beam | Pile Driver | 2 × Locust Barrage → Bunker Buster Tube | +30 | Open two holes in a stationary target before the gunships arrive. |
| Walking Beam | Night Watch | 4 × Siege Lookout → Bound Dome | +140 | Give each flight deck its own dome. Record how many decks survive the first flank pass. |
| Bell Foundry | Arc Furnace | 8 × Siege Howitzer → Arc Lance | -80 | Replace the siege battery with eight short-range arcs. Try crossing the outer rim. |
| Ore Exchange | Cold Storage | 2 × Spore Mortar → Tripwire Layer | -40 | Lay mines above and below the quays. Make a second pass along the centreline. |

## What the checker measures

Run `node Ironworks/check.mjs` with a recent Node.js release. No packages are required. It reads this mod's generated table format and checks all eight layouts, fourteen refits and seven deliberately broken examples in memory.

- **Geometry** — Transform the convex polygons and ports from [shapes.lua](../Brutalisk/shapes.lua). Reject overlapping interiors with a 0.004-unit rounding allowance. Require a path from every block to the one command core using facing, coincident ports. Gantries need a matching weapon socket. Exhausts and launcher mouths cannot serve as mounts.
- **Clearance** — Check a straight 80-unit path at each launcher's payload width, a 30-unit path two units wide at each exhaust and a 400-unit path four units wide along each rail or Hornet bore. Mobile hulls need thrust components in all four cardinal directions. The stations use Kiln Cores without engines.
- **Estimates** — `matches` counts compatible port pairs. `demand` adds cannon power per shot times firing rate, laser power and launcher power divided by replication time. `generation` sums listed generator output. This comparison omits shield recharge, charge timing, construction and actual firing duty. `mass` estimates area times density. `thrust` sums straight-ahead external engines. `arm` measures their lateral offset from the estimated mass centre using block origins.

The checker also reads the older hulls from `Brutalisk/ships` and verifies the starter filename, physical connections, command location, overlap and clearance. The four-direction thrust, stationary core and sustained-power requirements above apply only to the Ironworks designs and refits. The older fleet includes burst weapons and mobile factories.

The checker cannot predict AI aim, moving launch trajectories, turret arcs, factory behaviour, frame rate or the game's final mass and power rules. Its tolerances are engineering assumptions for these files.

## Credits and licence

Brutalisk was made by Rook with Claudia. The Ironworks layouts and symbols use the faction's existing block and shape definitions. Code and layouts follow the repository's [AGPL v3](../LICENSE). Text and drawings follow [CC BY-SA 4.0](../LICENSES/CC-BY-SA-4.0.txt).
