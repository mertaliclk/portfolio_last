import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Shared by every material that lights up after dark. 0 is day, 1 is night. */
export const night = { value: 0 };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const files = new Map<string, Promise<GLTF>>();

export function loadGltf(name: string) {
  let file = files.get(name);
  if (!file) {
    file = loader.loadAsync('/models/' + name + '.glb');
    // Let a later visit retry after a dropped connection.
    file.catch(() => files.delete(name));
    files.set(name, file);
  }
  return file;
}

/** Turns the dark window texels of a painted building into lamps at night. */
function lightWindows(material: THREE.MeshLambertMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.night = night;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float night;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 paint = sampledDiffuseColor.rgb;
        // Dark but neither roof red nor dome blue
        float pane = 1. - smoothstep(.07, .16, dot(paint, vec3(.3, .6, .1)));
        pane *= step(paint.r, paint.g * 3. + .01) * step(paint.b, paint.r * 1.7 + .012);
        totalEmissiveRadiance += vec3(1.25, .62, .16) * pane * night;`,
      );
  };
}

/** Loads a model standing on y = 0, centred, and scaled to the given height. */
export async function loadModel(name: string, height: number, windows = false) {
  const { scene } = await loadGltf(name);
  const model = clone(scene);
  // Skinned models are measured through their bones.
  model.updateMatrixWorld(true);
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const { map } = node.material as THREE.MeshStandardMaterial;
    if (map) map.magFilter = THREE.NearestFilter;
    const material = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide });
    if (windows) lightWindows(material);
    node.material = material;
    node.castShadow = node.receiveShadow = true;
  });
  const box = new THREE.Box3().setFromObject(model);
  const scale = height / (box.max.y - box.min.y);
  const centre = box.getCenter(new THREE.Vector3());
  model.scale.multiplyScalar(scale);
  model.position.set(-centre.x * scale, -box.min.y * scale, -centre.z * scale);
  return new THREE.Group().add(model);
}

/**
 * Draws a scene at a fraction of its display size, inks the silhouettes and limits the
 * palette, so live models sit next to the pixel illustrations. CSS enlarges the canvas.
 */
export class PixelStage {
  readonly renderer: THREE.WebGLRenderer;
  private target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthTexture: new THREE.DepthTexture(1, 1),
  });
  private print = new THREE.ShaderMaterial({
    uniforms: {
      picture: { value: this.target.texture },
      depth: { value: this.target.depthTexture },
    },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D picture, depth;
      float near(ivec2 p) {
        return 1. - texelFetch(depth, clamp(p, ivec2(0), textureSize(depth, 0) - 1), 0).r;
      }
      float bayer(ivec2 p) {
        int x = p.x & 3, y = (p.x ^ p.y) & 3;
        return float((y & 1) << 3 | (x & 1) << 2 | (y & 2) | (x & 2) >> 1) / 16. - .47;
      }
      void main() {
        ivec2 p = ivec2(gl_FragCoord.xy);
        gl_FragColor = vec4(texelFetch(picture, p, 0).rgb, 1.);
        #include <colorspace_fragment>
        // Inverse depth is linear across a flat surface, so only real edges bend it.
        float here = near(p);
        float bend = max(
          2. * here - near(p + ivec2(1, 0)) - near(p - ivec2(1, 0)),
          2. * here - near(p + ivec2(0, 1)) - near(p - ivec2(0, 1)));
        // Distant outlines fade like the haze in the illustrations.
        float ink = smoothstep(.1, .2, bend / max(here, 1e-5)) * mix(.12, 1., smoothstep(.008, .035, here));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(.3, .28, .45), ink);
        gl_FragColor.rgb = floor(gl_FragColor.rgb * 32. + .5 + bayer(p) * .3) / 32.;
      }`,
    depthTest: false,
    depthWrite: false,
  });
  private sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.print);
  private flat = new THREE.OrthographicCamera();

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
    this.sheet.frustumCulled = false;
  }

  /** Fits the box with whole pixels of the given size; the parent clips the remainder. */
  resize(width: number, height: number, pixel: number) {
    const columns = Math.max(1, Math.ceil(width / pixel));
    const rows = Math.max(1, Math.ceil(height / pixel));
    this.renderer.setSize(columns, rows, false);
    this.target.setSize(columns, rows);
    this.canvas.style.width = columns * pixel + 'px';
    this.canvas.style.height = rows * pixel + 'px';
    return columns / rows;
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.sheet, this.flat);
  }

  dispose() {
    this.target.depthTexture?.dispose();
    this.target.dispose();
    this.sheet.geometry.dispose();
    this.print.dispose();
    this.renderer.dispose();
  }
}
