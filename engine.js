'use strict';
// Small WebGL renderer: flat-shaded, vertex-coloured, with fog.
const M = {
  perspective(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
    return [t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*d,-1, 0,0,2*f*n*d,0];
  },
  sub: (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]],
  cross: (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  dot: (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  norm(a) { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; },
  lookAt(eye, at) {
    const z = M.norm(M.sub(eye, at)), x = M.norm(M.cross([0,1,0], z)), y = M.cross(z, x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
            -M.dot(x,eye), -M.dot(y,eye), -M.dot(z,eye), 1];
  },
  mul(a, b) {
    const o = [];
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  }
};

class Mesh {
  constructor() { this.data = []; }
  // c = a point inside the shape, so the normal always faces outward
  tri(a, b, d, col, c) {
    let n = M.norm(M.cross(M.sub(b,a), M.sub(d,a)));
    if (M.dot(n, M.sub(a,c)) < 0) n = [-n[0], -n[1], -n[2]];
    for (const p of [a,b,d]) this.data.push(...p, ...n, ...col);
  }
  quad(a, b, d, e, col, c) { this.tri(a,b,d,col,c); this.tri(a,d,e,col,c); }
  // x,z = centre, y = bottom
  box(x, y, z, w, h, d, col) {
    const X=[x-w/2,x+w/2], Y=[y,y+h], Z=[z-d/2,z+d/2], c=[x,y+h/2,z];
    const p = (i,j,k) => [X[i],Y[j],Z[k]];
    for (const s of [0,1]) {
      this.quad(p(s,0,0), p(s,1,0), p(s,1,1), p(s,0,1), col, c);
      this.quad(p(0,s,0), p(1,s,0), p(1,s,1), p(0,s,1), col, c);
      this.quad(p(0,0,s), p(1,0,s), p(1,1,s), p(0,1,s), col, c);
    }
  }
  // cone when top = 0, otherwise a cylinder-like shape
  cone(x, y, z, r, h, col, top = 0, sides = 7) {
    const c = [x, y+h/2, z], at = [x, y+h, z];
    for (let i = 0; i < sides; i++) {
      const a = i/sides*Math.PI*2, b = (i+1)/sides*Math.PI*2;
      const p = (t,rad,hy) => [x+Math.cos(t)*rad, y+hy, z+Math.sin(t)*rad];
      this.quad(p(a,r,0), p(b,r,0), p(b,top,h), p(a,top,h), col, c);
      if (top) this.tri(at, p(a,top,h), p(b,top,h), col, c);
    }
  }
}

class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl', {antialias: true});
    if (!gl) throw new Error('WebGL is not available');
    const prog = gl.createProgram();
    const add = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    };
    add(gl.VERTEX_SHADER, `attribute vec3 p,n,c; uniform mat4 m; uniform float grow; uniform vec4 tint; varying vec3 col; varying float dist;
      void main(){ gl_Position=m*vec4(p+n*grow,1.);
      float l=.55+.45*max(dot(n,normalize(vec3(.4,.85,.3))),0.);
      col=mix(c*l,tint.rgb,tint.a); dist=gl_Position.w; }`);
    add(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 col; varying float dist; uniform float fs; uniform float al;
      void main(){ float f=clamp((dist-fs)/420.,0.,1.);
      gl_FragColor=vec4(mix(col,vec3(.56,.816,.91),f),al); }`);
    gl.linkProgram(prog); gl.useProgram(prog);
    this.attr = ['p','n','c'].map(n => gl.getAttribLocation(prog, n));
    this.uM = gl.getUniformLocation(prog, 'm');
    this.uF = gl.getUniformLocation(prog, 'fs');
    this.uA = gl.getUniformLocation(prog, 'al');
    this.uG = gl.getUniformLocation(prog, 'grow');
    this.uT = gl.getUniformLocation(prog, 'tint');
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.56, .816, .91, 1);
  }
  upload(mesh) {
    const gl = this.gl, buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.data), gl.STATIC_DRAW);
    return {buf, count: mesh.data.length / 9};
  }
  begin(eye, target, fog, zoom = 1) {
    const gl = this.gl, c = this.canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const w = Math.round(c.clientWidth*dpr), h = Math.round(c.clientHeight*dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const fov = 2*Math.atan(Math.tan((w < h ? 1.15 : .95)/2)/zoom);
    this.vp = M.mul(M.perspective(fov, w/h, .3, 900), M.lookAt(eye, target));
    gl.uniform1f(this.uF, fog);
  }
  // a buffer that is refilled every frame (for the flame aura)
  stream(mesh, buf = this.gl.createBuffer()) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.data), gl.DYNAMIC_DRAW);
    return {buf, count: mesh.data.length / 9};
  }
  glow(model, place, alpha, grow, tint) {
    const gl = this.gl;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    this.mesh(model, place, alpha, grow, tint);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  mesh(model, place, alpha = 1, grow = 0, tint = [0,0,0,0]) {
    const gl = this.gl;
    gl.uniform1f(this.uG, grow); gl.uniform4fv(this.uT, tint || [0,0,0,0]);
    gl.uniform1f(this.uA, alpha);
    gl.uniformMatrix4fv(this.uM, false, place ? M.mul(this.vp, place) : this.vp);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.buf);
    this.attr.forEach((a,i) => {
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, i*12);
    });
    gl.drawArrays(gl.TRIANGLES, 0, model.count);
  }
}
