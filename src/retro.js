// Filtro retro estilo consola de 2004 (PS2 / PSP): la escena se dibuja a muy poca resolución (píxeles gordos), con los colores
// reducidos y tramados (dither ordenado), contraste "quemado", tono cálido en las luces, grano que se mueve, líneas de barrido
// y viñeta. Se activa por circuito con th.retro = { lines, bits, grain, burn }. Además ahorra GPU: dibuja muchos menos píxeles.
import * as THREE from 'three';

export function makeRetro(renderer) {
  let rt = null, w = 0, h = 0;
  const mat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 }, bits: { value: 5 }, grain: { value: 0.06 }, burn: { value: 0.3 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float time, bits, grain, burn; varying vec2 vUv;
      float bayer(vec2 p){ vec2 q = mod(floor(p), 4.0); float i = q.x + q.y * 4.0;
        return (i == 0.0 ? 0.0 : i == 1.0 ? 8.0 : i == 2.0 ? 2.0 : i == 3.0 ? 10.0 : i == 4.0 ? 12.0 : i == 5.0 ? 4.0 : i == 6.0 ? 14.0 : i == 7.0 ? 6.0 : i == 8.0 ? 3.0 : i == 9.0 ? 11.0 : i == 10.0 ? 1.0 : i == 11.0 ? 9.0 : i == 12.0 ? 15.0 : i == 13.0 ? 7.0 : i == 14.0 ? 13.0 : 5.0) / 16.0 - 0.5; }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 px = floor(vUv * res);
        vec3 c = texture2D(tDiffuse, (px + 0.5) / res).rgb;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        c = gl_FragColor.rgb;
        // contraste quemado: negros aplastados, luces que se queman hacia el naranja, más saturación
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.0 + 0.35 * burn);
        c = clamp((c - 0.06 * burn) * (1.0 + 0.22 * burn), 0.0, 1.0);
        c = mix(c, c * vec3(1.08, 0.98, 0.86) + vec3(0.04, 0.015, 0.0), smoothstep(0.55, 1.0, l) * burn);
        c = c * c * (3.0 - 2.0 * c) * 0.35 + c * 0.65;
        // grano y tramado, luego paleta reducida
        c += (hash(px + fract(time) * 91.7) - 0.5) * grain;
        float lv = pow(2.0, bits) - 1.0;
        c = floor(c * lv + 0.5 + bayer(px) * 0.9) / lv;
        // líneas de barrido y viñeta
        vec2 sp = gl_FragCoord.xy;
        c *= 0.93 + 0.07 * step(1.0, mod(sp.y, 3.0));
        vec2 d = vUv - 0.5; c *= 1.0 - dot(d, d) * 0.9;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)), mat);
  quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();
  return {
    render(scene, camera, opt = {}) {
      const size = renderer.getSize(new THREE.Vector2()), lines = opt.lines || 300, nh = lines, nw = Math.max(1, Math.round(lines * size.x / Math.max(1, size.y)));
      if (!rt || nw !== w || nh !== h) { if (rt) rt.dispose(); w = nw; h = nh; rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }); }
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
      mat.uniforms.tDiffuse.value = rt.texture; mat.uniforms.res.value.set(w, h); mat.uniforms.time.value = performance.now() / 1000;
      mat.uniforms.bits.value = opt.bits || 5; mat.uniforms.grain.value = opt.grain ?? 0.06; mat.uniforms.burn.value = opt.burn ?? 0.3;
      renderer.render(qs, qc);
    },
  };
}
