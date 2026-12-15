import { advanceJump, clearance, takeoff } from '@/lib/jump';

// Render all three traces at build time. The radio group works without client JS.
function Trace({ fps }: { fps: number }) {
  const state = { height: 0, velocity: takeoff };
  const heights = [0];
  do {
    advanceJump(state, 1 / fps);
    heights.push(state.height);
  } while (state.height > 0);

  const peak = Math.max(...heights);
  const lastFrame = heights.length - 1;
  const x = (frame: number) => 12 + (350 * frame) / fps;
  const y = (height: number) => 157 - 2.2 * height;
  const points = heights.map((h, i) => x(i) + ',' + y(h)).join(' ');

  return (
    <figure>
      <svg viewBox="0 0 320 185" aria-hidden="true">
        <path d="M12 8V157H308" stroke="currentColor" fill="none" />
        <path d={`M12 ${y(clearance)}H308`} stroke="currentColor" strokeDasharray="4 4" />
        <text x="305" y={y(clearance) - 7} textAnchor="end">
          16
        </text>
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.2" />
        {heights.map((h, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(h)}
            r={fps === 120 ? 1.6 : 2.5}
            fill={h >= clearance ? '#ffab53' : '#ffffff'}
          />
        ))}
        <text x={x(heights.indexOf(peak))} y={y(peak) - 10} textAnchor="middle">
          {peak.toFixed(1)}
        </text>
        <text x="10" y="176">
          0 s
        </text>
        <text x={x(lastFrame)} y="176" textAnchor="middle">
          {(lastFrame / fps).toFixed(2)} s
        </text>
      </svg>
      <figcaption>
        At {fps} fps, King peaks at {peak.toFixed(1)} units and lands on frame {lastFrame}. The orange
        dots mark every frame at or above the 16-unit threshold.
      </figcaption>
    </figure>
  );
}

export function JumpChart() {
  return (
    <fieldset className="jump-chart">
      <legend>Change the frame rate</legend>
      {[30, 60, 120].map((fps) => (
        <label key={fps}>
          <input type="radio" name="frame-rate" defaultChecked={fps === 60} />
          {fps} fps
        </label>
      ))}
      {[30, 60, 120].map((fps) => (
        <Trace fps={fps} key={fps} />
      ))}
    </fieldset>
  );
}
