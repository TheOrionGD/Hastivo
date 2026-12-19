/**
 * Coordinate Converter
 * Converts MediaPipe normalized image-space landmarks (+X right, +Y down, +Z away)
 * into Three.js avatar model space (+X avatar's left, +Y up, +Z toward viewer).
 */

/**
 * Converts a single MediaPipe landmark { x, y, z } into avatar model space [x, y, z].
 */
export function mediaPipeToModelSpace(lm, out = [0, 0, 0]) {
  if (!lm) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    return out;
  }
  out[0] = -(lm.x - 0.5);
  out[1] = -(lm.y - 0.5);
  out[2] = -(lm.z || 0);
  return out;
}

/**
 * Computes a normalized direction vector from landmark A to landmark B in model space.
 */
export function computeSegmentDirection(lmA, lmB, out = [0, -1, 0]) {
  if (!lmA || !lmB) return out;
  const dx = -(lmB.x - lmA.x);
  const dy = -(lmB.y - lmA.y);
  const dz = -((lmB.z || 0) - (lmA.z || 0));
  const len = Math.hypot(dx, dy, dz) || 1;
  out[0] = dx / len;
  out[1] = dy / len;
  out[2] = dz / len;
  return out;
}

/**
 * Computes finger extension ratio in [0, 1] from 3 consecutive landmarks (MCP, PIP, TIP).
 * 1.0 = fully extended, 0.0 = fully curled.
 */
export function computeFingerExtension(mcp, pip, tip) {
  if (!mcp || !pip || !tip) return 0;
  const v1x = pip.x - mcp.x;
  const v1y = pip.y - mcp.y;
  const v1z = (pip.z || 0) - (mcp.z || 0);

  const v2x = tip.x - pip.x;
  const v2y = tip.y - pip.y;
  const v2z = (tip.z || 0) - (pip.z || 0);

  const len1 = Math.hypot(v1x, v1y, v1z) || 1;
  const len2 = Math.hypot(v2x, v2y, v2z) || 1;
  const dot = (v1x * v2x + v1y * v2y + v1z * v2z) / (len1 * len2);
  // dot = 1 -> straight (1.0), dot = -1 -> folded back (0.0)
  return Math.max(0, Math.min(1, (dot + 1) * 0.5));
}

/**
 * Computes palm normal vector in model space using wrist (0), index MCP (5), pinky MCP (17).
 */
export function computePalmNormal(landmarks, out = [0, 0, 1]) {
  if (!landmarks || landmarks.length < 18) return out;
  const w = landmarks[0];
  const idx = landmarks[5];
  const pky = landmarks[17];

  const ax = -(idx.x - w.x);
  const ay = -(idx.y - w.y);
  const az = -((idx.z || 0) - (w.z || 0));

  const bx = -(pky.x - w.x);
  const by = -(pky.y - w.y);
  const bz = -((pky.z || 0) - (w.z || 0));

  const nx = ay * bz - az * by;
  const ny = az * bx - ax * bz;
  const nz = ax * by - ay * bx;
  const len = Math.hypot(nx, ny, nz) || 1;

  out[0] = nx / len;
  out[1] = ny / len;
  out[2] = nz / len;
  return out;
}
