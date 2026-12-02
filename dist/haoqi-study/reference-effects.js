// Local reference study. Adapted from Haoqi Wen's publicly delivered hero, not licensed for publication.
import * as sy from 'three';
const cF='#c0fe04';
const cS='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}';
class StudyPass{constructor(){this.scene=new sy.Scene();this.camera=new sy.OrthographicCamera(-1,1,1,-1,0,2);this.mesh=new sy.Mesh(new sy.PlaneGeometry(2,2));this.mesh.frustumCulled=false;this.scene.add(this.mesh)}set fullscreenMaterial(material){this.mesh.material=material}}
class cT extends StudyPass {
      flareScale;
      flareStride;
      flareFrame = 0;
      width = 1;
      height = 1;
      flareTarget;
      flareMaterial;
      compositeMaterial;
      constructor({
        flareDownsample: e = 0.5,
        flareStride: t = 2,
        starRays: r,
        intensity: n,
        threshold: i,
        streakScale: o,
        hotspotPower: a,
        gate: l,
        tailColor: s,
        flareFragmentShader: u,
        compositeFragmentShader: c,
      }) {
        (super("LensFlarePass"),
          (this.flareScale = Math.min(1, Math.max(0.2, e))),
          (this.flareStride = Math.max(1, Math.floor(t))),
          (this.flareTarget = new sy.WebGLRenderTarget(1, 1, {
            minFilter: sy.LinearFilter,
            magFilter: sy.LinearFilter,
            format: sy.RGBAFormat,
            type: sy.UnsignedByteType,
            depthBuffer: !1,
            stencilBuffer: !1,
            generateMipmaps: !1,
          })),
          (this.flareTarget.texture.colorSpace = sy.LinearSRGBColorSpace),
          (this.flareTarget.texture.generateMipmaps = !1),
          (this.flareTarget.texture.name = "LensFlarePass.Target"),
          (this.flareMaterial = new sy.ShaderMaterial({
            uniforms: {
              tDiffuse: { value: null },
              uResolution: { value: new sy.Vector2(1, 1) },
              uEnabled: { value: 1 },
              uStarRays: { value: r },
              uIntensity: { value: n },
              uThreshold: { value: i },
              uStreakScale: { value: o },
              uHotspotPower: { value: a },
              uGate: { value: l },
              uTailColor: { value: new sy.Color(s) },
            },
            vertexShader: cS,
            fragmentShader: ((e) =>
              e.replace(/#include\s+<colorspace_fragment>\s*/g, ""))(u),
            depthTest: !1,
            depthWrite: !1,
            transparent: !1,
            toneMapped: !1,
          })),
          (this.compositeMaterial = new sy.ShaderMaterial({
            uniforms: { tBase: { value: null }, tFlare: { value: null } },
            vertexShader: cS,
            fragmentShader: c,
            depthTest: !1,
            depthWrite: !1,
            transparent: !1,
            toneMapped: !1,
          })),
          (this.fullscreenMaterial = this.compositeMaterial));
      }
      setParams({
        starRays: e,
        intensity: t,
        threshold: r,
        streakScale: n,
        hotspotPower: i,
        gate: o,
        tailColor: a,
      }) {
        ((this.flareMaterial.uniforms.uStarRays.value = e),
          (this.flareMaterial.uniforms.uIntensity.value = t),
          (this.flareMaterial.uniforms.uThreshold.value = r),
          (this.flareMaterial.uniforms.uStreakScale.value = n),
          (this.flareMaterial.uniforms.uHotspotPower.value = i),
          (this.flareMaterial.uniforms.uGate.value = o),
          this.flareMaterial.uniforms.uTailColor.value.set(a));
      }
      setFlareDownsample(e) {
        ((this.flareScale = Math.min(1, Math.max(0.2, e))),
          this.resizeFlareTarget());
      }
      setFlareStride(e) {
        this.flareStride = Math.max(1, Math.floor(e));
      }
      resetFlareCadence() {
        this.flareFrame = 0;
      }
      setSize(e, t) {
        ((this.width = Math.max(1, Math.floor(e))),
          (this.height = Math.max(1, Math.floor(t))),
          this.flareMaterial.uniforms.uResolution.value.set(
            this.width,
            this.height,
          ),
          this.resizeFlareTarget());
      }
      resizeFlareTarget() {
        let e = Math.max(1, Math.floor(this.width * this.flareScale)),
          t = Math.max(1, Math.floor(this.height * this.flareScale));
        (this.flareTarget.setSize(e, t), this.resetFlareCadence());
      }
      render(e, t, r) {
        t &&
          (this.flareFrame % this.flareStride == 0 &&
            ((this.flareMaterial.uniforms.tDiffuse.value = t.texture),
            (this.fullscreenMaterial = this.flareMaterial),
            e.setRenderTarget(this.flareTarget),
            e.clear(),
            e.render(this.scene, this.camera)),
          (this.flareFrame += 1),
          (this.compositeMaterial.uniforms.tBase.value = t.texture),
          (this.compositeMaterial.uniforms.tFlare.value =
            this.flareTarget.texture),
          (this.fullscreenMaterial = this.compositeMaterial),
          e.setRenderTarget(this.renderToScreen ? null : r),
          e.clear(),
          e.render(this.scene, this.camera));
      }
      dispose() {
        (this.flareTarget.dispose(),
          this.flareMaterial.dispose(),
          this.compositeMaterial.dispose());
      }
    }
    
class cI {
      cssResolution = new sy.Vector2(1, 1);
      devicePixelRatio = 1;
      trail = Array.from({ length: 16 }, () => new sy.Vector2(0.5, 0.5));
      trailStrength = Array.from({ length: 16 }, () => 0);
      lastPointerCell = new sy.Vector2(-1, -1);
      pixelSize = 16;
      uniforms = {
        uTrail: { value: this.trail },
        uTrailStrength: { value: this.trailStrength },
        uTrailCount: { value: 14 },
        uPointerColor: { value: new sy.Color(cF) },
        uPointerOpacity: { value: 1 },
        uPointerDotRadius: { value: 0.8 },
        uPointerPixelSize: { value: this.pixelSize },
        uResolution: { value: new sy.Vector2(1, 1) },
        uDevicePixelRatio: { value: this.devicePixelRatio },
      };
      setColor(e) {
        this.uniforms.uPointerColor.value.set(e);
      }
      setPixelSize(e) {
        ((this.pixelSize = e), (this.uniforms.uPointerPixelSize.value = e));
      }
      setDisplayMetrics(e, t, r) {
        (this.cssResolution.set(Math.max(1, e), Math.max(1, t)),
          (this.devicePixelRatio = Math.max(1, r)),
          (this.uniforms.uDevicePixelRatio.value = this.devicePixelRatio));
      }
      setResolution(e, t) {
        this.uniforms.uResolution.value.set(Math.max(1, e), Math.max(1, t));
      }
      updatePointer(e, t, r) {
        let n = Math.max(
            this.pixelSize / Math.max(this.cssResolution.x, 1),
            1e-6,
          ),
          i = Math.max(
            this.pixelSize / Math.max(this.cssResolution.y, 1),
            1e-6,
          );
        for (let e = +!!t; e < 14; e += 1)
          this.trailStrength[e] = sy.MathUtils.damp(
            this.trailStrength[e],
            0,
            2,
            r,
          );
        if (t) {
          let t = Math.floor(e.x / n),
            r = Math.floor(e.y / i);
          if (t !== this.lastPointerCell.x || r !== this.lastPointerCell.y) {
            for (let e = 13; e > 0; e -= 1)
              (this.trail[e].copy(this.trail[e - 1]),
                (this.trailStrength[e] = this.trailStrength[e - 1]));
            this.lastPointerCell.set(t, r);
          }
          (this.trail[0].set(e.x, e.y), (this.trailStrength[0] = 1));
          return;
        }
        this.lastPointerCell.set(-1, -1);
      }
    }
    function cP(e, t) {
      return new sy.WebGLRenderTarget(e, t, {
        depthBuffer: !1,
        stencilBuffer: !1,
        minFilter: sy.LinearFilter,
        magFilter: sy.LinearFilter,
        format: sy.RGBAFormat,
        type: sy.HalfFloatType,
      });
    }
    function ck(e, t) {
      return new sy.ShaderMaterial({
        uniforms: t,
        vertexShader:
          "varying vec2 vUv;\n\nvoid main() {\n  vUv = position.xy * 0.5 + 0.5;\n  gl_Position = vec4(position.xy, 1.0, 1.0);\n}",
        fragmentShader: e,
        depthTest: !1,
        depthWrite: !1,
        transparent: !1,
        toneMapped: !1,
      });
    }
    class cO extends StudyPass {
      simResolution;
      simWidth = 1;
      simHeight = 1;
      viewportWidth = 1;
      viewportHeight = 1;
      pressureIterations;
      effectEnabled = !0;
      pointerOverlayEnabled = !0;
      resolution = new sy.Vector2(1, 1);
      pointerOverlay = new cI();
      pointer = new sy.Vector2(-1, -1);
      pointerDelta = new sy.Vector2(0, 0);
      velocityRead = cP(1, 1);
      velocityWrite = cP(1, 1);
      curlTarget = cP(1, 1);
      vortTarget = cP(1, 1);
      divergenceTarget = cP(1, 1);
      pressureA = cP(1, 1);
      pressureB = cP(1, 1);
      projectedVelocityTarget = cP(1, 1);
      curlMaterial;
      vorticityMaterial;
      divergenceMaterial;
      clearMaterial;
      pressureMaterial;
      gradientMaterial;
      advectMaterial;
      displayMaterial;
      constructor({
        strength: e = 0.3,
        radius: t = 1.5,
        velocityScale: r = 1,
        chromaticStrength: n = 0.002,
        pressureIterations: i = 4,
        curlStrength: o = 0,
        velocityDissipation: a = 3,
        simResolution: l = 160,
      }) {
        (super("FluidPushPass"),
          (this.simResolution = l),
          (this.pressureIterations = i));
        const s = new sy.Vector2(1, 1),
          u = new sy.Vector2(1, 1);
        ((this.curlMaterial = ck(
          "uniform sampler2D uVelocity;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;\n  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;\n  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;\n  float value = 0.5 * (right - left - top + bottom);\n  gl_FragColor = vec4(value, 0.0, 0.0, 1.0);\n}",
          { uVelocity: { value: null }, uTexelSize: { value: s.clone() } },
        )),
          (this.vorticityMaterial = ck(
            "uniform sampler2D uVelocity;\nuniform sampler2D uCurl;\nuniform vec2 uTexelSize;\nuniform vec2 uResolution;\nuniform vec2 uPointer;\nuniform vec2 uPointerDelta;\nuniform float uCurlStrength;\nuniform float uSplatRadius;\nuniform float uSplatForce;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = abs(texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);\n  float right = abs(texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);\n  float top = abs(texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);\n  float bottom = abs(texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);\n  float center = texture2D(uCurl, vUv).x;\n\n  vec2 force = vec2(top - bottom, right - left);\n  float forceLength = length(force);\n  if (forceLength > 0.0001) {\n    force /= forceLength;\n  } else {\n    force = vec2(0.0);\n  }\n\n  force *= uCurlStrength * center;\n  force.y *= -1.0;\n\n  vec2 velocity = texture2D(uVelocity, vUv).xy;\n  velocity += force * 0.016;\n  velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));\n\n  vec2 mouseUv = uPointer / max(uResolution, vec2(0.0001));\n  vec2 diff = vUv - mouseUv;\n  diff.x *= uResolution.x / max(uResolution.y, 0.0001);\n  float pointerMask = exp(-dot(diff, diff) / max(uSplatRadius, 0.0001));\n  velocity += (uPointerDelta / max(uResolution, vec2(0.0001))) * pointerMask * uSplatForce;\n\n  gl_FragColor = vec4(velocity, 0.0, 1.0);\n}",
            {
              uVelocity: { value: null },
              uCurl: { value: null },
              uTexelSize: { value: s.clone() },
              uResolution: { value: u.clone() },
              uPointer: { value: this.pointer },
              uPointerDelta: { value: this.pointerDelta },
              uCurlStrength: { value: o },
              uSplatRadius: { value: Math.max(0.002 * t, 5e-4) },
              uSplatForce: { value: Math.max(3e3 * r, 0) },
            },
          )),
          (this.divergenceMaterial = ck(
            "uniform sampler2D uVelocity;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;\n  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;\n  float divergence = 0.5 * (right - left + top - bottom);\n  gl_FragColor = vec4(divergence, 0.0, 0.0, 1.0);\n}",
            { uVelocity: { value: null }, uTexelSize: { value: s.clone() } },
          )),
          (this.clearMaterial = ck(
            "void main() {\n  gl_FragColor = vec4(0.0);\n}",
            {},
          )),
          (this.pressureMaterial = ck(
            "uniform sampler2D uPressure;\nuniform sampler2D uDivergence;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;\n  float divergence = texture2D(uDivergence, vUv).x;\n  float pressure = (left + right + top + bottom - divergence) * 0.25;\n  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);\n}",
            {
              uPressure: { value: null },
              uDivergence: { value: null },
              uTexelSize: { value: s.clone() },
            },
          )),
          (this.gradientMaterial = ck(
            "uniform sampler2D uVelocity;\nuniform sampler2D uPressure;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;\n  vec2 velocity = texture2D(uVelocity, vUv).xy;\n  velocity -= vec2(right - left, top - bottom);\n  gl_FragColor = vec4(velocity, 0.0, 1.0);\n}",
            {
              uVelocity: { value: null },
              uPressure: { value: null },
              uTexelSize: { value: s.clone() },
            },
          )),
          (this.advectMaterial = ck(
            "uniform sampler2D uVelocity;\nuniform sampler2D uProjectedVelocity;\nuniform vec2 uTexelSize;\nuniform float uDissipation;\nvarying vec2 vUv;\n\nvoid main() {\n  vec2 velocity = texture2D(uProjectedVelocity, vUv).xy;\n  vec2 coord = clamp(vUv - velocity * uTexelSize * 0.016, 0.0, 1.0);\n  vec2 advected = texture2D(uProjectedVelocity, coord).xy;\n  advected /= 1.0 + uDissipation * 0.016;\n  gl_FragColor = vec4(advected, 0.0, 1.0);\n}",
            {
              uVelocity: { value: null },
              uProjectedVelocity: { value: null },
              uTexelSize: { value: s.clone() },
              uDissipation: { value: a },
            },
          )),
          (this.displayMaterial = ck(
            `uniform sampler2D tDiffuse;
uniform sampler2D uVelocity;
uniform vec2 uSimSize;
uniform float uDisplacementStrength;
uniform float uChromaticBoost;
uniform float uEffectEnabled;

vec3 spectrum(float x) {
  return cos((x - vec3(0.0, 0.5, 1.0)) * vec3(0.6, 1.0, 0.5) * 3.14);
}

vec4 getFluidDisplayColor(vec2 uv) {
  vec2 velocity = texture2D(uVelocity, uv).xy;
  float effectEnabled = step(0.5, uEffectEnabled);
  vec2 displacement = velocity / max(uSimSize, vec2(1.0)) * uDisplacementStrength * effectEnabled;
  float velocityMagnitude = length(displacement);

  const int samples = 4; // 采样次数
  vec4 color = vec4(0.0);
  vec3 weightSum = vec3(0.0);

  for (int index = 0; index < samples; index++) {
    float t = float(index) / float(samples - 1);
    vec3 weight = max(vec3(0.0), cos((t - vec3(0.0, 0.5, 1.0)) * 3.14159 * 0.5));
    vec4 sampleColor = texture2D(tDiffuse, clamp(uv - displacement * 0.3 * (t + 0.3) * velocityMagnitude, 0.0, 1.0));
    color.rgb += sampleColor.rgb * weight;
    color.a += sampleColor.a * (weight.r + weight.g + weight.b) / 3.0;
    weightSum += weight;
  }

  color.rgb /= max(weightSum, vec3(0.0001));
  color.a /= max((weightSum.r + weightSum.g + weightSum.b) / 3.0, 0.0001);

  vec3 spectralHighlight = spectrum(sin(velocityMagnitude * 2.0) * 0.4 + 0.6);
  color.rgb += spectralHighlight * smoothstep(0.2, 0.8, velocityMagnitude) * 0.5 * uChromaticBoost * effectEnabled;

  return color;
}

uniform vec2 uTrail[16];
uniform float uTrailStrength[16];
uniform float uTrailCount;
uniform vec3 uPointerColor;
uniform float uPointerOpacity;
uniform float uPointerDotRadius;
uniform float uPointerPixelSize;
uniform vec2 uResolution;
uniform float uDevicePixelRatio;

float cellEquals(vec2 a, vec2 b) {
  vec2 d = abs(a - b);
  return 1.0 - step(0.5, max(d.x, d.y));
}

vec4 applyPointerOverlay(vec2 uv, vec4 baseColor) {
  float cssPixelSize = uPointerPixelSize * max(uDevicePixelRatio, 1.0);
  vec2 normalizedPixelSize = vec2(
    cssPixelSize / max(uResolution.x, 1.0),
    cssPixelSize / max(uResolution.y, 1.0)
  );

  vec2 safePixelSize = max(normalizedPixelSize, vec2(1e-6));
  vec2 cellId = floor(uv / safePixelSize);
  vec2 cellUV = fract(uv / safePixelSize);

  float highlight = 0.0;
  for (int i = 0; i < 16; i++) {
    float enabled = step(float(i), uTrailCount - 1.0);
    vec2 pointerCell = floor(uTrail[i] / safePixelSize);
    float isSame = cellEquals(cellId, pointerCell);
    float weight = clamp(uTrailStrength[i], 0.0, 1.0);
    highlight = max(highlight, enabled * isSame * weight);
  }

  float distToCenter = distance(cellUV, vec2(0.5));
  float aa = fwidth(distToCenter) * 1.5;
  float radius = clamp(uPointerDotRadius, 0.0, 1.0);
  float circleMask = smoothstep(radius, radius - aa, distToCenter);
  float overlayAlpha = circleMask * highlight * clamp(uPointerOpacity, 0.0, 1.0);
  baseColor.rgb = mix(baseColor.rgb, uPointerColor, overlayAlpha);

  return baseColor;
}

varying vec2 vUv;

void main() {
  vec4 color = getFluidDisplayColor(vUv);
  gl_FragColor = applyPointerOverlay(vUv, color);
  #include <colorspace_fragment>
}`,
            {
              tDiffuse: { value: null },
              uVelocity: { value: null },
              uSimSize: { value: new sy.Vector2(l, l) },
              uDisplacementStrength: { value: Math.max(e / 0.3, 0) },
              uChromaticBoost: { value: Math.max(n / 0.004, 0) },
              uEffectEnabled: { value: 1 },
              ...this.pointerOverlay.uniforms,
            },
          )),
          (this.fullscreenMaterial = this.displayMaterial));
      }
      setEffectEnabled(e) {
        ((this.effectEnabled = e),
          (this.displayMaterial.uniforms.uEffectEnabled.value = +!!e));
      }
      setPointerOverlayEnabled(e) {
        ((this.pointerOverlayEnabled = e),
          (this.displayMaterial.uniforms.uPointerOpacity.value = 1 * !!e));
      }
      setPointerColor(e) {
        this.pointerOverlay.setColor(e);
      }
      setPointerPixelSize(e) {
        (this.pointerOverlay.setPixelSize(e),
          this.pointerOverlayEnabled &&
            (this.displayMaterial.uniforms.uPointerOpacity.value = 1));
      }
      setDisplayMetrics(e, t, r) {
        this.pointerOverlay.setDisplayMetrics(e, t, r);
      }
      updatePointer(e, t, r) {
        this.pointerOverlay.updatePointer(e, t, r);
      }
      setPointer(e) {
        this.pointer.copy(e);
      }
      setPointerDelta(e) {
        this.pointerDelta.copy(e);
      }
      setSize(e, t) {
        ((this.viewportWidth = Math.max(1, e)),
          (this.viewportHeight = Math.max(1, t)));
        let r = this.simResolution,
          n = this.viewportWidth / this.viewportHeight;
        (n > 1
          ? ((this.simWidth = Math.round(r * n)), (this.simHeight = r))
          : ((this.simWidth = r),
            (this.simHeight = Math.round(r / Math.max(n, 1e-4)))),
          this.resizeRenderTarget(this.velocityRead),
          this.resizeRenderTarget(this.velocityWrite),
          this.resizeRenderTarget(this.curlTarget),
          this.resizeRenderTarget(this.vortTarget),
          this.resizeRenderTarget(this.divergenceTarget),
          this.resizeRenderTarget(this.pressureA),
          this.resizeRenderTarget(this.pressureB),
          this.resizeRenderTarget(this.projectedVelocityTarget));
        let i = 1 / this.simWidth,
          o = 1 / this.simHeight,
          a = new sy.Vector2(this.viewportWidth, this.viewportHeight),
          l = new sy.Vector2(this.simWidth, this.simHeight);
        for (let e of (this.resolution.copy(a),
        this.pointerOverlay.setResolution(
          this.viewportWidth,
          this.viewportHeight,
        ),
        [
          this.curlMaterial,
          this.vorticityMaterial,
          this.divergenceMaterial,
          this.pressureMaterial,
          this.gradientMaterial,
          this.advectMaterial,
        ]))
          e.uniforms.uTexelSize && e.uniforms.uTexelSize.value.set(i, o);
        (this.vorticityMaterial.uniforms.uResolution.value.copy(a),
          this.displayMaterial.uniforms.uSimSize.value.copy(l));
      }
      render(e, t, r) {
        if (!t) return;
        let n = e.getRenderTarget();
        if (this.effectEnabled) {
          ((this.curlMaterial.uniforms.uVelocity.value =
            this.velocityRead.texture),
            this.renderMaterial(e, this.curlMaterial, this.curlTarget),
            (this.vorticityMaterial.uniforms.uVelocity.value =
              this.velocityRead.texture),
            (this.vorticityMaterial.uniforms.uCurl.value =
              this.curlTarget.texture),
            this.renderMaterial(e, this.vorticityMaterial, this.vortTarget),
            (this.divergenceMaterial.uniforms.uVelocity.value =
              this.vortTarget.texture),
            this.renderMaterial(
              e,
              this.divergenceMaterial,
              this.divergenceTarget,
            ),
            this.renderMaterial(e, this.clearMaterial, this.pressureA));
          let t = this.pressureA,
            r = this.pressureB;
          for (let n = 0; n < this.pressureIterations; n += 1) {
            ((this.pressureMaterial.uniforms.uPressure.value = t.texture),
              (this.pressureMaterial.uniforms.uDivergence.value =
                this.divergenceTarget.texture),
              this.renderMaterial(e, this.pressureMaterial, r));
            let n = t;
            ((t = r), (r = n));
          }
          ((this.gradientMaterial.uniforms.uVelocity.value =
            this.vortTarget.texture),
            (this.gradientMaterial.uniforms.uPressure.value = t.texture),
            this.renderMaterial(
              e,
              this.gradientMaterial,
              this.projectedVelocityTarget,
            ),
            (this.advectMaterial.uniforms.uVelocity.value =
              this.velocityRead.texture),
            (this.advectMaterial.uniforms.uProjectedVelocity.value =
              this.projectedVelocityTarget.texture),
            this.renderMaterial(e, this.advectMaterial, this.velocityWrite),
            this.swapVelocityTargets());
        }
        ((this.displayMaterial.uniforms.tDiffuse.value = t.texture),
          (this.displayMaterial.uniforms.uVelocity.value =
            this.velocityRead.texture),
          (this.fullscreenMaterial = this.displayMaterial),
          e.setRenderTarget(this.renderToScreen ? null : r),
          e.clear(),
          e.render(this.scene, this.camera),
          e.setRenderTarget(n));
      }
      dispose() {
        (this.velocityRead.dispose(),
          this.velocityWrite.dispose(),
          this.curlTarget.dispose(),
          this.vortTarget.dispose(),
          this.divergenceTarget.dispose(),
          this.pressureA.dispose(),
          this.pressureB.dispose(),
          this.projectedVelocityTarget.dispose(),
          this.curlMaterial.dispose(),
          this.vorticityMaterial.dispose(),
          this.divergenceMaterial.dispose(),
          this.clearMaterial.dispose(),
          this.pressureMaterial.dispose(),
          this.gradientMaterial.dispose(),
          this.advectMaterial.dispose(),
          this.displayMaterial.dispose());
      }
      renderMaterial(e, t, r) {
        ((this.fullscreenMaterial = t),
          e.setRenderTarget(r),
          e.clear(),
          e.render(this.scene, this.camera));
      }
      resizeRenderTarget(e) {
        e.setSize(this.simWidth, this.simHeight);
      }
      swapVelocityTargets() {
        let e = this.velocityRead;
        ((this.velocityRead = this.velocityWrite), (this.velocityWrite = e));
      }
    }
    
export {cT as LensFlarePass,cO as FluidPushPass};
