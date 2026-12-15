// Shared by Bosphorus Dash and the frame-rate experiment in the blog.
export const takeoff = 310;
export const clearance = 16;

export function advanceJump(state: { height: number; velocity: number }, dt: number) {
  state.velocity -= 840 * dt;
  state.height = Math.max(0, state.height + state.velocity * dt);
}
