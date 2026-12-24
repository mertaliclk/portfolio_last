// Shared by King’s Run and the frame-rate experiment in the blog.
export const takeoff = 310;
export const clearance = 16;
/** Bones hang this high, a full jump after a crate. */
export const boneHeight = 46;
export const boneGap = 220;

export function advanceJump(state: { height: number; velocity: number }, dt: number) {
  state.velocity -= 840 * dt;
  state.height = Math.max(0, state.height + state.velocity * dt);
}

export const runSpeed = (score: number) => Math.min(335, 165 + score * 10);
export const hitsCrate = (crate: number, height: number) => crate < 85 && crate > 53 && height < clearance;
export const catchesBone = (bone: number, height: number) => Math.abs(bone - 78) < 20 && height > 14;
