// A 2.4 m square of sand. RG = tangent normal XY, B = height, A = mineral
// brightness. Every frequency winds an integer number of times across a tile.
const tile = 2.4, relief = .008;
function sandField(T, low) {
  const n = low ? 128 : 256, mask = n - 1;
  const pixels = new Uint8Array(n * n * 4), heights = new Float32Array(n * n);
  const tau = 2 * Math.PI;
  let seed = 0x296de1;
  function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  const byte = v => Math.round(Math.min(1, Math.max(0, v)) * 255);
  for (let y = 0; y < n; y++) {
    const v = tau * y / n;
    for (let x = 0; x < n; x++) {
      const u = tau * x / n, i = y * n + x;
      // Broken crests and a weaker oblique set where the wash recedes.
      const bend = 1.6 * Math.sin(u + v) + .67 * Math.sin(3*u - v) + .32 * Math.sin(5*u + 2*v);
      const phase = 12*v + u + bend;
      const wash = .50 + .28 * Math.sin(2*u - v) + .21 * Math.cos(u + 3*v);
      const ridge = Math.sin(phase) - .23 * Math.sin(phase * 2);
      const cross = Math.cos(16*v - 3*u + .8*bend);
      const grit = random() + random() - 1;
      const fleck = random();
      const grain = grit * (low ? .48 : .42) + (fleck < .018 ? -.27 : fleck > .978 ? .28 : 0);
      heights[i] = .5 + .24 * wash * ridge + .078 * (1 - wash) * cross + grain * .27;
      pixels[4*i+2] = byte(heights[i]);
      pixels[4*i+3] = byte(.5 + grain + .057 * Math.sin(3*u + 4*v + bend));
    }
  }
  // Wrapped central differences. Row zero is v=0 in DataTexture. Increasing
  // row index already follows the surface's -Z direction, so do not flip Y.
  const slope = relief * n / (2 * tile);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const dx = (heights[y*n + ((x-1)&mask)] - heights[y*n + ((x+1)&mask)]) * slope;
      const dy = (heights[((y-1)&mask)*n + x] - heights[((y+1)&mask)*n + x]) * slope;
      const scale = .5 / Math.sqrt(1 + dx*dx + dy*dy);
      pixels[4*i] = byte(.5 + dx * scale);
      pixels[4*i+1] = byte(.5 + dy * scale);
    }
  }
  const field = new T.DataTexture(pixels, n, n, T.RGBAFormat);
  field.name = '湄洲岛 · 沙纹法线与高度';
  field.colorSpace = T.NoColorSpace;
  field.wrapS = field.wrapT = T.RepeatWrapping;
  field.generateMipmaps = true;
  field.minFilter = T.LinearMipmapLinearFilter;
  field.magFilter = T.LinearFilter;
  field.anisotropy = low ? 1 : 2;
  field.needsUpdate = true;
  return field;
}

// Geometry supplies continuous (x,-z)/2.4 UVs and a white-to-wet RGB tint.
// A single scene-owned normalMap can be released by the usual mesh traversal.
export function sandSurface(T, {low = false} = {}) {
  const material = new T.MeshStandardMaterial({
    color: 0xe2bf85, roughness: .91, metalness: 0,
    vertexColors: true, normalMap: sandField(T, low)
  });
  material.normalScale.setScalar(1.16);
  material.name = '湄洲岛 · 潮间沙滩';
  material.customProgramCacheKey = () => low ? 'meizhou-sand-low' : 'meizhou-sand-detail';
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      // Bend the repeated field slowly across the continuous beach.
      vec2 sandBand = sin(mat2(.58,.37,-.44,.91) * vNormalMapUv);
      vec2 sandUV = vNormalMapUv + sandBand * vec2(.15,.087);
      vec4 sand = texture2D(normalMap, sandUV);
      float sandWet = 0.;
      #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
        sandWet = 1. - smoothstep(.54, .96, dot(vColor.rgb, vec3(.25,.6,.15)));
      #endif
      float sandGrain = sand.a - .5;
      ${low ? '' : `
      // Project a ray into the local tangent plane, including sloped beaches.
      // One extra height-dependent lookup nearby. Explicit gradients keep
      // the mip choice stable at the fade boundary and across tiny grains.
      vec2 sandDx = dFdx(sandUV), sandDy = dFdy(sandUV);
      vec3 sandEye = normalize(vViewPosition) * tbn;
      float sandFade = (1. - smoothstep(3., 9., length(vViewPosition)))
                     * smoothstep(.08, .27, sandEye.z);
      if (sandFade > .001) {
        float depth = (1. - sand.b) * ${(relief / tile).toFixed(8)} * sandFade;
        sandUV -= sandEye.xy * depth / max(.23, sandEye.z);
        sand = textureGrad(normalMap, sandUV, sandDx, sandDy);
        // Reuse the same mineral channel at ~2 mm near the observer, with
        // a noninteger repeat to break up the larger grain clusters.
        float fines = textureGrad(normalMap, sandUV * 4.7, sandDx * 4.7, sandDy * 4.7).a;
        sandGrain = mix(sand.a - .5, .68 * (sand.a - .5) + .88 * (fines - .5), sandFade);
      }
      `}
      diffuseColor.rgb *= 1. + .39 * sandGrain + .28 * (sand.b - .5)
                             + dot(sandBand, vec2(.023, .015));
      roughnessFactor = mix(roughnessFactor, .54, sandWet);
      vec2 sandXY = (sand.rg * 2. - 1.) * normalScale * (1. - .35 * sandWet);
      normal = normalize(tbn * vec3(sandXY, sqrt(max(.001, 1. - dot(sandXY, sandXY)))));
    `);
  };
  return material;
}
