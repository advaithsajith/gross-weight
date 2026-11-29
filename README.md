# Gross Weight

Part four of the Hanging Weight series, the decline timeline, two years after Dead Weight. Two kids go into the old plant the weekend before the builders start, looking for a missing cousin.

Play in the browser: https://advaithsajith.github.io/gross-weight/

## Controls
WASD move, mouse look, Shift run, E use, F torch, click or V night vision (once you find the camera), Esc pause.

## What happens
1. You are Mina. Dev follows you in.
2. You find Tariq's phone. It keeps getting texts from Tariq. The text box and the floor trail are the Shrink talking: it sends you to the lockers, then to the cutting room, where it grabs Dev.
3. Tariq's chalk marks tell the truth. They lead to his bag in the cooler, with a camcorder and his notes.
4. The Shrink does Dev's mum's voice. Catch him before he reaches the pit.
5. Tariq is in the rendering room. It is using his head to think with.
6. It knows the doors now. Run, force three held doors, avoid the growths on the floor, and get out.

One ending, saved as `hw.gross.ending`. Continues in Tare.

## Development
- `js/game.js` is this game; engine files are copies from Live Weight.
- Blender assets: `tools/make_kids.py` then `tools/crunch_kids.py` (Dev, and Tariq in the Shrink). The Shrink model comes from Live Weight.
- Test hooks: `HW.dbg.begin()`, `go(0-7)`, `tp(tx, tz, yaw)`, `meet()`, `escape()`, `state()`, `HW.step(seconds)`; set `HW.dbg.S.nolock = true`. Bump `?v=` in index.html after js edits.

## Windows download
`GrossWeight-win64.exe` on the [releases page](https://github.com/advaithsajith/gross-weight/releases) runs the same game in its own window. It needs Microsoft Edge or Chrome, installs nothing, and is not code-signed, so Windows SmartScreen will ask before the first run.
