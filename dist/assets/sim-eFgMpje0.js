import{D as e,g as t,k as n,o as r}from"./index-d76NOcI8.js";import{$ as i,$r as a,A as o,Ar as s,At as c,Br as l,C as u,Cr as d,Ct as f,Dn as p,Dr as m,Dt as h,En as g,Er as _,Et as v,G as y,Gr as b,Hr as x,Ir as S,It as C,Jr as w,Jt as T,K as E,Kr as D,L as O,Lt as k,M as A,Nr as j,Nt as ee,O as te,On as M,Ot as ne,P as re,Pr as ie,Pt as ae,Q as oe,Qr as se,R as ce,Rr as le,Sn as ue,Sr as N,St as de,T as fe,U as P,Ur as F,Ut as pe,V as me,Vr as he,W as I,Wr as ge,Wt as _e,Xr as et,Xt as tt,Y as nt,Yr as rt,Yt as it,Z as at,Zr as ot,Zt as st,_n as ct,_r as lt,_t as ut,ai as dt,an as ft,ar as pt,b as mt,bn as ht,br as gt,cn as _t,cr as en,dn as tn,dt as nn,ei as rn,en as an,fn as L,gn as on,gr as sn,gt as R,hn as cn,ht as z,ii as ln,ir as un,it as B,j as V,jr as dn,jt as fn,k as pn,kr as mn,kt as hn,ln as gn,lr as _n,lt as er,mn as tr,mt as nr,ni as rr,nn as ir,nt as ar,on as or,or as sr,pt as cr,q as lr,qr as ur,qt as dr,ri as fr,rn as pr,rt as mr,ti as hr,tn as H,un as gr,ur as _r,ut as ei,v as ti,vn as ni,vt as ri,w as ii,wr as ai,x as oi,xt as si,yr as ci,yt as li,zr as ui}from"./Backdrop-BMP5-tvo.js";import{A as di,B as fi,C as pi,E as mi,F as hi,I as gi,N as _i,O as ea,P as ta,S as na,T as ra,V as ia,a as aa,b as oa,c as sa,d as ca,f as la,g as ua,h as U,i as da,j as fa,k as pa,m as ma,n as ha,p as ga,r as _a,t as eo,u as to,v as no,w as ro,y as io,z as ao}from"./tdm-CJ9r1spK.js";function oo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function so(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var W={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},G={common:{diffuse:{value:new ei(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new H}},envmap:{envMap:{value:null},envMapRotation:{value:new H},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new H}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new H}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new H},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new H},normalScale:{value:new x(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new H},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new H}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new H}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new H}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ei(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ei(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0},uvTransform:{value:new H}},sprite:{diffuse:{value:new ei(0xffffff)},opacity:{value:1},center:{value:new x(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}}},co={basic:{uniforms:rr([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:W.meshbasic_vert,fragmentShader:W.meshbasic_frag},lambert:{uniforms:rr([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ei(0)},envMapIntensity:{value:1}}]),vertexShader:W.meshlambert_vert,fragmentShader:W.meshlambert_frag},phong:{uniforms:rr([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ei(0)},specular:{value:new ei(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:W.meshphong_vert,fragmentShader:W.meshphong_frag},standard:{uniforms:rr([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new ei(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag},toon:{uniforms:rr([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new ei(0)}}]),vertexShader:W.meshtoon_vert,fragmentShader:W.meshtoon_frag},matcap:{uniforms:rr([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:W.meshmatcap_vert,fragmentShader:W.meshmatcap_frag},points:{uniforms:rr([G.points,G.fog]),vertexShader:W.points_vert,fragmentShader:W.points_frag},dashed:{uniforms:rr([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:W.linedashed_vert,fragmentShader:W.linedashed_frag},depth:{uniforms:rr([G.common,G.displacementmap]),vertexShader:W.depth_vert,fragmentShader:W.depth_frag},normal:{uniforms:rr([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:W.meshnormal_vert,fragmentShader:W.meshnormal_frag},sprite:{uniforms:rr([G.sprite,G.fog]),vertexShader:W.sprite_vert,fragmentShader:W.sprite_frag},background:{uniforms:{uvTransform:{value:new H},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:W.background_vert,fragmentShader:W.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new H}},vertexShader:W.backgroundCube_vert,fragmentShader:W.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:W.cube_vert,fragmentShader:W.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:W.equirect_vert,fragmentShader:W.equirect_frag},distance:{uniforms:rr([G.common,G.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:W.distance_vert,fragmentShader:W.distance_frag},shadow:{uniforms:rr([G.lights,G.fog,{color:{value:new ei(0)},opacity:{value:1}}]),vertexShader:W.shadow_vert,fragmentShader:W.shadow_frag}};co.physical={uniforms:rr([co.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new H},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new H},clearcoatNormalScale:{value:new x(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new H},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new H},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new H},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new H},sheen:{value:0},sheenColor:{value:new ei(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new H},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new H},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new H},transmissionSamplerSize:{value:new x},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new H},attenuationDistance:{value:0},attenuationColor:{value:new ei(0)},specularColor:{value:new ei(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new H},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new H},anisotropyVector:{value:new x},anisotropyMap:{value:null},anisotropyMapTransform:{value:new H}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag};var lo={r:0,b:0,g:0},uo=new ir,fo=new H;fo.set(-1,0,0,0,1,0,0,0,1);function po(e,t,n,r,i,a){let o=new ei(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(lo,rn(e)),n.buffers.color.setClear(lo.r,lo.g,lo.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new pr(new ar(1,1,1),new ci({name:`BackgroundCubeMaterial`,uniforms:w(co.backgroundCube.uniforms),vertexShader:co.backgroundCube.vertexShader,fragmentShader:co.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(uo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(fo),l.material.toneMapped=nn.getTransfer(i.colorSpace)!==lt,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new pr(new ni(2,2),new ci({name:`BackgroundMaterial`,uniforms:w(co.background.uniforms),vertexShader:co.background.vertexShader,fragmentShader:co.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=nn.getTransfer(i.colorSpace)!==lt,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function mo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function ho(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function go(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(ln(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&ln(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&ln(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function _o(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ct,s=new H,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var es=class extends D{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new z(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ar(5,5,5),i=new ci({name:`CubemapFromEquirect`,uniforms:w(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new pr(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=dr),new cr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ts=256,ns=3,rs=20,is=256,as=16,os=3,ss=new F,cs=new ei,ls=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new cr(1,10,null),this._boxMesh=new pr(new ar(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ss}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(cs));let h=new cr(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gs(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hs(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ts,se(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?ts:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=us(e,!1,!1),n=Math.log2(e)-ns;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=us(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=gs()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=hs()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=fs(),this._integrationMaterial=ps());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/as);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-os)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(is*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=ms());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function us(e,t,n){return new es(e,{minFilter:T,generateMipmaps:t,type:k,colorSpace:tt,depthBuffer:n})}function ds(e,t,n){return new ci({name:e,uniforms:t,vertexShader:W.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function fs(){return ds(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${is}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ps(){return ds(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:as}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ms(){return ds(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${rs}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function hs(){return ds(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function gs(){return ds(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function _s(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new es(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new ls(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new ls(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function ec(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&dt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function tc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function c(e){l(e.target)}function l(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,c),delete i[e.id],o.unregister(e);let s=a.get(e);s&&(t.remove(s),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function u(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,c=new(r.count>=65535?s:mn)(Math.ceil(o/3)*6,1),l=c.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];l[n++]=r,l[n++]=i,l[n++]=i,l[n++]=a,l[n++]=a,l[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;l[t++]=n,l[t++]=r,l[t++]=r,l[t++]=i,l[t++]=i,l[t++]=n}}c.version=i;let u=a.get(e);u&&t.remove(u),a.set(e,c)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,c),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&u(e)}else u(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&l(t)}}}}function nc(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function rc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ot(`WebGLInfo: Unknown draw mode:`,r)}}}}function ic(e,t,n){let r=new WeakMap,i=new ge;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ri(h,p,m,u);g.type=fn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new x(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function ac(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var oc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function sc(e,t,n,r,i,a){let o=new D(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,l=null,u=null,d=new B;d.setAttribute(`position`,new c([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new c([0,2,0,0,2,0],2));let p=new sr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),m=new pr(d,p),h=new tr(-1,1,1,-1,0,1),g=null,_=null,v=!1,y,b=null,x=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),l!==null&&l.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,C=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new D(t,n,{type:k,depthBuffer:!1,stencilBuffer:!1}),l=new D(t,n,{type:k,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&u===null&&(u=new f(t,n),a===!0&&(u.format=de,u.type=S)),o.dispose(),o.depthTexture=r?u:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(u)}},this.begin=function(e,t){if(v||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),y=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=y,v=!0;let n=o,r=s;for(let i=0;i<x.length;i++){let a=x[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?l:s))}if(g!==e.outputColorSpace||_!==e.toneMapping){g=e.outputColorSpace,_=e.toneMapping,p.defines={},nn.getTransfer(g)===`srgb`&&(p.defines.SRGB_TRANSFER=``);let t=oc[_];t&&(p.defines[t]=``),p.needsUpdate=!0}p.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(b),e.render(m,h),b=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),l!==null&&l.dispose(),d.dispose(),p.dispose()}}var cc=new _,lc=new f(1,1),uc=new nr(1),dc=new ri,fc=new ut,pc=new z,mc=[],hc=[],gc=new Float32Array(16),_c=new Float32Array(9),el=new Float32Array(4);function tl(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=mc[i];if(a===void 0&&(a=new Float32Array(i),mc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function nl(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function rl(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function il(e,t){let n=hc[t];n===void 0&&(n=new Int32Array(t),hc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function al(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function ol(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(nl(n,t))return;e.uniform2fv(this.addr,t),rl(n,t)}}function sl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(nl(n,t))return;e.uniform3fv(this.addr,t),rl(n,t)}}function cl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(nl(n,t))return;e.uniform4fv(this.addr,t),rl(n,t)}}function ll(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(nl(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),rl(n,t)}else{if(nl(n,r))return;el.set(r),e.uniformMatrix2fv(this.addr,!1,el),rl(n,r)}}function ul(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(nl(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),rl(n,t)}else{if(nl(n,r))return;_c.set(r),e.uniformMatrix3fv(this.addr,!1,_c),rl(n,r)}}function dl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(nl(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),rl(n,t)}else{if(nl(n,r))return;gc.set(r),e.uniformMatrix4fv(this.addr,!1,gc),rl(n,r)}}function fl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function pl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(nl(n,t))return;e.uniform2iv(this.addr,t),rl(n,t)}}function ml(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(nl(n,t))return;e.uniform3iv(this.addr,t),rl(n,t)}}function hl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(nl(n,t))return;e.uniform4iv(this.addr,t),rl(n,t)}}function gl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function _l(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(nl(n,t))return;e.uniform2uiv(this.addr,t),rl(n,t)}}function eu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(nl(n,t))return;e.uniform3uiv(this.addr,t),rl(n,t)}}function tu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(nl(n,t))return;e.uniform4uiv(this.addr,t),rl(n,t)}}function nu(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function ru(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?nu(lc):cc,n.setTexture2D(t||a,i)}function iu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||fc,i)}function au(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?nu(uc):pc,n.setTextureCube(t||a,i)}function ou(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||dc,i)}function su(e){switch(e){case 5126:return al;case 35664:return ol;case 35665:return sl;case 35666:return cl;case 35674:return ll;case 35675:return ul;case 35676:return dl;case 5124:case 35670:return fl;case 35667:case 35671:return pl;case 35668:case 35672:return ml;case 35669:case 35673:return hl;case 5125:return gl;case 36294:return _l;case 36295:return eu;case 36296:return tu;case 35678:case 36198:case 36298:case 36306:case 35682:return ru;case 35679:case 36299:case 36307:return iu;case 35680:case 36300:case 36308:case 36293:return au;case 36289:case 36303:case 36311:case 36292:return ou}}function cu(e,t){e.uniform1fv(this.addr,t)}function lu(e,t){let n=tl(t,this.size,2);e.uniform2fv(this.addr,n)}function uu(e,t){let n=tl(t,this.size,3);e.uniform3fv(this.addr,n)}function du(e,t){let n=tl(t,this.size,4);e.uniform4fv(this.addr,n)}function fu(e,t){let n=tl(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function pu(e,t){let n=tl(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function mu(e,t){let n=tl(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hu(e,t){e.uniform1iv(this.addr,t)}function gu(e,t){e.uniform2iv(this.addr,t)}function _u(e,t){e.uniform3iv(this.addr,t)}function ed(e,t){e.uniform4iv(this.addr,t)}function td(e,t){e.uniform1uiv(this.addr,t)}function nd(e,t){e.uniform2uiv(this.addr,t)}function rd(e,t){e.uniform3uiv(this.addr,t)}function id(e,t){e.uniform4uiv(this.addr,t)}function ad(e,t,n){let r=this.cache,i=t.length,a=il(n,i),o;nl(r,a)||(e.uniform1iv(this.addr,a),rl(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?nu(lc):cc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function od(e,t,n){let r=this.cache,i=t.length,a=il(n,i);nl(r,a)||(e.uniform1iv(this.addr,a),rl(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||fc,a[e])}function sd(e,t,n){let r=this.cache,i=t.length,a=il(n,i),o;nl(r,a)||(e.uniform1iv(this.addr,a),rl(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?nu(uc):pc;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function cd(e,t,n){let r=this.cache,i=t.length,a=il(n,i);nl(r,a)||(e.uniform1iv(this.addr,a),rl(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||dc,a[e])}function ld(e){switch(e){case 5126:return cu;case 35664:return lu;case 35665:return uu;case 35666:return du;case 35674:return fu;case 35675:return pu;case 35676:return mu;case 5124:case 35670:return hu;case 35667:case 35671:return gu;case 35668:case 35672:return _u;case 35669:case 35673:return ed;case 5125:return td;case 36294:return nd;case 36295:return rd;case 36296:return id;case 35678:case 36198:case 36298:case 36306:case 35682:return ad;case 35679:case 36299:case 36307:return od;case 35680:case 36300:case 36308:case 36293:return sd;case 36289:case 36303:case 36311:case 36292:return cd}}var ud=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=su(t.type)}},dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ld(t.type)}},fd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},pd=/(\w+)(\])?(\[|\.)?/g;function md(e,t){e.seq.push(t),e.map[t.id]=t}function hd(e,t,n){let r=e.name,i=r.length;for(pd.lastIndex=0;;){let a=pd.exec(r),o=pd.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){md(n,l===void 0?new ud(s,e,t):new dd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new fd(s),md(n,e)),n=e}}}var gd=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);hd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function _d(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ef=37297,tf=0;function nf(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var rf=new H;function af(e){nn._getMatrix(rf,nn.workingColorSpace,e);let t=`mat3( ${rf.elements.map(e=>e.toFixed(4))} )`;switch(nn.getTransfer(e)){case st:return[t,`LinearTransferOETF`];case lt:return[t,`sRGBTransferOETF`];default:return ln(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function of(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+nf(e.getShaderSource(t),r)}return i}var sf={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},cf=new F;function lf(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function uf(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function df(e){return e!==``}function ff(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function pf(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mf=/^[ \t]*#include +<([\w\d./]+)>/gm;function hf(e){return e.replace(mf,gf)}function gf(e,t){let n=W[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return hf(n)}var _f=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ep(e){return e.replace(_f,tp)}function tp(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function np(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var rp={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},ip={302:`ENVMAP_MODE_REFRACTION`},ap={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function op(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return rp[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:ip[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:ap[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(df).join(`
`),p=lf(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(df).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(df).join(`
`)).length>0&&(g+=`
`)):(h=[np(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(df).join(`
`),g=[np(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:W.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=sf[t];return n===void 0?(ln(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,W.colorspace_pars_fragment,function(e,t){let n=af(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(nn.getLuminanceCoefficients(cf),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${cf.x.toFixed(4)}, ${cf.y.toFixed(4)}, ${cf.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(df).join(`
`)),o=hf(o),o=ff(o,n),o=pf(o,n),s=hf(s),s=ff(s,n),s=pf(s,n),o=ep(o),s=ep(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=_d(i,i.VERTEX_SHADER,v),x=_d(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=of(i,b,`vertex`),n=of(i,x,`fragment`);ot(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):ln(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new gd(i,m),w=uf(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ef)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=tf++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var sp=0,cp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new lp(e),t.set(e,n)),n}},lp=class{constructor(e){this.id=sp++,this.code=e,this.usedTimes=0}};function up(e,t,n,r,i,a){let o=new _e,s=new cp,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&ln(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=co[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),te=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,ie=!!x,ae=ie&&x.isPMREMTexture===!0,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,le=!!i.normalMap,ue=!!i.displacementMap,N=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,P=i.anisotropy>0,F=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,I=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,et=P&&!!i.anisotropyMap,tt=F&&!!i.clearcoatMap,nt=F&&!!i.clearcoatNormalMap,rt=F&&!!i.clearcoatRoughnessMap,it=pe&&!!i.diffuseRoughnessMap,at=I&&!!i.iridescenceMap,ot=I&&!!i.iridescenceThicknessMap,st=ge&&!!i.sheenColorMap,ct=ge&&!!i.sheenRoughnessMap,lt=!!i.specularMap,ut=!!i.specularColorMap,dt=!!i.specularIntensityMap,ft=_e&&!!i.transmissionMap,pt=_e&&!!i.thicknessMap,mt=!!i.gradientMap,ht=!!i.alphaMap,gt=i.alphaTest>0,_t=!!i.alphaHash,en=!!i.extensions,tn=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(tn=e.toneMapping);let rn=ae?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,an={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:te,instancingColor:te&&m.instanceColor!==null,instancingMorph:te&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:nn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:ie,envMapMode:ie&&x.mapping,envMapPMREM:ae,envMapMaxLod:ae?rn.length-1:null,envMapSize:ae?rn[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:le,displacementMap:ue,emissiveMap:N,normalMapObjectSpace:le&&i.normalMapType===1,normalMapTangentSpace:le&&i.normalMapType===0,packedNormalMap:le&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:de,roughnessMap:fe,anisotropy:P,anisotropyMap:et,clearcoat:F,clearcoatMap:tt,clearcoatNormalMap:nt,clearcoatRoughnessMap:rt,diffuseRoughness:pe,diffuseRoughnessMap:it,dispersion:me,retroreflection:he,iridescence:I,iridescenceMap:at,iridescenceThicknessMap:ot,sheen:ge,sheenColorMap:st,sheenRoughnessMap:ct,specularMap:lt,specularColorMap:ut,specularIntensityMap:dt,transmission:_e,transmissionMap:ft,thicknessMap:pt,gradientMap:mt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ht,alphaTest:gt,alphaHash:_t,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:oe&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:le&&p(i.normalMap.channel),displacementMapUv:ue&&p(i.displacementMap.channel),emissiveMapUv:N&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:et&&p(i.anisotropyMap.channel),clearcoatMapUv:tt&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:nt&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:at&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:st&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ct&&p(i.sheenRoughnessMap.channel),specularMapUv:lt&&p(i.specularMap.channel),specularColorMapUv:ut&&p(i.specularColorMap.channel),specularIntensityMapUv:dt&&p(i.specularIntensityMap.channel),transmissionMapUv:ft&&p(i.transmissionMap.channel),thicknessMapUv:pt&&p(i.thicknessMap.channel),alphaMapUv:ht&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||P),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||ht),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&le===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:tn,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&nn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:N&&i.emissiveMap.isVideoTexture===!0&&nn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:en&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(en&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return an.vertexUv1s=c.has(1),an.vertexUv2s=c.has(2),an.vertexUv3s=c.has(3),c.clear(),an},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=co[t];n=j.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new op(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function dp(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function fp(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function pp(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function mp(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||fp),r.length>1&&r.sort(t||pp),i.length>1&&i.sort(t||pp)}}}function hp(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new mp,e.set(t,[i])):n>=r.length?(i=new mp,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function gp(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new F,color:new ei};break;case`SpotLight`:n={position:new F,direction:new F,color:new ei,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new F,color:new ei,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new F,skyColor:new ei,groundColor:new ei};break;case`RectAreaLight`:n={color:new ei,position:new F,halfWidth:new F,halfHeight:new F}}return e[t.id]=n,n}}}function _p(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new x};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new x,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var em=0;function tm(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function nm(e){let t=new gp,n=_p(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new F);let i=new F,a=new ir,o=new ir;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(tm);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=em++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function rm(e){let t=new nm(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function im(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new rm(e),t.set(n,[a])):r>=i.length?(a=new rm(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var am=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,om=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,sm=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],cm=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],lm=new ir,um=new F,dm=new F;function fm(e,t,n){let r=new ee,i=new x,a=new x,o=new ge,s=new ft,c=new or,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},p=new ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new x},radius:{value:4}},vertexShader:am,fragmentShader:om}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new B;h.setAttribute(`position`,new mr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new pr(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;this.type===2&&(ln(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let m=v!==this.type;m&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){ln(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y));let g=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=g,d.map===null||m===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){ln(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new D(i.x,i.y,{format:un,type:k,minFilter:dr,magFilter:dr,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new f(i.x,i.y,fn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=si,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=gr,d.map.depthTexture.magFilter=gr}else l.isPointLight?(d.map=new es(i.x),d.map.depthTexture=new nr(i.x,le)):(d.map=new D(i.x,i.y),d.map.depthTexture=new f(i.x,i.y,le)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=si,this.type===1?(d.map.depthTexture.compareFunction=g?518:515,d.map.depthTexture.minFilter=dr,d.map.depthTexture.magFilter=dr):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=gr,d.map.depthTexture.magFilter=gr);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let _=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let v=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<_;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),um.setFromMatrixPosition(l.matrixWorld),e.position.copy(um),dm.copy(e.position),dm.add(sm[t]),e.up.copy(cm[t]),e.lookAt(dm),e.updateMatrixWorld(),n.makeTranslation(-um.x,-um.y,-um.z),lm.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(lm,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,v,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new D(i.x,i.y,{format:un,type:k}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=b(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)S(l[e],i,a,o,s,c)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function pm(e,t){let n=new function(){let t=!1,n=new ge,r=null,i=new ge(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=_r[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new ei(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let te=null,M={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new ge().fromArray(ne),ae=new ge().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),fe(!1),P(1),ce(e.CULL_FACE),de(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function le(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ue={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ue[103]=e.MIN,ue[104]=e.MAX;let N={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(le(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ot(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ot(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ot(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ot(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ue[n],ue[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(N[r],N[i],N[o],N[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function fe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function P(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function F(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):le(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:le,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:de,setMaterial:function(t,a){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),fe(o),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),F(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:fe,setCullFace:P,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:F,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),te!==t&&(e.activeTexture(t),te=t)},bindTexture:function(t,n,r){r===void 0&&(r=te===null?e.TEXTURE0+k-1:te);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(te!==r&&(e.activeTexture(r),te=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=M[te];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){ot(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){ot(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){ot(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){ot(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){ot(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){ot(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){ot(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){ot(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ot(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ot(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},te=null,M={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new ei(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function mm(e,t,n,r,i,o,s){let c=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new x,d=new WeakMap,f=new Set,p,m=new WeakMap,h=new Set,g=new FinalizationRegistry(e=>h.delete(e)),_=!1;try{_=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function v(e,t){return _?new OffscreenCanvas(e,t):et(`canvas`)}function y(e,t,n){let r=1,i=ct(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);p===void 0&&(p=v(n,a));let o=t?v(n,a):p;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),ln(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&ln(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function b(e){return e.generateMipmaps}function S(t){e.generateMipmap(t)}function C(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function w(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];ln(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||ln(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?st:nn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function E(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,ln(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function D(e,t){return b(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function O(e){let t=new WeakRef(e);r.get(e).__ref=t,h.add(t),g.register(e,t,t)}function k(e){let t=r.get(e).__ref;t!==void 0&&(h.delete(t),g.unregister(t))}function A(e){ee(e.target)}function j(e){te(e.target)}function ee(e){e.removeEventListener(`dispose`,A),k(e),M(e),e.isVideoTexture&&d.delete(e),e.isHTMLTexture&&f.delete(e)}function te(e){e.removeEventListener(`dispose`,j),k(e),re(e)}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=m.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ne(e),Object.keys(i).length===0&&m.delete(n)}r.remove(e)}function ne(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=m.get(i);delete a[n.__cacheKey],s.memory.textures--}function re(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ee(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),s.memory.textures--),r.remove(a[t])}r.remove(t)}let ie=0;function ae(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function oe(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=s.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)ln(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)ln(`WebGLRenderer: Texture marked for update but image is incomplete`);else{pe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function se(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?me(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ce={[_n]:e.REPEAT,[er]:e.CLAMP_TO_EDGE,[gn]:e.MIRRORED_REPEAT},le={[gr]:e.NEAREST,[L]:e.NEAREST_MIPMAP_NEAREST,[tn]:e.NEAREST_MIPMAP_LINEAR,[dr]:e.LINEAR,[it]:e.LINEAR_MIPMAP_NEAREST,[T]:e.LINEAR_MIPMAP_LINEAR},ue={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function N(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&ln(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ce[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ce[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ce[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,le[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,le[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ue[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function fe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,A),O(n));let i=n.source,a=m.get(i);a===void 0&&(a={},m.set(i,a));let o=ae(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ne(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function P(e,t,n){return Math.floor(Math.floor(e/n)/t)}function F(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=P(n.start,r.width,4),c=P(t.start,r.width,4);n.start<=i+1&&a===c&&P(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function pe(t,s,c){let l=e.TEXTURE_2D;(s.isDataArrayTexture||s.isCompressedArrayTexture)&&(l=e.TEXTURE_2D_ARRAY),s.isData3DTexture&&(l=e.TEXTURE_3D);let u=fe(t,s),d=s.source;n.bindTexture(l,t.__webglTexture,e.TEXTURE0+c);let p=r.get(d);if(d.version!==p.__version||u===!0){if(n.activeTexture(e.TEXTURE0+c),!(typeof ImageBitmap<`u`&&s.image instanceof ImageBitmap)){let t=nn.getPrimaries(nn.workingColorSpace),r=s.colorSpace===``?null:nn.getPrimaries(s.colorSpace),i=s.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment);let t=y(s.image,!1,i.maxTextureSize);t=at(s,t);let r=o.convert(s.format,s.colorSpace),m=o.convert(s.type),h=w(s.internalFormat,r,m,s.normalized,s.colorSpace,s.isVideoTexture);N(l,s);let g,_=s.mipmaps,v=s.isVideoTexture!==!0,x=p.__version===void 0||u===!0,C=d.dataReady,T=D(s,t);if(s.isDepthTexture)h=E(s.format===de,s.type),x&&(v?n.texStorage2D(e.TEXTURE_2D,1,h,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,h,t.width,t.height,0,r,m,null));else if(s.isDataTexture){if(_.length>0){v&&x&&n.texStorage2D(e.TEXTURE_2D,T,h,_[0].width,_[0].height);for(let t=0,i=_.length;t<i;t++)g=_[t],v?C&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,r,m,g.data);s.generateMipmaps=!1}else v?(x&&n.texStorage2D(e.TEXTURE_2D,T,h,t.width,t.height),C&&F(s,t,r,m)):n.texImage2D(e.TEXTURE_2D,0,h,t.width,t.height,0,r,m,t.data)}else if(s.isCompressedTexture){if(s.isCompressedArrayTexture){v&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,T,h,_[0].width,_[0].height,t.depth);for(let i=0,o=_.length;i<o;i++)if(g=_[i],s.format!==1023){if(r!==null){if(v){if(C){if(s.layerUpdates.size>0){let t=a(g.width,g.height,s.format,s.type);for(let a of s.layerUpdates){let o=g.data.subarray(a*t/g.data.BYTES_PER_ELEMENT,(a+1)*t/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,g.width,g.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,g.width,g.height,t.depth,r,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,h,g.width,g.height,t.depth,0,g.data,0,0)}else ln(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?C&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,g.width,g.height,t.depth,r,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,h,g.width,g.height,t.depth,0,r,m,g.data);s.layerUpdates.size>0&&s.clearLayerUpdates()}else{v&&x&&n.texStorage2D(e.TEXTURE_2D,T,h,_[0].width,_[0].height);for(let t=0,i=_.length;t<i;t++)g=_[t],s.format===1023?v?C&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,r,m,g.data):r===null?ln(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?C&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(s.isDataArrayTexture){if(v){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,T,h,t.width,t.height,t.depth),C){if(s.layerUpdates.size>0){let i=a(t.width,t.height,s.format,s.type);for(let a of s.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,m,o)}s.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,m,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,t.width,t.height,t.depth,0,r,m,t.data)}else if(s.isData3DTexture)v?(x&&n.texStorage3D(e.TEXTURE_3D,T,h,t.width,t.height,t.depth),C&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,m,t.data)):n.texImage3D(e.TEXTURE_3D,0,h,t.width,t.height,t.depth,0,r,m,t.data);else if(s.isFramebufferTexture){if(x){if(v)n.texStorage2D(e.TEXTURE_2D,T,h,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<T;t++)n.texImage2D(e.TEXTURE_2D,t,h,i,a,0,r,m,null),i>>=1,a>>=1}}}else if(s.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),f.add(s),n.onpaint=e=>{let t=e.changedElements;for(let e of f)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&x){let t=ct(_[0]);n.texStorage2D(e.TEXTURE_2D,T,h,t.width,t.height)}for(let t=0,i=_.length;t<i;t++)g=_[t],v?C&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,m,g):n.texImage2D(e.TEXTURE_2D,t,h,r,m,g);s.generateMipmaps=!1}else if(v){if(x){let r=ct(t);n.texStorage2D(e.TEXTURE_2D,T,h,r.width,r.height)}C&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,m,t)}else n.texImage2D(e.TEXTURE_2D,0,h,r,m,t);b(s)&&s.mipmapsAutoUpdate===!0&&S(l),p.__version=d.version,s.onUpdate&&s.onUpdate(s)}t.__version=s.version}function me(t,a,s){if(a.image.length!==6)return;let c=fe(t,a),l=a.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=nn.getPrimaries(nn.workingColorSpace),r=a.colorSpace===``?null:nn.getPrimaries(a.colorSpace),d=a.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,a.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,a.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,a.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=a.isCompressedTexture||a.image[0].isCompressedTexture,p=a.image[0]&&a.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=y(a.image[e],!0,i.maxCubemapSize):m[e]=p?a.image[e].image:a.image[e],m[e]=at(a,m[e]);let h=m[0],g=o.convert(a.format,a.colorSpace),_=o.convert(a.type),v=w(a.internalFormat,g,_,a.normalized,a.colorSpace),x=a.isVideoTexture!==!0,C=u.__version===void 0||c===!0,T=l.dataReady,O=D(a,h),k;if(N(e.TEXTURE_CUBE_MAP,a),a.isDepthTexture){if(v=E(a.format===de,a.type),C){if(x)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){x&&C&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,v,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];a.format===1023?x?T&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?ln(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):x?T&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(k=a.mipmaps,x&&C){k.length>0&&O++;let t=ct(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){x?T&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;x?T&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{x?T&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];x?T&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}b(a)&&a.mipmapsAutoUpdate===!0&&S(e.TEXTURE_CUBE_MAP),u.__version=l.version,a.onUpdate&&a.onUpdate(a)}t.__version=a.version}function he(t,i,a,s,l,u){let d=o.convert(a.format,a.colorSpace),f=o.convert(a.type),p=w(a.internalFormat,d,f,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),rt(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,l,h.__webglTexture,0,nt(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function I(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=E(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;rt(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,nt(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,nt(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],s=o.convert(a.format,a.colorSpace),l=o.convert(a.type),u=w(a.internalFormat,s,l,a.normalized,a.colorSpace);rt(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,nt(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,nt(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ge(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?se(i.depthTexture,0):oe(i.depthTexture,0);let u=s.__webglTexture,d=nt(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)rt(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)rt(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function _e(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ge(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ge(i.__webglFramebuffer[0],t,0):ge(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),I(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),I(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let tt=[];function nt(e){return Math.min(i.maxSamples,e.samples)}function rt(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function at(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(nn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&ln(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ot(`WebGLTextures: Unsupported texture color space:`,n)),t}function ct(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=function(){let e=ie;return e>=i.maxTextures&&ln(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ie+=1,e},this.resetTextureUnits=function(){ie=0},this.getTextureUnits=function(){return ie},this.setTextureUnits=function(e){ie=e},this.setTexture2D=oe,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=se,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&he(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&_e(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),c=r.get(i);t.addEventListener(`dispose`,j),O(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,s.memory.textures++),u){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),s.memory.textures++)}if(t.samples>0&&rt(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=o.convert(r.format,r.colorSpace),s=o.convert(r.type),c=w(r.internalFormat,i,s,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=nt(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),I(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),N(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)he(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else he(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);b(i)?S(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,o=l.length;i<o;i++){let o=l[i],s=r.get(o),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,s.__webglTexture),N(c,o),he(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,c,0),b(o)&&S(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),N(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)he(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else he(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);b(i)?S(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&_e(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(b(a)&&a.mipmapsAutoUpdate===!0){let t=C(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),S(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(rt(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),l===!0&&(tt.length=0,tt.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&tt.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,tt))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&l){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=he,this.useMultisampledRTT=rt,this.dispose=function(){for(let e of h){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?te(t):ee(t))}h.clear(),f.clear()}}function hm(e,t){return{convert:function(n,r=``){let i,a=nn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var gm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_m=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,eh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ne(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ci({vertexShader:gm,fragmentShader:_m,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pr(new ni(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},th=class extends h{constructor(e,t){super();let n=this,r=null,a=1,o=null,s=`local-floor`,c=1,l=null,u=null,d=null,m=null,h=null,g=null,_=typeof XRWebGLBinding<`u`,v=new eh,y={},b=t.getContextAttributes(),C=null,w=null,T=[],E=[],O=new x,k=null,A=null,j=new on;j.viewport=new ge;let ee=new on;ee.viewport=new ge;let te=[j,ee],M=new i,re=null,ae=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=T[e];return t===void 0&&(t=new ur,T[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=T[e];return t===void 0&&(t=new ur,T[e]=t),t.getGripSpace()},this.getHand=function(e){let t=T[e];return t===void 0&&(t=new ur,T[e]=t),t.getHandSpace()};function oe(e){let t=E.indexOf(e.inputSource);if(t===-1)return;let n=T[t];n!==void 0&&(n.update(e.inputSource,e.frame,l||o),n.dispatchEvent({type:e.type,data:e.inputSource}))}function se(){r.removeEventListener(`select`,oe),r.removeEventListener(`selectstart`,oe),r.removeEventListener(`selectend`,oe),r.removeEventListener(`squeeze`,oe),r.removeEventListener(`squeezestart`,oe),r.removeEventListener(`squeezeend`,oe),r.removeEventListener(`end`,se),r.removeEventListener(`inputsourceschange`,ce);for(let e=0;e<T.length;e++){let t=E[e];t!==null&&(E[e]=null,T[e].disconnect(t))}re=null,ae=null,v.reset();for(let e in y)delete y[e];if(e.setRenderTarget(C),h=null,m=null,d=null,r=null,w=null,F.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){a=e,n.isPresenting===!0&&ln(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&ln(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(e){l=e},this.getBaseLayer=function(){return m===null?h:m},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(i){if((r=i)!==null){if(C=e.getRenderTarget(),r.addEventListener(`select`,oe),r.addEventListener(`selectstart`,oe),r.addEventListener(`selectend`,oe),r.addEventListener(`squeeze`,oe),r.addEventListener(`squeezestart`,oe),r.addEventListener(`squeezeend`,oe),r.addEventListener(`end`,se),r.addEventListener(`inputsourceschange`,ce),b.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),_&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,i=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?de:si,i=b.stencil?S:le);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:a};d=this.getBinding(),m=d.createProjectionLayer(s),r.updateRenderState({layers:[m]}),e.setPixelRatio(1),e.setSize(m.textureWidth,m.textureHeight,!1),w=new D(m.textureWidth,m.textureHeight,{format:p,type:ie,depthTexture:new f(m.textureWidth,m.textureHeight,i,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:a};h=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),w=new D(h.framebufferWidth,h.framebufferHeight,{format:p,type:ie,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await r.requestReferenceSpace(s),F.setContext(r),F.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function ce(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=E.indexOf(n);r>=0&&(E[r]=null,T[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=E.indexOf(n);if(r===-1){for(let e=0;e<T.length;e++)if(e>=E.length){E.push(n),r=e;break}else if(E[e]===null){E[e]=n,r=e;break}if(r===-1)break}let i=T[r];i&&i.connect(n)}}function N(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;v.texture!==null&&(v.depthNear>0&&(t=v.depthNear),v.depthFar>0&&(n=v.depthFar)),M.near=ee.near=j.near=t,M.far=ee.far=j.far=n,(re!==M.near||ae!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),re=M.near,ae=M.far),M.layers.mask=e.layers.mask|6,j.layers.mask=M.layers.mask&-5,ee.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;N(M,i);for(let e=0;e<a.length;e++)N(a[e],i);M.projectionMatrix.copy(j.projectionMatrix),M.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),fe(e,M,i)};function fe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ue*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(m!==null||h!==null)return c},this.setFoveation=function(e){c=e,m!==null&&(m.fixedFoveation=e),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=e)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)},this.getCameraTexture=function(e){return y[e]};let P=null,F=new oo;F.setAnimationLoop(function(t,i){if(u=i.getViewerPose(l||o),g=i,u!==null){let t=u.views;h!==null&&(e.setRenderTargetFramebuffer(w,h.framebuffer),e.setRenderTarget(w));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(h!==null)a=h.getViewport(r);else{let t=d.getViewSubImage(m,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(w,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(w))}let o=te[n];o===void 0&&(o=new on,o.layers.enable(n),o.viewport=new ge,te[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&_){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&v.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&_){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=y[n];e||(e=new ne,y[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<T.length;e++){let t=E[e],n=T[e];t!==null&&n!==void 0&&n.update(t,i,l||o)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),g=null}),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},nh=new ir,rh=new H;rh.set(-1,0,0,0,1,0,0,0,1);function ih(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(nh.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(rh),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,rn(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ah(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?ln(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):ln(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var oh=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),sh=null;function ch(){return sh===null&&(sh=new li(oh,16,16,un,k),sh.name=`DFG_LUT`,sh.minFilter=dr,sh.magFilter=dr,sh.wrapS=er,sh.wrapT=er,sh.generateMipmaps=!1,sh.needsUpdate=!0),sh}var lh=class{constructor(e={}){let{canvas:t=rt(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=ie}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);m=n.getContextAttributes().alpha}else m=a;let h=p,g=new Set([M,pt,en]),_=new Set([ie,le,he,S,ui,l]),v=new Uint32Array(4),y=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[]},C=null,w=null,E=[],O=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let j=this,te=!1,ne=null,re=null,oe=null,se=null;this._outputColorSpace=sn;let ce=0,ue=0,N=null,de=-1,fe=null,P=new ge,pe=new ge,me=null,I=new ei(0),_e=0,et=t.width,tt=t.height,nt=1,it=null,at=null,st=new ge(0,0,et,tt),ct=new ge(0,0,et,tt),lt=!1,ut=new ee,dt=new ae,ft=!1,mt=!1,ht=new ir,gt=new F,_t=new ge,tn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},rn=!1;function an(){return N===null?nt:1}let L=n;function on(e,n){return t.getContext(e,n)}let R,cn,z,un,B,V,dn,fn,pn,mn,hn,gn,_n,er,tr,nr,rr,ar,or,sr,cr,lr,ur;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,mr,!1),t.addEventListener(`webglcontextrestored`,H,!1),t.addEventListener(`webglcontextcreationerror`,gr,!1),L===null){let t=`webgl2`;if((L=on(t,e))===null)throw on(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}dr()}catch(e){throw t.removeEventListener(`webglcontextlost`,mr,!1),t.removeEventListener(`webglcontextrestored`,H,!1),t.removeEventListener(`webglcontextcreationerror`,gr,!1),ot(`WebGLRenderer: `+e.message),e}function dr(){R=new ec(L),R.init(),cr=new hm(L,R),cn=new go(L,R,e,cr),z=new pm(L,R),cn.reversedDepthBuffer&&f&&z.buffers.depth.setReversed(!0),re=L.createFramebuffer(),oe=L.createFramebuffer(),se=L.createFramebuffer(),un=new rc(L),B=new dp,V=new mm(L,R,z,B,cn,cr,un),dn=new _s(j),fn=new so(L),lr=new mo(L,fn),pn=new tc(L,fn,un,lr),mn=new ac(L,pn,fn,lr,un),ar=new ic(L,cn,V),tr=new _o(B),hn=new up(j,dn,R,cn,lr,tr),gn=new ih(j,B),_n=new hp,er=new im(R),rr=new po(j,dn,z,mn,m,s),nr=new fm(j,mn,cn),ur=new ah(L,un,cn,z),or=new ho(L,R,un),sr=new nc(L,R,un),un.programs=hn.programs,j.capabilities=cn,j.extensions=R,j.properties=B,j.renderLists=_n,j.shadowMap=nr,j.state=z,j.info=un}h!==1009&&(A=new sc(h,t.width,t.height,o,r,i));let pr=new th(j,L);this.xr=pr,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=R.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=R.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return nt},this.setPixelRatio=function(e){e!==void 0&&(nt=e,this.setSize(et,tt,!1))},this.getSize=function(e){return e.set(et,tt)},this.setSize=function(e,n,r=!0){pr.isPresenting?ln(`WebGLRenderer: Can't change size while VR device is presenting.`):(et=e,tt=n,t.width=Math.floor(e*nt),t.height=Math.floor(n*nt),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(et*nt,tt*nt).floor()},this.setDrawingBufferSize=function(e,n,r){et=e,tt=n,nt=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(h===1009)ot(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){ln(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}A.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(P)},this.getViewport=function(e){return e.copy(st)},this.setViewport=function(e,t,n,r){e.isVector4?st.set(e.x,e.y,e.z,e.w):st.set(e,t,n,r),z.viewport(P.copy(st).multiplyScalar(an()).round())},this.getScissor=function(e){return e.copy(ct)},this.setScissor=function(e,t,n,r){e.isVector4?ct.set(e.x,e.y,e.z,e.w):ct.set(e,t,n,r),z.scissor(pe.copy(ct).multiplyScalar(an()).round())},this.getScissorTest=function(){return lt},this.setScissorTest=function(e){z.setScissorTest(lt=e)},this.setOpaqueSort=function(e){it=e},this.setTransparentSort=function(e){at=e},this.getClearColor=function(e){return e.copy(rr.getClearColor())},this.setClearColor=function(){rr.setClearColor(...arguments)},this.getClearAlpha=function(){return rr.getClearAlpha()},this.setClearAlpha=function(){rr.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=g.has(t)}if(e){let e=N.texture.type,t=_.has(e),n=rr.getClearColor(),r=rr.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferuiv(L.COLOR,0,v)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,L.clearBufferiv(L.COLOR,0,y))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ne=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,mr,!1),t.removeEventListener(`webglcontextrestored`,H,!1),t.removeEventListener(`webglcontextcreationerror`,gr,!1),rr.dispose(),_n.dispose(),er.dispose(),V.dispose(),B.dispose(),dn.dispose(),mn.dispose(),pn.dispose(),lr.dispose(),ur.dispose(),hn.dispose(),pr.dispose(),pr.removeEventListener(`sessionstart`,ri),pr.removeEventListener(`sessionend`,ii),ai.stop()};function mr(e){e.preventDefault(),hr(`WebGLRenderer: Context Lost.`),te=!0}function H(){hr(`WebGLRenderer: Context Restored.`),te=!1;let e=un.autoReset,t=nr.enabled,n=nr.autoUpdate,r=nr.needsUpdate,i=nr.type;dr(),un.autoReset=e,nr.enabled=t,nr.autoUpdate=n,nr.needsUpdate=r,nr.type=i}function gr(e){ot(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function _r(e){let t=e.target;t.removeEventListener(`dispose`,_r),function(e){(function(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){hn.releaseProgram(e)}),e.isShaderMaterial&&hn.releaseShaderCache(e))})(e),B.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=tn);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=_i(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=pn.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;lr.setup(i,r,s,n,c);let h,g=or;if(c!==null&&(h=fn.get(c),(g=sr).setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*an()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*an()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(R.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?fn.get(c).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ti(e,t,n,r){ne!==null&&e.isNodeMaterial&&ne.setObject(r,e),ft===!0&&tr.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,pi(e,t,r),e.side=0,e.needsUpdate=!0,pi(e,t,r),e.side=2):pi(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ne!==null&&ne.renderStart(e,t,n),w=er.get(n),w.init(t),O.push(w),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),w.setupLights(),ne!==null&&ne.updateLights(w.state.lightsArray),mt=this.localClippingEnabled,(ft=tr.init(this.clippingPlanes,mt))===!0&&tr.setGlobalState(this.clippingPlanes,t),ne!==null&&nr.render(w.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ti(o,n,t,e),r.add(o)}else ti(i,n,t,e),r.add(i)}}),w=O.pop(),ne!==null&&ne.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=B.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}R.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ni=null;function ri(){ai.stop()}function ii(){ai.start()}let ai=new oo;ai.setAnimationLoop(function(e){ni&&ni(e)}),typeof self<`u`&&ai.setContext(self),this.setAnimationLoop=function(e){ni=e,pr.setAnimationLoop(e),e===null?ai.stop():ai.start()},pr.addEventListener(`sessionstart`,ri),pr.addEventListener(`sessionend`,ii),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ot(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(te===!0)return;ne!==null&&ne.renderStart(e,t);let n=pr.enabled===!0&&pr.isPresenting===!0,r=A!==null&&(N===null||n)&&A.begin(j,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),pr.enabled===!0&&pr.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(pr.cameraAutoUpdate===!0&&pr.updateCamera(t),t=pr.getCamera()),e.isScene===!0&&e.onBeforeRender(j,e,t,N),w=er.get(e,O.length),w.init(t),w.state.textureUnits=V.getTextureUnits(),O.push(w),ht.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?dt.setFromArrayCamera(t):ut.setFromProjectionMatrix(ht,b,t.reversedDepth),mt=this.localClippingEnabled,ft=tr.init(this.clippingPlanes,mt),C=_n.get(e,E.length),C.init(),E.push(C),this.info.render.frame++,pr.enabled===!0&&pr.isPresenting===!0){let e=j.xr.getDepthSensingMesh();e!==null&&oi(e,t,-1/0,j.sortObjects)}oi(e,t,0,j.sortObjects),C.finish(),ne!==null&&ne.updateLights(w.state.lightsArray),j.sortObjects===!0&&C.sort(it,at),(rn=pr.enabled===!1||pr.isPresenting===!1||pr.hasDepthSensing()===!1)&&rr.addToRenderList(C,e),this.info.autoReset===!0&&this.info.reset(),ft===!0&&tr.beginShadows();let i=w.state.shadowsArray;if(nr.render(i,e,t),ft===!0&&tr.endShadows(),(r&&A.hasRenderPass())===!1){let n=C.opaque,r=C.transmissive;if(w.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)ci(n,r,e,i[t]);rn&&rr.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];si(C,e,n,n.viewport)}}else r.length>0&&ci(n,r,e,t),rn&&rr.render(e),si(C,e,t)}N!==null&&ue===0&&(V.updateMultisampleRenderTarget(N),V.updateRenderTargetMipmap(N)),r&&A.end(j),e.isScene===!0&&e.onAfterRender(j,e,t),lr.resetDefaultState(),de=-1,fe=null,O.pop(),O.length>0?(w=O[O.length-1],V.setTextureUnits(w.state.textureUnits),ft===!0&&tr.setGlobalState(j.clippingPlanes,w.state.camera)):w=null,E.pop(),C=E.length>0?E[E.length-1]:null,ne!==null&&ne.renderEnd()};function oi(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)w.pushLight(e),e.castShadow&&w.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?dt:ut;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&_t.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ht);let i=mn.update(e),a=e.material;a.visible&&C.push(e,i,a,n,_t.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?dt:ut;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=mn.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),_t.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),_t.copy(e.boundingSphere.center)),_t.applyMatrix4(e.matrixWorld).applyMatrix4(ht)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&C.push(e,i,c,n,_t.z,s,t)}}else a.visible&&C.push(e,i,a,n,_t.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)oi(i[e],t,n,r)}function si(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;w.setupLightsView(n),ft===!0&&tr.setGlobalState(j.clippingPlanes,n),r&&z.viewport(P.copy(r)),i.length>0&&li(i,t,n),a.length>0&&li(a,t,n),o.length>0&&li(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function ci(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[r.id]===void 0){let e=R.has(`EXT_color_buffer_half_float`)||R.has(`EXT_color_buffer_float`);w.state.transmissionRenderTarget[r.id]=new D(1,1,{generateMipmaps:!0,type:e?k:ie,minFilter:T,samples:Math.max(4,cn.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nn.workingColorSpace})}let a=w.state.transmissionRenderTarget[r.id],o=r.viewport||P;a.setSize(o.z*j.transmissionResolutionScale,o.w*j.transmissionResolutionScale);let s=j.getRenderTarget(),c=j.getActiveCubeFace(),l=j.getActiveMipmapLevel();j.setRenderTarget(a),j.getClearColor(I),(_e=j.getClearAlpha())<1&&j.setClearColor(0xffffff,.5),j.clear(),rn&&rr.render(n);let u=j.toneMapping;j.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),w.setupLightsView(r),ft===!0&&tr.setGlobalState(j.clippingPlanes,r),li(e,n,r),V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a),R.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,di(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a))}j.setRenderTarget(s,c,l),j.setClearColor(I,_e),d!==void 0&&(r.viewport=d),j.toneMapping=u}function li(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&di(o,t,n,s,l,c)}}function di(e,t,n,r,i,a){ne!==null&&i.isNodeMaterial&&ne.setObject(e,i),e.onBeforeRender(j,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(j,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=2):j.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(j,t,n,r,i,a)}function fi(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function pi(e,t,n){t.isScene!==!0&&(t=tn);let r=B.get(e),i=w.state.lights,a=w.state.shadowsArray,o=i.state.version,s=hn.getParameters(e,i.state,a,t,n,w.state.lightProbeGridArray),c=hn.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=dn.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,_r),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return gi(e,s),d}else s.uniforms=hn.getUniforms(e),ne!==null&&e.isNodeMaterial&&ne.build(e,n,s),e.onBeforeCompile(s,j),d=hn.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=tr.uniform),gi(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=fi(w.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function mi(e,t,n,r,i){let a=B.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=pi(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function hi(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=gd.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function gi(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function _i(e,t,n,r,i){t.isScene!==!0&&(t=tn),V.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?j.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:nn.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=dn.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=j.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=B.get(r),y=w.state.lights;if(ft===!0&&(mt===!0||e!==fe)){let t=e===fe&&r.id===de;tr.setState(r,e,t)}let b=!1,S=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==tr.numPlanes||v.numIntersection!==tr.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===fi(w.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(S=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let C=v.currentProgram;(b===!0||S===!0)&&(C=S===!0?mi(r,t,i,s,h):pi(r,t,i),ne&&r.isNodeMaterial&&ne.onUpdateProgram(r,C,v));let T=!1,E=!1,D=!1,O=C.getUniforms(),k=v.uniforms;if(z.useProgram(C.program)&&(D=E=T=!0),r.id!==de&&(de=r.id,E=!0),T||fe!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(L,`projectionMatrix`,e.projectionMatrix),O.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(L,gt.setFromMatrixPosition(e.matrixWorld)),cn.logarithmicDepthBuffer&&O.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,D=E=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&O.setValue(L,`sunShadowMap`,y.state.sunShadowMap,V),y.state.directionalShadowMap.length>0&&O.setValue(L,`directionalShadowMap`,y.state.directionalShadowMap,V),y.state.spotShadowMap.length>0&&O.setValue(L,`spotShadowMap`,y.state.spotShadowMap,V),y.state.pointShadowMap.length>0&&O.setValue(L,`pointShadowMap`,y.state.pointShadowMap,V)),i.isSkinnedMesh){O.setOptional(L,i,`bindMatrix`),O.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(L,`boneTexture`,e.boneTexture,V))}i.isBatchedMesh&&(O.setOptional(L,i,`batchingTexture`),O.setValue(L,`batchingTexture`,i._matricesTexture,V),O.setOptional(L,i,`batchingIdTexture`),O.setValue(L,`batchingIdTexture`,i._indirectTexture,V),O.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(L,`batchingColorTexture`,i._colorsTexture,V));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&ar.update(i,n,C),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,O.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(k.envMapIntensity.value=t.environmentIntensity),k.dfgLUT!==void 0&&(k.dfgLUT.value=ch()),E){if(O.setValue(L,`toneMappingExposure`,j.toneMappingExposure),v.needsLights&&ea(k,D),a&&r.fog===!0&&gn.refreshFogUniforms(k,a),gn.refreshMaterialUniforms(k,r,nt,tt,w.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=x,t=0;for(let n of w.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;k.probesSH.value=e.textures,k.probesMin.value=e.min,k.probesMax.value=e.max,k.probesResolution.value=e.resolution}gd.upload(L,hi(v),k,V)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(gd.upload(L,hi(v),k,V),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(L,`center`,i.center),O.setValue(L,`modelViewMatrix`,i.modelViewMatrix),O.setValue(L,`normalMatrix`,i.normalMatrix),O.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ur.update(n,C),ur.bind(n,C)}}return C}function ea(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=B.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,ce=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=B.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),P.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,z.viewport(P),z.scissor(pe),z.setScissorTest(me),de=-1;return}if(o.__webglFramebuffer===void 0)V.setupRenderTarget(e);else if(o.__hasExternalTextures)V.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);V.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&V.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,P.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else P.copy(st).multiplyScalar(nt).floor(),pe.copy(ct).multiplyScalar(nt).floor(),me=lt;if(n!==0&&(r=re),z.bindFramebuffer(L.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(P),z.scissor(pe),z.setScissorTest(me),i){let r=B.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=B.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=B.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}de=-1};function ta(e){let t=B.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=cn.textureFormatReadable(e.format),t.__typeReadable=cn.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ot(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){z.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=ta(o);if(u.__formatReadable===!1){ot(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ot(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,cr.convert(c),cr.convert(l),a)}finally{let e=N===null?null:B.get(N).__webglFramebuffer;z.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=ta(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,cr.convert(l),cr.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=N===null?null:B.get(N).__webglFramebuffer;z.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await fr(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;V.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=cr.convert(t.format),_=cr.convert(t.type),v;t.isData3DTexture?(V.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(V.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(V.setTexture2D(t,0),v=L.TEXTURE_2D),z.activeTexture(L.TEXTURE0),z.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(L.UNPACK_ROW_LENGTH),b=z.getParameter(L.UNPACK_IMAGE_HEIGHT),x=z.getParameter(L.UNPACK_SKIP_PIXELS),S=z.getParameter(L.UNPACK_SKIP_ROWS),C=z.getParameter(L.UNPACK_SKIP_IMAGES);z.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(L.UNPACK_SKIP_PIXELS,l),z.pixelStorei(L.UNPACK_SKIP_ROWS,u),z.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);z.bindFramebuffer(L.READ_FRAMEBUFFER,null),z.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(L.READ_FRAMEBUFFER,oe),z.bindFramebuffer(L.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);z.bindFramebuffer(L.READ_FRAMEBUFFER,null),z.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(L.UNPACK_ROW_LENGTH,y),z.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(L.UNPACK_SKIP_PIXELS,x),z.pixelStorei(L.UNPACK_SKIP_ROWS,S),z.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&V.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?V.setTextureCube(e,0):e.isData3DTexture?V.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?V.setTexture2DArray(e,0):V.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){ce=0,ue=0,N=null,z.reset(),lr.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return b}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=nn._getDrawingBufferColorSpace(e),t.unpackColorSpace=nn._getUnpackColorSpace()}},uh=`
uniform highp sampler2D uHeight;
float brHeight(vec2 xz){
  vec2 g = clamp((xz + 1024.0) * 0.5, vec2(0.0), vec2(1023.999));
  ivec2 i = ivec2(g); vec2 f = g - vec2(i);
  float a = texelFetch(uHeight, i, 0).r, b = texelFetch(uHeight, i + ivec2(1,0), 0).r;
  float c = texelFetch(uHeight, i + ivec2(0,1), 0).r, d = texelFetch(uHeight, i + ivec2(1,1), 0).r;
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}`,dh=`
uniform sampler2D uSky; uniform vec3 uSunDir; uniform float uSkyYaw; uniform vec3 uSkyTint; uniform float uOver; uniform float uDim;
const float SUN_TEX_EL = 0.1273;
vec3 brSky(vec3 d){
  float el = asin(clamp(d.y, -1.0, 1.0));
  const float sunEl = 0.225; // where the sun glow is displayed
  float e = max(el, 0.002);
  e = e < sunEl ? e * (SUN_TEX_EL / sunEl) : SUN_TEX_EL + (e - sunEl) * ((1.5708 - SUN_TEX_EL) / (1.5708 - sunEl));
  float az = atan(d.x, -d.z);
  vec2 uv = vec2(fract((az + uSkyYaw) / 6.2831853), clamp(e / 1.5708, 0.002, 0.998));
  vec3 c = textureLod(uSky, uv, 0.0).rgb; c *= c; c = c / max(vec3(1.0) - c, 0.03); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, 1.28), 0.0) * 0.52 * uSkyTint;
  if (uOver > 0.0) { vec3 deck = mix(vec3(0.37, 0.41, 0.455), vec3(0.23, 0.265, 0.31), smoothstep(0.0, 0.8, max(d.y, 0.0))) * (0.72 + 0.5 * min(l, 1.0)); c = mix(c, deck, uOver); }
  if (uDim < 0.5) { l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l) * vec3(0.80, 0.93, 1.16), c, 0.30) / (1.0 + 0.62 * l); } // lit by the moon: pale, never glaring
  return c * uDim;
}`,fh=`
float brHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 brHash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
`,ph=[.87,.49],mh=`
float gustAt(vec2 p, float t){
  float a = dot(p, vec2(${ph[0]}, ${ph[1]}));
  float c = dot(p, vec2(-${ph[1]}, ${ph[0]}));
  float f = 0.5 + 0.5 * sin(a * 0.052 - t * 0.62 + sin(c * 0.031 + t * 0.11) * 1.9);
  float s = 0.5 + 0.5 * sin(a * 0.017 - t * 0.17 + c * 0.009);
  float r = 0.5 + 0.5 * sin(a * 0.21 - t * 1.9 + sin(c * 0.13) * 1.3);
  return f * f * (0.35 + 0.65 * s) * 0.82 + r * 0.18 * (0.3 + 0.7 * s);
}
`;function hh(e,t,n){let r=e*ph[0]+t*ph[1],i=-e*ph[1]+t*ph[0],a=.5+.5*Math.sin(r*.052-n*.62+Math.sin(i*.031+n*.11)*1.9),o=.5+.5*Math.sin(r*.017-n*.17+i*.009),s=.5+.5*Math.sin(r*.21-n*1.9+Math.sin(i*.13)*1.3);return a*a*(.35+.65*o)*.82+s*.18*(.3+.7*o)}function gh(e,t,n,r){t&&t.setupMaterial(e);let i=e.onBeforeCompile;e.onBeforeCompile=(n,a)=>{t&&i.call(e,n,a),r(n)},e.customProgramCacheKey=()=>n+(t?t.cascades:0)}var K=(e,t,n)=>{if(!e.includes(t))throw Error(`shader chunk missing: `+t);return e.replace(t,n)},_h=`
vec3 brPerturb(vec3 N, vec3 P, vec2 uv, vec2 nxy, float s){
  vec3 q0 = dFdx(P), q1 = dFdy(P); vec2 st0 = dFdx(uv), st1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
  float det = max(dot(T,T), dot(B,B)); float k = det == 0.0 ? 0.0 : inversesqrt(det);
  return normalize(T * (nxy.x * k * s) + B * (nxy.y * k * s) + N * sqrt(max(0.05, 1.0 - dot(nxy,nxy) * s * s)));
}`;function eg(){let e=new Uint8Array(262144),t=(e,t)=>{let n=new Float32Array(t*t),r=e;for(let e=0;e<n.length;e++)r=r*1664525+0x3c6ef35f>>>0,n[e]=r/4294967296;return n};for(let n=0;n<4;n++){let r=new Float32Array(65536),i=1,a=0;for(let e=0;e<5;e++){let o=4<<e,s=t(91+n*77+e*13,o);for(let e=0;e<256;e++)for(let t=0;t<256;t++){let n=t/256*o,a=e/256*o,c=Math.floor(n),l=Math.floor(a),u=n-c,d=a-l;u=u*u*(3-2*u),d=d*d*(3-2*d);let f=s[l%o*o+c%o],p=s[l%o*o+(c+1)%o],m=s[(l+1)%o*o+c%o],h=s[(l+1)%o*o+(c+1)%o];r[e*256+t]+=(f+(p-f)*u+(m-f)*d+(f-p-m+h)*u*d)*i}a+=i,i*=.55}for(let t=0;t<65536;t++)e[t*4+n]=Math.max(0,Math.min(255,((r[t]/a-.5)*1.9+.5)*255))}let n=new li(e,256,256,p);return n.wrapS=n.wrapT=_n,n.minFilter=T,n.magFilter=dr,n.generateMipmaps=!0,n.needsUpdate=!0,n}var tg=`
uniform sampler2D uNoise;
vec3 brMacro(vec2 xz){
  vec3 a = texture2D(uNoise, xz / 410.0).rgb; vec3 b = texture2D(uNoise, xz / 67.0 + 0.37).rgb;
  float v = a.r * 0.6 + b.g * 0.4; float dry = smoothstep(0.42, 0.78, a.b * 0.7 + b.r * 0.3);
  vec3 t = mix(vec3(0.74, 0.80, 0.58), vec3(1.14, 0.94, 0.62), dry);
  return t * (0.66 + 0.56 * v);
}`,ng=`
uniform vec3 uSunDir;
vec4 brStones(vec2 xz, float cell, float r0, float r1, float dens, float px, out float tone){
  vec2 q = xz / cell, id = floor(q), f = fract(q);
  vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453); tone = fract(h.x * 7.31 + h.z);
  if (h.z > dens) return vec4(0.0);
  float r = mix(r0, r1, h.x * h.x); vec2 c = (0.5 + (h.xy - 0.5) * (1.0 - 2.6 * r1 / cell)) * cell, p = f * cell - c;
  float a = h.y * 6.28; mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); vec2 e = R * p * vec2(1.0, 1.35); float ang = atan(e.y, e.x);
  float k = 1.0 + 0.16 * sin(ang * 3.0 + h.x * 9.0) + 0.08 * sin(ang * 7.0 + h.y * 20.0); float d = length(e) / (r * k);
  float fade = smoothstep(1.1, 0.35, px / r); float m = smoothstep(1.0 + px / r, 1.0 - px / r, d) * fade;
  vec2 sp = p + uSunDir.xz * r * 0.9; float sh = smoothstep(1.35, 0.6, length(R * sp * vec2(1.0, 1.35)) / r) * fade * (1.0 - m);
  return vec4(m, sh, normalize(p + 1e-5) * min(d, 1.0) * 0.85);
}`;function rg(e,t,n,r=!1){let i=new _t({roughness:1,metalness:0});return gh(i,n,r?`br-terrainC`:`br-terrain`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
${uh}
varying vec3 vWp;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`vec4 brW = modelMatrix * vec4(position, 1.0);
      vec3 transformed = position; transformed.y = max(abs(brW.x), abs(brW.z)) > 1023.0 ? -90.0 : brHeight(brW.xz); vWp = vec3(brW.x, transformed.y, brW.z);`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray;
      uniform sampler2DArray uTC; uniform sampler2DArray uTN; uniform sampler2D uNrm; uniform sampler2D uMask; uniform float uZoneDummy; uniform float uWet;
      varying vec3 vWp; ${tg}
${r?``:ng}
      vec3 brN; float brR; float brA;
      vec4 brNoiseL(vec2 u, float p){ return textureLod(uNoise, u, log2(max(p * 256.0, 1.0))); }
      struct Lay { vec3 c; vec3 n; };
      Lay brLayer(float l, vec2 xz, float sc, float far, vec2 dx, vec2 dy){
        Lay o; vec2 u = xz * sc; vec2 r = vec2(xz.y, -xz.x) * sc * 0.27 + 0.31;
        vec3 a = textureGrad(uTC, vec3(u, l), dx * sc, dy * sc).rgb;
${r?`o.c = a;`:`vec3 b = textureGrad(uTC, vec3(r, l), vec2(dx.y,-dx.x) * sc * 0.27, vec2(dy.y,-dy.x) * sc * 0.27).rgb; o.c = mix(a, b, 0.30 + 0.45 * far);`} o.n = textureGrad(uTN, vec3(u, l), dx * sc, dy * sc).rgb; return o; }`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      vec2 brUv = (vWp.xz + 1024.0) / 2048.0; vec2 brUt = (brUv * 1024.0 + 0.5) / 1025.0;
      vec2 nn = texture2D(uNrm, brUt).rg; vec3 gN = normalize(vec3(nn.x, sqrt(max(0.02, 1.0 - dot(nn, nn))), nn.y));
      vec4 mk = texture2D(uMask, brUt);
      vec4 ns = texture2D(uNoise, vWp.xz / 23.0); vec4 nl = texture2D(uNoise, vWp.xz / 190.0);
      float far = smoothstep(12.0, 140.0, length(vViewPosition));
      vec2 dx = dFdx(vWp.xz), dy = dFdy(vWp.xz); float px = (length(dx) + length(dy)) * 0.5;
      float nz = ns.r - 0.5;
      float wRock = smoothstep(0.80, 0.66, gN.y + nz * 0.16) + smoothstep(64.0, 92.0, vWp.y + nz * 40.0) * smoothstep(0.985, 0.90, gN.y + nz * 0.05);
      wRock = clamp(wRock, 0.0, 1.0);
      float wSand = 1.0 - smoothstep(1.7, 3.9, vWp.y + nz * 2.4);
      float wDirt = smoothstep(0.18, 0.62, mk.r + nz * 0.35);
      float town = mk.b; wDirt = max(wDirt, smoothstep(0.52, 0.98, town * 0.72 + (ns.g - 0.5) * 1.1 + (nl.r - 0.5) * 1.1) * 0.8);
      float wLeaf = smoothstep(0.38, 0.95, mk.g + (ns.b - 0.5) * 0.7) * 0.85;
      float field = smoothstep(0.35, 0.65, mk.a);
      float wEarth = clamp(smoothstep(0.52, 0.80, nl.g * 0.55 + ns.a * 0.45) * 0.9 + town * 0.45, 0.0, 1.0);
      float w[7];
      float rest = 1.0;
      w[4] = wRock; rest *= 1.0 - wRock; w[3] = wSand * rest; rest *= 1.0 - wSand;
      w[6] = wDirt * rest; rest *= 1.0 - wDirt; w[2] = wLeaf * rest; rest *= 1.0 - wLeaf;
      w[1] = wEarth * rest; w[0] = (1.0 - wEarth) * rest; w[5] = 0.0;
      vec3 col = vec3(0.0); vec3 nrmA = vec3(0.0); float tw = 0.0; float hTot = 0.0;
      vec3 macro = brMacro(vWp.xz);
      for (int i = 0; i < 7; i++) {
        if (w[i] < 0.02) continue;
        Lay L; float fl = float(i);
        if (i == 4) {
          vec3 an = abs(gN); an = pow(an, vec3(3.0)); an /= an.x + an.y + an.z;
          vec2 dyv = vec2(dFdx(vWp.y), dFdy(vWp.y));
          float sc = 0.16; L.c = vec3(0.0); L.n = vec3(0.0);
          if (an.x > 0.12) { Lay a = brLayer(4.0, vWp.zy, sc, far, vec2(dx.y, dyv.x), vec2(dy.y, dyv.y)); L.c += a.c * an.x; L.n += a.n * an.x; }
          if (an.z > 0.12) { Lay a = brLayer(4.0, vWp.xy, sc, far, vec2(dx.x, dyv.x), vec2(dy.x, dyv.y)); L.c += a.c * an.z; L.n += a.n * an.z; }
          if (an.y > 0.12) { Lay a = brLayer(4.0, vWp.xz, sc, far, dx, dy); L.c += a.c * an.y; L.n += a.n * an.y; }
          float k = step(0.12, an.x) * an.x + step(0.12, an.y) * an.y + step(0.12, an.z) * an.z; L.c /= k; L.n /= k;
          L.c *= 0.62 + 0.62 * nl.a; L.c = mix(L.c, L.c * vec3(0.72, 0.86, 0.52), smoothstep(0.6, 0.95, gN.y) * 0.65);
        } else {
          float sc = i == 3 ? 0.22 : i == 6 ? 0.30 : i == 2 ? 0.30 : 0.24;
          L = brLayer(fl, vWp.xz, sc, far, dx, dy);
          if (i == 0) L.c *= macro * 1.02; else if (i == 1) L.c *= mix(vec3(1.0), macro, 0.7); else if (i == 2) L.c *= 0.75 + 0.5 * nl.r;
          else if (i == 3) { float wet = 1.0 - smoothstep(0.15, 1.1, vWp.y + nz * 0.5); L.c *= mix(1.0, 0.45, wet); }
          else if (i == 6) { float gl6 = dot(L.c, vec3(0.33)); L.c = mix(vec3(gl6), L.c, 0.62) * (0.52 + 0.55 * ns.g) * mix(vec3(1.0), vec3(0.92, 0.97, 1.02), nl.b); }
          if (i < 2) { float rows = 0.5 + 0.5 * sin(vWp.x * 2.6 + sin(vWp.z * 0.05) * 2.0); L.c = mix(L.c, L.c * mix(vec3(1.42, 1.18, 0.62), vec3(0.95, 0.80, 0.50), rows * 0.6), field * 0.9); }
        }
        float h = w[i] * (0.25 + L.n.b); h *= h;
        col += L.c * h; nrmA += vec3(L.n.rg * 2.0 - 1.0, 0.0) * h * (i == 4 ? 1.5 : i == 6 ? 0.8 : 1.0); hTot += h;
      }
      col /= hTot; nrmA /= hTot;
      // the mangrove flats: grey-brown mud that never dries, laced with leaves and small channels
      float mud = (1.0 - smoothstep(0.86, 1.06, length((vWp.xz - vec2(735.0, 248.0)) / vec2(188.0, 172.0)) + (nl.r - 0.5) * 0.3 + nz * 0.06)) * (1.0 - smoothstep(1.7, 2.6, vWp.y)) * (1.0 - w[6]);
      if (mud > 0.01) { vec3 mc = mix(vec3(0.085, 0.068, 0.050), vec3(0.165, 0.135, 0.098), smoothstep(0.1, 1.2, vWp.y + nz * 0.8)) * (0.7 + 0.6 * ns.g); mc = mix(mc, vec3(0.12, 0.085, 0.035), smoothstep(0.55, 0.8, ns.b) * 0.5); col = mix(col, mc, mud); nrmA *= 1.0 - 0.45 * mud; }
      float dn = mix(1.0, 0.25, far);
      float vDist = length(vViewPosition), brTilt = 0.0;
${r?``:`      // rock: beds of different hardness lie on each other, joints cut through them, water leaves dark streaks
      if (wRock > 0.02) {
        float steep = smoothstep(0.93, 0.70, gN.y), px0 = max(length(dx), length(dy)) + abs(dFdx(vWp.y)) + abs(dFdy(vWp.y));
        float along = abs(gN.x) > abs(gN.z) ? vWp.z : vWp.x, bed = vWp.y + vWp.x * 0.13 - vWp.z * 0.08 + (nl.r - 0.5) * 9.0 + nz * 0.9;
        float b1 = brNoiseL(vec2(bed * 0.031, along * 0.0016), px0 * 0.031).r, b2 = brNoiseL(vec2(bed * 0.135, along * 0.0062), px0 * 0.135).g, b3 = brNoiseL(vec2((bed + 0.32) * 0.135, along * 0.0062), px0 * 0.135).g;
        float jn = abs(brNoiseL(vec2(along * 0.034, vWp.y * 0.0085), px0 * 0.034).b - 0.5), j2 = abs(brNoiseL(vec2(along * 0.012 + 0.4, bed * 0.055), px0 * 0.055).a - 0.5);
        float crack = max(smoothstep(0.045, 0.004, jn), smoothstep(0.030, 0.002, j2) * 0.8) * mix(0.35, 1.0, steep);
        float run = smoothstep(0.52, 0.80, brNoiseL(vec2(along * 0.11, vWp.y * 0.0065), px0 * 0.11).a) * steep;
        vec3 rk = mix(vec3(0.62, 0.56, 0.49), vec3(1.10, 1.04, 0.96), smoothstep(0.25, 0.75, b1)) * mix(0.74, 1.16, b2);
        rk *= 1.0 - 0.62 * crack; rk *= mix(vec3(1.0), vec3(0.50, 0.49, 0.47), run * 0.8);
        rk = mix(rk, rk * vec3(1.05, 1.12, 0.62), smoothstep(0.60, 0.78, brNoiseL(vWp.xz * 0.21, px0 * 0.21).b) * (1.0 - steep) * 0.6);
        col *= mix(vec3(1.0), rk, wRock); brTilt = ((b3 - b2) * 1.7 - crack * 0.25) * wRock * steep;
      }
      // seen from afar a meadow is not a carpet: tussocks and bare spots keep their grain
      float meadow = clamp(w[0] + w[1] * 0.75, 0.0, 1.0), gf = smoothstep(14.0, 60.0, vDist);
      if (meadow > 0.02) { vec2 m1 = mat2(0.80, 0.60, -0.60, 0.80) * vWp.xz, m2 = mat2(0.34, -0.94, 0.94, 0.34) * vWp.xz; float t1 = 0.5 + (brNoiseL(m1 * 0.071, px * 0.071).r - 0.5) * 0.9 + (brNoiseL(m2 * 0.113, px * 0.113).a - 0.5) * 0.9, t2 = brNoiseL(m2 * 0.023, px * 0.023).g; col *= mix(1.0, 0.52 + 0.62 * t1 + 0.36 * t2, meadow * gf * (1.0 - field * 0.5)); }
      // between the blades little light reaches the soil
      float gd = (1.0 - smoothstep(0.10, 0.42, mk.r)) * (1.0 - smoothstep(0.35, 0.8, mk.b + (ns.g - 0.5) * 0.6)) * smoothstep(2.4, 4.6, vWp.y + (ns.r - 0.5) * 2.4) * smoothstep(0.78, 0.88, gN.y) * (1.0 - smoothstep(66.0, 84.0, vWp.y)) * mix(0.45, 1.0, smoothstep(0.75, 0.35, nl.g * 0.55 + ns.a * 0.45));
      col *= 1.0 - (0.44 + 0.12 * field) * gd * (1.0 - smoothstep(26.0, 70.0, vDist));`}
      vec3 tN = normalize(vec3(gN.x + nrmA.x * dn * gN.y, gN.y + brTilt, gN.z + nrmA.y * dn * gN.y));
      ${r?``:`if (far < 0.5) {
        float loose = (w[6] * 0.85 + w[1] * 0.6 + w[3] * 0.18 + w[2] * 0.12) * smoothstep(0.25, 0.65, ns.a * 0.6 + nl.b * 0.4), tone;
        vec4 st = brStones(vWp.xz, 0.52, 0.022, 0.075, loose * 0.55, px, tone); vec3 sc = mix(vec3(0.15, 0.115, 0.085), vec3(0.33, 0.285, 0.23), tone) * (0.8 + 0.5 * ns.g);
        col *= 1.0 - 0.5 * st.y; col = mix(col, sc, st.x); tN = normalize(mix(tN, normalize(vec3(gN.x + st.z, gN.y * 0.7, gN.z + st.w)), st.x));
        st = brStones(vWp.xz * mat2(0.8, 0.6, -0.6, 0.8), 0.17, 0.009, 0.024, loose * 0.8, px, tone); sc = mix(vec3(0.12, 0.09, 0.065), vec3(0.36, 0.30, 0.235), tone);
        col *= 1.0 - 0.45 * st.y; col = mix(col, sc, st.x); tN = normalize(mix(tN, normalize(vec3(gN.x + st.z, gN.y * 0.7, gN.z + st.w)), st.x));
      }`}
      brN = tN; brR = mix(0.97, 0.80, w[4]); 
      float wetS = 1.0 - smoothstep(0.1, 0.9, vWp.y); brR = mix(brR, 0.35, wetS * 0.8); brR = mix(brR, 0.66 + 0.28 * ns.a, mud);
      brA = 1.0 - 0.42 * mk.g * (1.0 - w[4]);
      if (uWet > 0.0) { float pud = uWet * smoothstep(0.60, 0.74, ns.g * 0.5 + nl.b * 0.5) * smoothstep(0.985, 0.998, gN.y) * (w[6] + w[1]) * smoothstep(0.55, 0.95, uWet); col *= mix(1.0, 0.66, uWet); col *= 1.0 - pud * 0.45; brR = mix(brR, 0.62, uWet * 0.8); brR = mix(brR, 0.07, pud); brN = normalize(mix(brN, gN, pud)); }
      diffuseColor.rgb = col;`),n.fragmentShader=K(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = brR;`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = normalize((viewMatrix * vec4(brN, 0.0)).xyz);`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= brA; reflectedLight.indirectSpecular *= brA * 0.6;`)}),i}function ig(e,t,n){let r=new _t({roughness:.92,metalness:0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-6});return gh(r,n,`br-road`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aRoad; varying vec4 vRoad; varying vec3 vWp;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vRoad = aRoad; vWp = position;`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec4 vRoad; varying vec3 vWp; uniform float uWet; ${tg}
${_h}
vec2 rdN; float rdR;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n1 = texture2D(uNoise, vWp.xz / 9.0), n2 = texture2D(uNoise, vWp.xz / 61.0);
      float hw = vRoad.z, u = abs(vRoad.x);
      float edge = hw - u - n1.r * 0.55; if (edge < 0.0) discard;
      vec3 c = texture(uTC, vec3(vWp.xz * 0.21, 5.0)).rgb; vec3 c2 = texture(uTC, vec3(vWp.zx * 0.047, 5.0)).rgb; c = mix(c, c2, 0.4);
      vec3 dirt = texture(uTC, vec3(vWp.xz * 0.30, 6.0)).rgb; dirt = mix(vec3(dot(dirt, vec3(0.33))), dirt, 0.62) * 0.8;
      c *= 0.95 + 0.5 * n2.g;
      float track = exp(-pow((u - 1.75) * 1.7, 2.0)); c *= 1.0 - 0.17 * track;
      float wear = smoothstep(0.30, 0.62, n1.g * 0.6 + n2.b * 0.4) * smoothstep(0.4, 0.6, vRoad.w);
      float aa = fwidth(vRoad.x) + 0.01;
      if (hw > 2.9 && hw < 6.0) {
        float mid = 1.0 - smoothstep(0.06, 0.06 + aa, abs(vRoad.x)); mid *= step(fract(vRoad.y / 7.0), 0.5);
        float side = 1.0 - smoothstep(0.055, 0.055 + aa, abs(u - (hw - 0.75)));
        c = mix(c, vec3(0.62, 0.42, 0.07), mid * wear * 0.85); c = mix(c, vec3(0.58), side * wear * 0.75);
      } else if (hw >= 6.0) {
        float mid = 1.0 - smoothstep(0.22, 0.22 + aa, abs(vRoad.x)); mid *= step(fract(vRoad.y / 24.0), 0.6);
        float side = 1.0 - smoothstep(0.16, 0.16 + aa, abs(u - (hw - 1.6)));
        c = mix(c, vec3(0.62), max(mid, side) * (0.4 + 0.5 * wear) * smoothstep(0.4, 0.6, vRoad.w));
      }
      float dm = smoothstep(1.3, 0.0, edge + n2.r * 0.9 - 0.4 + (1.0 - vRoad.w) * 0.8) * 0.9 + smoothstep(0.62, 0.85, n2.a) * 0.45; c = mix(c, dirt, clamp(dm, 0.0, 1.0));
      rdN = texture(uTN, vec3(vWp.xz * 0.30, 5.0)).rg * 2.0 - 1.0; rdR = mix(0.86, 0.72, track);
      if (uWet > 0.0) { float pud = smoothstep(0.57, 0.74, n2.r * 0.62 + n1.b * 0.38) * uWet * smoothstep(0.5, 1.0, uWet); c *= mix(1.0, 0.58, uWet); rdR = mix(rdR, 0.36, uWet); rdR = mix(rdR, 0.045, pud); rdN *= 1.0 - pud * 0.96; }
      diffuseColor.rgb = c;`),n.fragmentShader=K(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = rdR;`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vWp.xz, vec2(rdN.x, rdN.y), 0.5);`)}),r}var ag=`
float gH(float a, float b){ return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
vec3 gC(float h){
  const vec3 P[8] = vec3[8](vec3(0.42, 0.035, 0.03), vec3(0.60, 0.33, 0.05), vec3(0.045, 0.11, 0.27), vec3(0.07, 0.20, 0.09), vec3(0.62, 0.58, 0.48), vec3(0.45, 0.17, 0.04), vec3(0.20, 0.09, 0.05), vec3(0.30, 0.42, 0.44));
  return P[int(h * 7.999)];
}
vec3 brGoods(vec2 uv, vec3 raw, vec3 wp){
  vec3 fn = cross(dFdx(wp), dFdy(wp)); if (abs(normalize(fn).y) > 0.7) return vec3(0.16, 0.12, 0.08) * (0.7 + 0.5 * gH(raw.r, 1.0));
  float seed = raw.r, H = raw.b / 510.0, v = clamp(fract(uv.y - raw.g / 255.0 + 0.01) / H, 0.0, 1.0);
  float kind = gH(seed, 7.0), w = kind < 0.45 ? 0.12 : kind < 0.75 ? 0.078 : 0.07, i = floor(uv.x / w), f = fract(uv.x / w);
  // neighbours usually carry the same brand, two or three in a row
  float brand = floor(i / 2.0 + gH(seed, 3.0)), a = gH(brand, seed), b = gH(brand, seed + 5.0); vec3 A = gC(a), B = mix(vec3(0.72, 0.68, 0.58), gC(fract(a + 0.37)), step(0.6, b)); vec3 c; float g = 1.0, dark = 0.025;
  float px = fwidth(uv.x) / w;
  if (kind < 0.45) { // cartons
    float top = 0.80 + 0.2 * gH(brand, 9.0); c = mix(A, B, smoothstep(0.30, 0.31, v) * step(v, 0.62)); c = mix(c, A * 0.45, step(abs(f - 0.5), 0.26) * step(abs(v - 0.46), 0.055)); c = mix(c, B, step(abs(v - 0.10), 0.02));
    g = smoothstep(0.0, 0.03 + px, f) * smoothstep(0.0, 0.03 + px, 1.0 - f) * step(v, top);
  } else {
    float r = kind < 0.75 ? 0.45 : 0.47, hw = r; bool can = kind >= 0.75; float vv = can ? fract(v * 2.0) : v;
    if (!can) hw = mix(r, 0.15, smoothstep(0.58, 0.76, v)); // shoulders and neck
    float x = (f - 0.5) / hw; float round_ = sqrt(max(0.0, 1.0 - min(x * x, 1.0)));
    c = mix(A, B, step(0.22, vv) * step(vv, can ? 0.70 : 0.50)); if (!can) c = mix(c, B * 0.8, step(0.90, v)); else c = mix(c, vec3(0.42), step(0.93, vv) + step(vv, 0.05));
    c = c * (0.35 + 0.75 * round_) + 0.05 * smoothstep(0.12, 0.0, abs(x + 0.35)); g = 1.0 - smoothstep(1.0 - px, 1.0 + px, abs(x));
  }
  // fades to an even mix before the pattern turns into noise
  return mix(mix(vec3(dark), c, g), mix(A, vec3(0.2), 0.5), smoothstep(0.35, 1.2, px));
}`;function og(e,t,n){let r=new _t({roughness:.95,metalness:0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4});return gh(r,n,`br-track`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aRoad; varying vec4 vRoad; varying vec3 vWp;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vRoad = aRoad; vWp = position;`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec4 vRoad; varying vec3 vWp; uniform float uWet; ${tg}
${_h}
${ng}
vec2 rdN; float rdR; float rdH;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n1 = texture2D(uNoise, vWp.xz / 5.0), n2 = texture2D(uNoise, vWp.xz / 47.0), n3 = texture2D(uNoise, vec2(vRoad.y / 90.0, 0.37));
      float hw = vRoad.z, x = vRoad.x + (n3.r - 0.5) * 0.9, u = abs(x);
      // the lane is one car wide where it is narrow, and trampled flat inside villages
      float gauge = 0.84, rw = 0.24 + 0.10 * n2.g, rut = exp(-pow((u - gauge) / rw, 2.0)), ridge = exp(-pow(u / 0.42, 2.0));
      float slope = (rut * (u - gauge) / rw) * sign(x) * 0.9;
      vec3 c = texture(uTC, vec3(vWp.xz * 0.30, 6.0)).rgb; vec3 cb = texture(uTC, vec3(vWp.zx * 0.083, 6.0)).rgb; c = mix(c, cb, 0.35); c = mix(vec3(dot(c, vec3(0.33))), c, 0.66) * (0.62 + 0.42 * n2.r);
      vec3 dust = c * vec3(1.30, 1.22, 1.12); float px = fwidth(vWp.x) + fwidth(vWp.z);
      float tread = smoothstep(0.35, 0.75, sin(vRoad.y * 34.0 + abs(fract((u - gauge) * 9.0) - 0.5) * 9.0)) * smoothstep(0.05, 0.02, px) * smoothstep(0.45, 0.7, n1.g);
      c = mix(c, dust, rut * 0.75); c *= 1.0 - 0.16 * tread * rut; c *= 1.0 - 0.20 * exp(-pow((u - gauge - rw * 1.5) / 0.13, 2.0));
      float turf = ridge * smoothstep(0.42, 0.66, n1.b * 0.55 + n2.b * 0.55); vec3 gr = texture(uTC, vec3(vWp.xz * 0.24, 0.0)).rgb * brMacro(vWp.xz); c = mix(c, gr, turf * 0.85);
      float loose = clamp(ridge * 0.5 + smoothstep(gauge + 0.35, gauge + 0.8, u), 0.0, 1.0) * (1.0 - rut), tone; vec2 tilt = vec2(0.0);
      if (px < 0.09) { vec4 st = brStones(vWp.xz, 0.31, 0.014, 0.05, loose * 0.6, px * 0.5, tone); c *= 1.0 - 0.45 * st.y; c = mix(c, mix(vec3(0.15, 0.115, 0.085), vec3(0.34, 0.29, 0.235), tone), st.x); tilt = st.zw * st.x; }
      rdN = (texture(uTN, vec3(vWp.xz * 0.30, 6.0)).rg * 2.0 - 1.0) * (1.0 - 0.7 * rut) * 0.8 + tilt; rdR = mix(0.96, 0.86, rut); rdH = slope;
      if (uWet > 0.0) { float pud = uWet * smoothstep(0.35, 0.8, rut) * smoothstep(0.44, 0.60, n2.a * 0.6 + n1.r * 0.4); c *= mix(1.0, 0.62, uWet); rdR = mix(rdR, 0.5, uWet * 0.8); rdR = mix(rdR, 0.05, pud); c *= 1.0 - 0.45 * pud; rdN *= 1.0 - pud; rdH *= 1.0 - pud; }
      float a = smoothstep(0.0, 1.1, hw - abs(vRoad.x) - n1.r * 0.7) * smoothstep(0.05, 0.7, vRoad.w) * smoothstep(420.0, 260.0, length(vViewPosition));
      diffuseColor = vec4(c, a * 0.94);`),n.fragmentShader=K(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = rdR;`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vWp.xz, rdN, 0.7); normal = brPerturb(normal, -vViewPosition, vRoad.xy, vec2(rdH, 0.0), 0.6);`)}),r}function sg(e,t,n){let r=new _t({roughness:1,metalness:1});return gh(r,n,`br-struct`,n=>{Object.assign(n.uniforms,t,{uSC:{value:e.structColor},uSN:{value:e.structNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aData; attribute float aAo; varying vec3 vTint; flat varying float vLay; flat varying vec3 vRaw; varying float vAo; varying vec2 vSuv; varying vec3 vWp;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
      vTint = pow(aData.rgb / 255.0, vec3(2.2)); vLay = aData.a; vRaw = aData.rgb; vAo = aAo; vSuv = uv; vWp = (modelMatrix * vec4(position, 1.0)).xyz;`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uSC; uniform sampler2DArray uSN; uniform sampler2D uNoise; uniform float uWet;
      varying vec3 vTint; flat varying float vLay; flat varying vec3 vRaw; varying float vAo; varying vec2 vSuv; varying vec3 vWp; ${_h}
${ag}
      const float SCL[8] = float[8](0.32, 0.26, 0.55, 0.42, 0.34, 0.36, 0.38, 0.45);
      const float RGH[8] = float[8](0.93, 0.90, 0.92, 0.82, 0.80, 0.52, 0.55, 0.50);
      const float MET[8] = float[8](0.0, 0.0, 0.0, 0.0, 0.0, 0.55, 0.0, 0.45);
      const float NRM[8] = float[8](0.55, 0.9, 1.0, 0.7, 1.0, 1.0, 0.5, 0.4);
      vec2 stN; float stR; float stM; float stS;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      bool goods = vLay > 7.5; int L = goods ? 7 : int(vLay + 0.5); vec2 su = vSuv * SCL[L]; vec3 c = texture(uSC, vec3(su, float(L))).rgb;
      if (L == 3) { float wl = dot(c, vec3(0.33)); c = mix(vec3(wl), c, 0.55); c = mix(vec3(0.128, 0.113, 0.094), c, 0.6) * 5.6; } float mean = L == 2 ? 1.0 : 1.12; c = c * vTint * mean; if (L == 3) { float wg = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(wg) * vec3(1.06, 1.0, 0.9), c, 0.62); c /= 0.86 + 0.9 * wg; }
      vec4 g1 = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) / 11.0), g2 = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y * 0.25) / 5.0);
      c *= 0.88 + 0.22 * g1.r; if (L < 3) c *= mix(1.0, 0.80 + 0.32 * g2.g, 0.7);
      stN = texture(uSN, vec3(su, float(L))).rg * 2.0 - 1.0; stS = NRM[L];
      stR = clamp(RGH[L] + (g1.b - 0.5) * 0.22, 0.2, 1.0); stM = MET[L] * (0.6 + 0.4 * g1.g);
      if (goods) { c = brGoods(vSuv, vRaw, vWp); stN *= 0.15; stR = 0.42; stM = 0.0; }
      float sw = uWet * smoothstep(0.42, 0.8, vAo); c *= 1.0 - 0.32 * sw; stR = mix(stR, max(0.12, stR * 0.42), sw);
      diffuseColor.rgb = c * mix(0.72, 1.0, smoothstep(0.0, 0.55, vAo));`),n.fragmentShader=K(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = stR;`),n.fragmentShader=K(n.fragmentShader,`#include <metalnessmap_fragment>`,`float metalnessFactor = stM;`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vSuv, stN, stS);`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`float iAo = 0.21 + 0.79 * pow(vAo, 0.72); reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * iAo + diffuseColor.rgb * vec3(0.225, 0.200, 0.168) * (1.0 - vAo); reflectedLight.indirectSpecular *= vAo * vAo;
      float seen = smoothstep(0.10, 0.34, vAo); reflectedLight.directDiffuse *= seen; reflectedLight.directSpecular *= seen; // the thin line of sun that slips between wall and slab
      float under = smoothstep(-0.6, -0.95, inverseTransformDirection(normal, viewMatrix).y) * (1.0 - smoothstep(0.5, 0.8, vAo)); vec3 ind = reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse = mix(ind, diffuseColor.rgb * dot(ind, vec3(0.3, 0.59, 0.11)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * vec3(1.34, 1.32, 1.26), under); // a ceiling is lit by the whole room, not by the lawn below the sky`)}),r}var cg=`
attribute vec4 aVeg; varying vec2 vVuv; flat varying float vVl; varying float vVao; varying vec3 vVt; uniform float uTime; uniform vec3 uWind;
${fh}
${mh}`,lg=`
  vec3 transformed = position;
  vec3 ip = instanceMatrix[3].xyz;
  float ph = brHash(ip.xz) * 6.2832, w = aVeg.g / 255.0;
  float g = gustAt(ip.xz, uTime) * uWind.z;
  vec3 iX = instanceMatrix[0].xyz, iZ = instanceMatrix[2].xyz; vec3 wd = vec3(${ph[0]}, 0.0, ${ph[1]});
  vec3 al = vec3(dot(iX, wd), 0.0, dot(iZ, wd)) / dot(iX, iX), ac = vec3(-al.z, 0.0, al.x);
  float swing = g * 0.58 + sin(uTime * (1.0 + ph * 0.05) + ph) * (0.05 + 0.24 * g) + sin(uTime * 2.3 + ph * 2.0) * 0.05 * g;
  float bw = w * w * 0.72, bend = swing * bw;
  transformed += al * bend + ac * sin(uTime * 0.83 + ph * 3.0) * (0.04 + 0.15 * g) * bw; transformed.y -= bend * bend * 0.10;
  float reach = smoothstep(0.3, 3.2, length(position.xz)) * w, at = atan(position.z, position.x + 1e-4);
  transformed.y += sin(uTime * (1.6 + 0.12 * ph) + at * 2.0 + position.y * 0.55 + ph) * reach * (0.025 + 0.15 * g);
  transformed += al * sin(uTime * 2.2 + at * 3.0 + position.y * 0.8 + ph) * reach * (0.015 + 0.10 * g);
  if (aVeg.b > 2.5) transformed += vec3(sin(uTime * 5.3 + position.y * 6.3 + position.x * 4.1 + ph), sin(uTime * 6.4 + position.x * 5.7 + position.z * 3.9), cos(uTime * 4.7 + position.z * 6.9 + position.y * 2.0)) * (0.006 + 0.040 * g) * w;
  vVuv = uv; vVl = aVeg.b; vVao = aVeg.r / 255.0;`,ug=`
  float vl = floor(vVl + 0.5); vec4 vc = texture(uVeg, vec3(vVuv, vl));
  if (vl > 2.5) { vec2 dd = fwidth(vVuv * 512.0); float lod = max(0.0, log2(max(dd.x, dd.y))); vc.a *= 1.0 + lod * 0.28; if (vc.a < 0.42) discard; }`;function dg(e,t,n){let r=new _t({roughness:.78,metalness:0,side:2,envMapIntensity:1});gh(r,n,`br-veg2`,n=>{Object.assign(n.uniforms,t,{uVeg:{value:e.veg}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
`+cg),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,lg+`
      float h1 = brHash(ip.xz), h2 = brHash(ip.zx + 7.7); vVt = mix(vec3(0.82, 0.92, 0.74), vec3(1.20, 1.10, 0.82), h1) * (0.82 + 0.36 * h2);`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uVeg; uniform vec3 uSunDir; uniform vec3 uSunCol; varying vec2 vVuv; flat varying float vVl; varying float vVao; varying vec3 vVt;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,ug+`
      bool leaf = vl > 2.5; diffuseColor.rgb = vc.rgb * (leaf ? vVt * 0.92 : vec3(0.85)) * (0.45 + 0.55 * vVao);`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
if (leaf) { normal = normalize(vNormal); nonPerturbedNormal = normal; }`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= vVao; reflectedLight.indirectSpecular *= vVao * 0.35;
      if (leaf) { reflectedLight.directSpecular *= 0.45; vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz; float bt = pow(max(dot(normalize(-vViewPosition) * -1.0, -sv), 0.0), 3.0);
        reflectedLight.directDiffuse += vc.rgb * vc.rgb * vec3(1.25, 1.35, 0.5) * uSunCol * vVao * (0.035 + 0.16 * bt); }`)});let i=new ft({depthPacking:g,side:2});return i.onBeforeCompile=n=>{Object.assign(n.uniforms,t,{uVeg:{value:e.veg}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
`+cg.replace(`varying float vVao; varying vec3 vVt;`,`varying float vVao;`)),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,lg),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
precision highp sampler2DArray; uniform sampler2DArray uVeg; varying vec2 vVuv; flat varying float vVl; varying float vVao;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,ug)},i.customProgramCacheKey=()=>`br-veg-depth`,{mat:r,depth:i}}function fg(e,t,n){let r=new _t({roughness:.9,metalness:0});return gh(r,n,`br-rock`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aVeg; varying vec3 vWp; varying vec3 vWn; varying float vVao;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vWn = normalize(mat3(instanceMatrix) * normal); vVao = aVeg.r / 255.0;`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec3 vWp; varying vec3 vWn; varying float vVao; ${tg}`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      vec3 an = pow(abs(normalize(vWn)), vec3(4.0)); an /= an.x + an.y + an.z; float sc = 0.30;
      vec3 c = texture(uTC, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTC, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTC, vec3(vWp.xy * sc, 4.0)).rgb * an.z;
      vec3 nm = texture(uTN, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTN, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTN, vec3(vWp.xy * sc, 4.0)).rgb * an.z;
      vec4 n1 = texture2D(uNoise, vWp.xz / 7.0 + vWp.y * 0.05);
      c *= 0.72 + 0.6 * n1.r; float moss = smoothstep(0.55, 0.95, vWn.y + (n1.g - 0.5) * 0.9); c = mix(c, c * vec3(0.55, 0.72, 0.30), moss * 0.7);
      diffuseColor.rgb = c * (0.55 + 0.45 * vVao);`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`vec2 rn = nm.rg * 2.0 - 1.0; vec3 wn = normalize(vWn);
      vec3 tw = an.x > an.y && an.x > an.z ? vec3(0.0, rn.y, rn.x) : an.y > an.z ? vec3(rn.x, 0.0, rn.y) : vec3(rn.x, rn.y, 0.0);
      normal = normalize((viewMatrix * vec4(normalize(wn + tw * 0.9), 0.0)).xyz);`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= vVao; reflectedLight.indirectSpecular *= vVao;`)}),r}function pg(e,t,n,r){let i=new _t({roughness:.9,metalness:0,side:2});return gh(i,n,`br-imp2`,n=>{Object.assign(n.uniforms,t,{uIC:{value:e.impColor},uIN:{value:e.impNormal}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
      attribute vec4 iPos; attribute vec4 iDat; varying vec2 vA; varying vec2 vB; varying float vMx; varying float vYaw; varying vec3 vVt; varying float vHt; uniform float uTime; uniform vec3 uWind; ${fh}
${mh}`),n.vertexShader=K(n.vertexShader,`#include <beginnormal_vertex>`,`vec3 objectNormal = vec3(0.0, 1.0, 0.0);`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`
      vec3 toC = cameraPosition - iPos.xyz; vec2 f = normalize(toC.xz); vec3 right = vec3(f.y, 0.0, -f.x);
      float half_ = iDat.y; vec3 transformed = iPos.xyz + right * position.x * half_ * 2.0 + vec3(0.0, (position.y) * half_ * 2.0, 0.0);
      float wg = gustAt(iPos.xz, uTime) * uWind.z; transformed.xz += vec2(${ph[0]}, ${ph[1]}) * position.y * position.y * (wg * 0.62 + sin(uTime * 1.2 + iPos.x) * (0.04 + 0.2 * wg)) * 0.8;
      float yaw = iPos.w; float a = atan(f.x, f.y) - yaw; float k = fract(a / 6.2831853) * 8.0; float k0 = floor(k); vMx = smoothstep(0.35, 0.65, k - k0);
      float row = iDat.x; vec2 cell = vec2(1.0 / 8.0, 1.0 / ${r.toFixed(1)}); vec2 q = vec2(position.x + 0.5, position.y) * 0.985 + 0.0075;
      float v = 1.0 - (row + 1.0 - q.y) * cell.y;
      vA = vec2((mod(k0, 8.0) + q.x) * cell.x, v); vB = vec2((mod(k0 + 1.0, 8.0) + q.x) * cell.x, v); vYaw = yaw; vHt = q.y;
      float h1 = brHash(iPos.xz), h2 = brHash(iPos.zx + 7.7); vVt = mix(vec3(0.82, 0.92, 0.74), vec3(1.20, 1.10, 0.82), h1) * (0.82 + 0.36 * h2);`),n.vertexShader=n.vertexShader.replace(`v = 1.0 - (row + 1.0 - q.y) * cell.y`,`v = 1.0 - (row + 1.0 - q.y) * cell.y`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
      uniform sampler2D uIC; uniform sampler2D uIN; uniform vec3 uSunCol; varying vec2 vA; varying vec2 vB; varying float vMx; varying float vYaw; varying vec3 vVt; varying float vHt; vec3 impN;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n0 = texture2D(uIN, vA), n1 = texture2D(uIN, vB); vec3 c0 = texture2D(uIC, vA).rgb, c1 = texture2D(uIC, vB).rgb;
      vec4 nb = mix(n0, n1, vMx); vec2 dd = fwidth(vA * vec2(2048.0, 2560.0)); float lod = max(0.0, log2(max(dd.x, dd.y)));
      if (nb.b * (1.0 + lod * 0.22) < 0.40) discard;
      vec2 e = nb.rg * 2.0 - 1.0; vec3 ln = vec3(e.x, sqrt(max(0.05, 1.0 - dot(e, e))), e.y); float cs = cos(vYaw), sn = sin(vYaw);
      impN = normalize(vec3(ln.x * cs + ln.z * sn, ln.y, -ln.x * sn + ln.z * cs));
      diffuseColor.rgb = mix(c0, c1, vMx) * vVt * 0.80;`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = normalize((viewMatrix * vec4(impN, 0.0)).xyz);`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`float ia = 0.55 + 0.45 * vHt; reflectedLight.indirectDiffuse *= ia; reflectedLight.indirectSpecular *= 0.15; reflectedLight.directDiffuse *= 0.78; reflectedLight.directSpecular *= 0.3;`)}),i}function mg(e,t,n,r,i){let a=new _t({roughness:.72,metalness:0,side:2});return gh(a,n,`br-grass`+(i?`F`:`N`),n=>{Object.assign(n.uniforms,t,{uSize:r,uVeg:{value:e.veg}}),n.vertexShader=K(n.vertexShader,`#include <common>`,`#include <common>
      attribute vec2 iOff; attribute vec4 aBlade; uniform float uSize; uniform vec3 uCam; uniform float uTime; uniform vec3 uWind; uniform sampler2D uMask; uniform sampler2D uNrm; uniform sampler2D uBlock; uniform vec4 uPush[4];
      varying vec3 vGc; varying float vGt; varying vec2 vGu; ${uh}
${fh}
${mh}
${tg}`),n.vertexShader=K(n.vertexShader,`#include <beginnormal_vertex>`,`
      vec2 gp = iOff * uSize; vec2 gw = gp + uSize * floor((uCam.xz - gp) / uSize + 0.5);
      vec2 gUt = ((gw + 1024.0) * 0.5 + 0.5) / 1025.0; vec2 gnn = texture2D(uNrm, gUt).rg; vec3 gN = normalize(vec3(gnn.x, sqrt(max(0.02, 1.0 - dot(gnn, gnn))), gnn.y));
      vec3 objectNormal = gN;`),n.vertexShader=K(n.vertexShader,`#include <begin_vertex>`,`
      vec4 gm = texture2D(uMask, gUt); float gh = brHash(floor(gw * 37.0)); vec2 g2 = brHash2(floor(gw * 53.0));
      float gy = brHeight(gw); vec4 gn = texture2D(uNoise, gw / 23.0); vec4 gl = texture2D(uNoise, gw / 190.0);
      float field = smoothstep(0.35, 0.65, gm.a);
      float dens = 1.0 - smoothstep(0.10, 0.42, gm.r) ; dens *= 1.0 - smoothstep(0.35, 0.8, gm.b + (gn.g - 0.5) * 0.6) * 0.93; dens *= mix(1.0, 0.35, smoothstep(0.45, 0.95, gm.g));
      dens *= smoothstep(2.4, 4.6, gy + (gn.r - 0.5) * 2.4) * smoothstep(0.78, 0.88, gN.y) * (1.0 - smoothstep(66.0, 84.0, gy)); float gk = smoothstep(0.45, 0.95, gm.g); float dens0 = dens / mix(1.0, 0.35, gk) * mix(1.0, 0.8, gk); dens *= mix(0.45, 1.0, smoothstep(0.75, 0.35, gl.g * 0.55 + gn.a * 0.45)); dens = max(dens, field * step(gm.r, 0.1));
      float dist = distance(gw, uCam.xz); float fade = 1.0 - smoothstep(uSize * 0.36, uSize * 0.495, dist); ${i?`fade *= smoothstep(uNearR * 0.62, uNearR * 0.95, dist);`:``}
      float tall = step(gh, dens * 0.98); float ok = step(gh, max(dens, dens0) * 0.98) * step(0.02, fade) * step(textureLod(uBlock, (gw + 1024.0) / 2048.0, 0.0).r, 0.25);
      float hgt = mix(0.46, 1.0, tall) * mix(0.20, 0.50, g2.x * g2.x) * (0.60 + 0.9 * gl.r) * mix(1.0, 1.7, field) * smoothstep(0.0, 0.35, fade) ${i?`* 1.30`:`* 1.12`};
      float ang = g2.y * 6.2831853 + aBlade.w; float ca = cos(ang), sa = sin(ang);
      float t = position.y; vec2 side = vec2(ca, sa); vec2 fwd = vec2(-sa, ca);
      // looked at from above an upright card is only a line: turn it to the eye and let it lie away
      vec3 gv = uCam - vec3(gw.x, gy, gw.y); float steep = smoothstep(0.14, 0.62, gv.y / max(0.1, length(gv))); vec2 hd = -gv.xz / max(0.05, length(gv.xz)); vec2 pp = vec2(-hd.y, hd.x); pp *= dot(pp, side) < 0.0 ? -1.0 : 1.0; side = normalize(mix(side, pp, steep * 0.7));
      vec2 root = aBlade.xy * 0.0; root = vec2(root.x * ca - root.y * sa, root.x * sa + root.y * ca);
      float bh = hgt * aBlade.z; float lean = 0.12 * t * t * bh * 1.15;
      float gust = gustAt(gw, uTime) * uWind.z; vec2 wdr = vec2(${ph[0]}, ${ph[1]});
      float gs = 0.10 + gust * 1.05 + sin(uTime * (2.6 + gh) + dot(gw, vec2(0.9, -0.7)) + gh * 6.0) * (0.07 + 0.20 * gust) + sin(uTime * 7.0 + gh * 40.0) * 0.05 * gust;
      vec2 bend = (wdr * gs + vec2(-wdr.y, wdr.x) * sin(uTime * 1.9 + gh * 9.0) * (0.05 + 0.12 * gust)) * t * t * bh * 0.72;
      float wd = position.x * ${i?`0.58 * (0.75 + 0.5 * g2.y)`:`0.34 * (0.7 + 0.6 * g2.y)`} * mix(1.0, 1.25, field);
      vec3 transformed = vec3(gw.x, gy, gw.y) + vec3(root.x, 0.0, root.y) + vec3(side.x * wd, t * bh * 0.96, side.y * wd) + vec3(fwd.x * lean + bend.x, -t * t * bh * (0.10 + 0.20 * gs * gs), fwd.y * lean + bend.y); transformed.xz += hd * (t * bh * steep * 0.85) - bend * steep * 0.72; transformed.y -= t * bh * steep * 0.18;
      for (int i = 0; i < 4; i++) { vec2 pd = transformed.xz - uPush[i].xy; float pl = length(pd); float pk = (1.0 - smoothstep(0.1, 0.1 + uPush[i].z, pl)) * t * step(0.01, uPush[i].z); transformed.xz += pd / max(pl, 0.05) * pk * 0.28; transformed.y -= pk * bh * 0.75; }
      if (ok < 0.02) transformed = vec3(gw.x, -500.0, gw.y);
      vec3 macro = brMacro(gw); vec3 gA = vec3(0.215, 0.240, 0.062) * macro; vec3 dryC = vec3(0.46, 0.36, 0.15); vGu = vec2(position.x * 0.5 + 0.5, t);
      vec3 gc = mix(gA, dryC * (0.8 + 0.5 * gh), clamp(smoothstep(0.55, 1.0, fract(gh * 9.7 + aBlade.w)) * 0.55 + field * 0.8, 0.0, 1.0)); vGc = gc * (0.75 + 0.55 * g2.x) * (1.0 + (gust - 0.22) * 0.55 * t); vGt = t; // blades that lie over show their paler side, so gusts are seen running through a field`),n.vertexShader=n.vertexShader.replace(`uniform float uSize;`,`uniform float uSize; uniform float uNearR;`),n.fragmentShader=K(n.fragmentShader,`#include <common>`,`#include <common>
precision highp sampler2DArray; uniform sampler2DArray uVeg; varying vec3 vGc; varying float vGt; varying vec2 vGu; uniform vec3 uSunDir; uniform vec3 uSunCol;`),n.fragmentShader=K(n.fragmentShader,`#include <map_fragment>`,`vec4 gt = texture(uVeg, vec3(vGu.x, vGu.y * 0.97 + 0.02, 8.0)); vec2 gd = fwidth(vGu * vec2(512.0)); gt.a *= 1.0 + max(0.0, log2(max(gd.x, gd.y))) * 0.42; if (gt.a < 0.42) discard; diffuseColor.rgb = vGc * (0.35 + dot(gt.rgb, vec3(0.5, 1.6, 0.4))) * mix(0.62, 1.2, vGt);`),n.fragmentShader=K(n.fragmentShader,`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
normal = normalize(vNormal); nonPerturbedNormal = normal;`),n.fragmentShader=K(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= mix(0.62, 1.0, vGt); reflectedLight.indirectSpecular *= 0.25; reflectedLight.directSpecular *= 0.35;
      vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz; float bt = pow(max(dot(normalize(vViewPosition), -sv), 0.0), 4.0); reflectedLight.directDiffuse += vGc * uSunCol * bt * vGt * 0.35;`)}),a}function hg(e,t){return new ci({uniforms:{...t,uWN:{value:e.waterNormal}},vertexShader:`varying vec3 vW; uniform float uTime; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.y += sin(w.x * 0.05 + uTime * 0.8) * 0.06 + sin(w.z * 0.07 + uTime * 0.6) * 0.05; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`precision highp float; varying vec3 vW; uniform sampler2D uWN; uniform float uTime; uniform vec3 uSunCol; uniform vec3 uHaze; uniform sampler2D uNoise; ${uh}
${dh}
      void main(){
        vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
        vec2 p = vW.xz; float t = uTime;
        vec2 n = texture2D(uWN, p / 9.0 + vec2(t * 0.018, t * 0.011)).rg + texture2D(uWN, p.yx / 23.0 - vec2(t * 0.009, -t * 0.013)).rg + texture2D(uWN, p / 71.0 + vec2(-t * 0.004, t * 0.003)).rg * 1.2 - 1.6;
        float ns = mix(0.32, 0.075, smoothstep(12.0, 420.0, dist)); vec3 N = normalize(vec3(n.x * ns, 1.0, n.y * ns));
        float depth = max(0.0, -(max(abs(p.x), abs(p.y)) > 1023.0 ? -16.0 : brHeight(p)) + vW.y);
        float path = depth / max(0.25, V.y + 0.25);
        vec3 Nf = normalize(mix(N, vec3(0.0, 1.0, 0.0), smoothstep(8.0, 160.0, dist) * 0.75)); float F = 0.02 + 0.98 * pow(1.0 - max(dot(Nf, V), 0.0), 5.0);
        vec3 R = reflect(-V, N); R.y = abs(R.y) * 0.9 + 0.10 + 0.24 * smoothstep(120.0, 1400.0, dist); vec3 refl = min(brSky(normalize(R)), vec3(4.0));
        // seen from afar the waves scramble the picture: only the colour of the sky is left, ruffled by gusts
        vec3 up = brSky(normalize(vec3(-uSunDir.x * 0.6, 0.9, -uSunDir.z * 0.6))); vec3 calm = mix(uHaze, up, clamp(R.y * 1.5, 0.0, 0.9)) * (0.74 + 0.42 * texture2D(uNoise, p / 1100.0 + t * 0.0015).r);
        refl = mix(refl, calm, 0.8 * smoothstep(90.0, 1300.0, dist)); // far waves show their upper faces; lifted past the tree line painted on the sky
        vec3 deep = vec3(0.004, 0.030, 0.045), shallow = vec3(0.05, 0.22, 0.20); vec3 sand = vec3(0.46, 0.38, 0.25);
        float day = max(uSunDir.y, 0.05) * 1.6 * (1.0 - 0.45 * uOver);
        vec3 ext = exp(-path * vec3(0.62, 0.20, 0.15)); vec3 body = mix(deep, shallow, exp(-path * 0.22)); vec3 under = (sand * ext * 0.9 + body * (1.0 - ext)) * day * 1.5;
        vec3 H = normalize(uSunDir + V); float sp = pow(max(dot(N, H), 0.0), 420.0) * 18.0 + pow(max(dot(N, H), 0.0), 60.0) * 0.35;
        vec3 c = mix(under, refl, F) + uSunCol * sp * 0.35;
        float fn = texture2D(uNoise, p / 7.0 + t * 0.02).r * 0.6 + texture2D(uNoise, p / 2.3 - t * 0.03).g * 0.4; float wv = sin(depth * 5.5 + t * 1.1 + fn * 4.0) * 0.5 + 0.5;
        float foam = smoothstep(0.85, 0.0, depth) * smoothstep(0.42, 0.62, fn * 0.75 + wv * 0.35) + smoothstep(0.16, 0.0, depth) * 0.7;
        c = mix(c, vec3(0.85, 0.88, 0.88) * day * 1.7, clamp(foam, 0.0, 0.9));
        float a = smoothstep(0.0, 0.10, depth); 
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!0})}function gg(e,t=!1){return new ci({side:1,depthWrite:!1,depthTest:!t,fog:!1,uniforms:e,vertexShader:`varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position = p.xyww; }`,fragmentShader:`precision highp float; varying vec3 vD; uniform vec3 uSunCol; uniform vec3 uHaze; ${dh}
      vec3 brStars(vec3 d){ vec3 q = d * 190.0; vec3 i = floor(q); vec3 h = fract(sin(vec3(dot(i, vec3(12.99, 78.23, 37.72)), dot(i, vec3(39.35, 11.14, 83.16)), dot(i, vec3(73.16, 52.24, 9.15)))) * 43758.5453); float r = length(fract(q) - 0.5 - (h - 0.5) * 0.6); return vec3(0.75, 0.86, 1.0) * step(0.985, h.x) * smoothstep(0.16, 0.0, r) * (0.25 + h.y) * smoothstep(0.02, 0.3, d.y) * (1.0 - uOver); }
      void main(){ vec3 d = normalize(vD);${t?``:` d.y += max(cameraPosition.y, 0.0) / 22000.0; /* the sea ends below eye level when flying */`} vec3 c = brSky(d);
        ${t?`c = min(c, vec3(2.2)); if (d.y < 0.0) c = mix(c, vec3(0.115, 0.115, 0.062) * 1.5, smoothstep(0.0, -0.12, d.y));`:`vec3 ds = normalize(vec3(uSunDir.x, 0.229 * length(uSunDir.xz), uSunDir.z)); float s = dot(d, ds); if (uDim < 0.5) { c += brStars(d); vec3 mx = normalize(cross(ds, vec3(0.0, 1.0, 0.0))), my = cross(mx, ds); vec2 mp = vec2(dot(d, mx), dot(d, my)) / 0.021; float mr = length(mp);
            // the disc with its dark seas, a ring of lit haze round it
            float sea = smoothstep(0.62, 0.20, length(mp - vec2(-0.30, 0.34))) * 0.8 + smoothstep(0.46, 0.14, length(mp - vec2(0.28, 0.30))) * 0.7 + smoothstep(0.5, 0.1, length(mp - vec2(-0.12, -0.18))) * 0.45 + smoothstep(0.30, 0.05, length(mp - vec2(0.52, -0.12))) * 0.5;
            float disc = s > 0.0 ? smoothstep(1.03, 0.95, mr) : 0.0; c = mix(c, vec3(0.80, 0.88, 1.0) * (0.95 - 0.42 * min(sea, 1.0)) * (0.82 + 0.18 * sqrt(max(0.0, 1.0 - mr * mr))), disc);
            c += uSunCol * (pow(max(s, 0.0), 900.0) * 0.34 + pow(max(s, 0.0), 60.0) * 0.07 + pow(max(s, 0.0), 10.0) * 0.022) * (1.0 - disc); }
          else c += uSunCol * (pow(max(s, 0.0), 1400.0) * 2.5 + pow(max(s, 0.0), 24.0) * 0.10); c = mix(c, uHaze, smoothstep(0.075, -0.01, d.y) * 0.85);`}
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var _g=[`Hips`,`Spine2`,`Head`,`LeftArm`,`LeftForeArm`,`LeftHand`,`RightArm`,`RightForeArm`,`RightHand`,`LeftUpLeg`,`LeftLeg`,`LeftFoot`,`RightUpLeg`,`RightLeg`,`RightFoot`],e_=[.13,.15,.12,.1,.06,.05,.1,.06,.05,.11,.075,.06,.11,.075,.06],t_=[[0,1,1],[0,9,1],[0,12,1],[9,12,1],[1,3,1],[1,6,1],[3,6,1],[1,2,1],[0,3,.7],[0,6,.7],[1,9,.7],[1,12,.7],[3,9,.35],[6,12,.35],[3,12,.35],[6,9,.35],[2,3,.25],[2,6,.25],[2,0,.12],[3,4,1],[4,5,1],[6,7,1],[7,8,1],[9,10,1],[10,11,1],[12,13,1],[13,14,1]],n_=[[3,5,.24],[6,8,.24],[9,11,.36],[12,14,.36],[10,13,.15],[11,14,.13],[5,0,.18],[8,0,.18],[5,1,.2],[8,1,.2],[2,5,.16],[2,8,.16],[2,10,.4],[2,13,.4]],r_=new F,i_=new F,a_=new F,o_=new ir,s_=new ht,c_=new ht,l_=class{constructor(e,t,n,r){this.B=e,this.ground=t,this.p=[],this.o=[],this.rest=new Map,this.pelvis0=new ht,this.chest0=new ht,this.acc=0,this.t=0,this.asleep=!1,_g.forEach((t,i)=>{let a=e[t].getWorldPosition(new F);t===`Head`&&(a.y+=.08),this.p.push(a);let o=i<=8?1:i>=10?.12:.4,s=a.clone().addScaledVector(n,-.016666666666666666).addScaledVector(r,-.016666666666666666*o);s.x+=(Math.random()-.5)*.012,s.z+=(Math.random()-.5)*.012,this.o.push(s)}),this.len=t_.map(([e,t])=>this.p[e].distanceTo(this.p[t]));for(let t in e)this.rest.set(t,e[t].getWorldQuaternion(new ht));this.frame(9,12,this.pelvis0),this.frame(3,6,this.chest0)}frame(e,t,n){let r=this.p;return r_.subVectors(r[t],r[e]).normalize(),i_.subVectors(r[1],r[0]),a_.crossVectors(r_,i_).normalize(),i_.crossVectors(a_,r_),n.setFromRotationMatrix(o_.makeBasis(r_,i_,a_))}step(e){if(this.asleep)return;let t=1/60;this.acc=Math.min(this.acc+e,.12);let n=0;for(;this.acc>=t;){this.acc-=t,this.t+=t,n=0;let e=this.t>1.6?.94:.992;this.p.forEach((r,i)=>{let a=this.o[i],o=(r.x-a.x)*e,s=(r.y-a.y)*e,c=(r.z-a.z)*e;n=Math.max(n,Math.abs(o)+Math.abs(s)+Math.abs(c)),a.copy(r),r.set(r.x+o,r.y+s-9.8*t*t,r.z+c)});for(let e=0;e<7;e++){t_.forEach(([e,t,n],r)=>this.solve(e,t,this.len[r],n));for(let[e,t,n]of n_)this.p[e].distanceToSquared(this.p[t])<n*n&&this.solve(e,t,n,.6)}this.p.forEach((e,t)=>{let n=this.ground(e.x,e.z,e.y)+e_[t];if(e.y>=n)return;e.y=n;let r=this.o[t];r.x+=(e.x-r.x)*.55,r.z+=(e.z-r.z)*.55,r.y=e.y})}(this.t>7||this.t>1.2&&n>0&&n<.0011)&&(this.asleep=!0)}solve(e,t,n,r){let i=this.p[e],a=this.p[t],o=a.x-i.x,s=a.y-i.y,c=a.z-i.z,l=Math.sqrt(o*o+s*s+c*c)||1e-6,u=(l-n)/l*.5*r;i.x+=o*u,i.y+=s*u,i.z+=c*u,a.x-=o*u,a.y-=s*u,a.z-=c*u}set(e,t){let n=this.B[e];n&&(n.parent.getWorldQuaternion(c_).invert(),n.quaternion.copy(c_.multiply(t)),n.updateMatrixWorld(!0))}apply(e){let t=this.B,n=this.p,r=(e,t,n)=>this.frame(e,t,new ht).multiply(s_.copy(n).invert()),i=r(9,12,this.pelvis0),a=r(3,6,this.chest0),o=new ht;r_.copy(n[0]),t.Hips.parent.worldToLocal(r_),t.Hips.position.copy(r_),this.set(`Hips`,o.copy(i).multiply(this.rest.get(`Hips`))),[`Spine`,`Spine1`,`Spine2`].forEach((e,t)=>this.set(e,o.copy(i).slerp(a,(t+1)/3).multiply(this.rest.get(e))));for(let e of[`Neck`,`LeftShoulder`,`RightShoulder`,`LeftArm`,`RightArm`])t[e]&&this.set(e,o.copy(a).multiply(this.rest.get(e)));let s=a_.copy(n[1]),c=t.Neck.getWorldPosition(new F),l=i_.subVectors(n[2],c).normalize(),u=s.set(0,1,0).applyQuaternion(a);this.set(`Head`,o.setFromUnitVectors(u,l).slerp(s_.identity(),.45).multiply(a).multiply(this.rest.get(`Head`)));for(let r of[`Left`,`Right`]){let a=r===`Left`?0:3;e(t[r+`Arm`],t[r+`ForeArm`],n[4+a]),e(t[r+`ForeArm`],t[r+`Hand`],n[5+a]),this.set(r+`UpLeg`,o.copy(i).multiply(this.rest.get(r+`UpLeg`))),e(t[r+`UpLeg`],t[r+`Leg`],n[10+a]),e(t[r+`Leg`],t[r+`Foot`],n[11+a])}}},u_=new WeakMap;function d_(e,t){let n=u_.get(e)?.get(t);if(n)return n;let r=e.attributes.position,i=r.count,a=new Map,o=new Uint32Array(i),c=[],l=[],u=new Uint32Array(i);for(let e=0;e<i;e++){let n=r.getX(e),i=r.getY(e),o=r.getZ(e),s=`${Math.floor(n/t)},${Math.floor(i/t)},${Math.floor(o/t)}`,d=a.get(s);d===void 0&&(d=l.length,a.set(s,d),l.push(0),c.push(0,0,0)),u[e]=d,l[d]++,c[d*3]+=n,c[d*3+1]+=i,c[d*3+2]+=o}let d=new Float32Array(l.length).fill(1e9),f=new Uint32Array(l.length);for(let e=0;e<i;e++){let t=u[e],n=(r.getX(e)-c[t*3]/l[t])**2+(r.getY(e)-c[t*3+1]/l[t])**2+(r.getZ(e)-c[t*3+2]/l[t])**2;n<d[t]&&(d[t]=n,f[t]=e)}for(let e=0;e<i;e++)o[e]=f[u[e]];let p=e.index,m=p?p.count:i,h=[],g=new Set;for(let e=0;e<m;e+=3){let t=p?p.getX(e):e,n=p?p.getX(e+1):e+1,r=p?p.getX(e+2):e+2,i=u[t],a=u[n],s=u[r];if(i===a||a===s||i===s)continue;let c=Math.min(i,a,s),l=i===c?`${i},${a},${s}`:a===c?`${a},${s},${i}`:`${s},${i},${a}`;g.has(l)||(g.add(l),h.push(o[t],o[n],o[r]))}let _=new B;for(let t in e.attributes)_.setAttribute(t,e.attributes[t]);return _.setIndex(i>65535?new s(h,1):new mn(h,1)),_.boundingSphere=e.boundingSphere?.clone()??null,_.boundingBox=e.boundingBox?.clone()??null,u_.has(e)||u_.set(e,new Map),u_.get(e).set(t,_),_}var f_=new WeakMap;function p_(e,t){let n=f_.get(e);if(n)return n;let r=d_(e,t).index,i=e.index?e.index.count:e.attributes.position.count,a=new Uint32Array(i+r.count);for(let t=0;t<i;t++)a[t]=e.index?e.index.getX(t):t;for(let e=0;e<r.count;e++)a[i+e]=r.getX(e);let o=new B;for(let t in e.attributes)o.setAttribute(t,e.attributes[t]);return o.setIndex(new mr(e.attributes.position.count>65535?a:new Uint16Array(a),1)),o.setDrawRange(0,i),o.userData.lit=i,o.userData.cast=r.count,o.boundingSphere=e.boundingSphere?.clone()??null,o.boundingBox=e.boundingBox?.clone()??null,f_.set(e,o),o}function m_(e){e.onBeforeShadow=(e,t,n,r,i)=>{i.userData.cast&&i.setDrawRange(i.userData.lit,i.userData.cast)},e.onAfterShadow=(e,t,n,r,i)=>{i.userData.cast&&i.setDrawRange(0,i.userData.lit)}}var q={c:[.03,.031,.034],r:.46,m:.8},h_={c:[.036,.037,.04],r:.58,m:.5},g_={c:[.01,.01,.011],r:.8,m:.3},__={c:[.022,.023,.025],r:.74,m:.1},e1={c:[.013,.013,.014],r:.92,m:.1},t1={c:[.066,.078,.044],r:.7,m:.1},n1={c:[.046,.06,.055],r:.55,m:.35},r1={c:[.205,.098,.038],r:.42,m:.05},i1={c:[.3,.305,.32],r:.32,m:.95},a1={c:[.06,.045,.026],r:.2,m:.12},o1={c:[.46,.28,.085],r:.32,m:.92},s1={c:[.01,.02,.026],r:.06,m:.6},c1={c:[.6,.6,.55],r:.6,m:.1},l1=.125,u1=e=>-(e/1e3+l1),J=class{constructor(){this.parts=[]}put(e,t){let n=e.index?e.toNonIndexed():e,r=n.attributes.position.count,i=new B;i.setAttribute(`position`,n.attributes.position),i.setAttribute(`normal`,n.attributes.normal);let a=new Float32Array(r*3),o=new Float32Array(r*2);for(let e=0;e<r;e++)a.set(t.c,e*3),o[e*2]=t.r,o[e*2+1]=t.m;return i.setAttribute(`color`,new mr(a,3)),i.setAttribute(`aPbr`,new mr(o,2)),this.parts.push(i),this}path(e,t,n){let r=t.length;t.forEach((i,a)=>{let o=t[(a+r-1)%r],s=t[(a+1)%r],c=Math.hypot(o[0]-i[0],o[1]-i[1]),l=Math.hypot(s[0]-i[0],s[1]-i[1]),u=Math.min(i[2]??n,c*.48,l*.48),d=[i[0]+(o[0]-i[0])/c*u,i[1]+(o[1]-i[1])/c*u],f=[i[0]+(s[0]-i[0])/l*u,i[1]+(s[1]-i[1])/l*u];a?e.lineTo(d[0]/1e3,d[1]/1e3):e.moveTo(d[0]/1e3,d[1]/1e3),e.quadraticCurveTo(i[0]/1e3,i[1]/1e3,f[0]/1e3,f[1]/1e3)}),e.closePath()}side(e,t,n,r={}){let i=new gt;this.path(i,t,r.r??2);for(let e of r.holes??[]){let t=new cn;this.path(t,e,5),i.holes.push(t)}let a=Math.min(r.b??2,n*.45)/1e3,o=new hn(i,{depth:n/1e3-2*a,bevelEnabled:a>0,bevelSize:a,bevelThickness:a,bevelOffset:-a,bevelSegments:r.seg??(a>.004?3:1),curveSegments:3});return o.translate(0,0,a-n/2e3),o.rotateY(Math.PI/2),o.translate((r.x??0)/1e3,0,-.125),this.put(o,e)}box(e,t,n,r,i,a,o=0,s=.8){if(s<=.6){let s=new ar(a/1e3,(i-r)/1e3,(n-t)/1e3);return s.translate(o/1e3,(r+i)/2e3,u1((t+n)/2)),this.put(s,e)}return this.side(e,[[t,r],[n,r],[n,i],[t,i]],a,{x:o,b:s,r:.6})}front(e,t,n,r,i=[],a=1){let o=new gt;this.path(o,t,2);for(let e of i){let t=new cn;this.path(t,e,3),o.holes.push(t)}let s=a/1e3,c=new hn(o,{depth:(r-n)/1e3-2*s,bevelEnabled:a>0,bevelSize:s,bevelThickness:s,bevelOffset:-s,bevelSegments:1,curveSegments:3});return c.translate(0,0,u1(r)+s),this.put(c,e)}turn(e,t,n=0,r=0,i=18){let a=new pe(t.map(([e,t])=>new x(t/1e3,e/1e3)),i);return a.rotateX(-Math.PI/2),a.translate(r/1e3,n/1e3,-.125),this.put(a,e)}tube(e,t,n,r,i=0,a=0,o=18){return this.turn(e,[[t,.01],[t,r-.6],[t+.6,r],[n-.6,r],[n,r-.6],[n,.01]],i,a,o)}pin(e,t,n,r,i,a=0,o=12){let s=new R(r/1e3,r/1e3,i/1e3,o);return s.rotateZ(Math.PI/2),s.translate(a/1e3,n/1e3,u1(t)),this.put(s,e)}post(e,t,n,r,i,a,o=12){let s=new R(a/1e3,a/1e3,(i-r)/1e3,o);return s.translate(n/1e3,(r+i)/2e3,u1(t)),this.put(s,e)}ball(e,t,n,r,i){let a=new ai(i/1e3,12,8);return a.translate(n/1e3,r/1e3,u1(t)),this.put(a,e)}rail(e,t,n,r,i=1){let a=i===-1||i===3?-1:1,o=i>1,s=(t,n,i,s,c)=>o?this.box(e,t,n,-c/2,c/2,s-i,a*(r+(i+s)/2),.5):this.box(e,t,n,Math.min(r+a*i,r+a*s),Math.max(r+a*i,r+a*s),c,0,.5);s(t,n,0,3.4,15.6);for(let e=t+3;e+5.2<=n;e+=10)s(e,e+5.2,3,6.4,21);return this}trigger(e,t,n=-16,r=36,i=26){return this.side(e,[[n,t],[r,t],[r-2,t-i+6],[r-12,t-i,8],[n+14,t-i,10],[n+2,t-i*.5,8]],9,{b:1.2,holes:[[[n+5,t-1.2],[r-4,t-1.2],[r-6,t-i+8],[r-14,t-i+3.4],[n+16,t-i+3.4],[n+6,t-i*.5]]]}),this.side(q,[[2,t+2],[10,t+2],[7,t-7,4],[9,t-17],[5,t-18],[1,t-8,4]],6,{b:1})}grip(e,t,n=0,r=27){this.side(e,[[-58+n,t],[-16+n,t],[-20+n,t-14,8],[-31+n,t-34,8],[-46+n,t-90,5],[-86+n,t-82,7],[-73+n,t-40,14],[-66+n,t-14,6]],r,{b:7.5});for(let e of[-1,1])for(let i=0;i<6;i++)this.side(e1,[[-70+n-i*1.9,t-30-i*8],[-38+n-i*2.8,t-32-i*8],[-38.6+n-i*2.8,t-35-i*8],[-70.6+n-i*1.9,t-33-i*8]],1.4,{b:.3,x:e*(r/2-.2),r:.3});return this}holo(e,t){this.box(h_,e-34,e+36,t,t+9,25,0,1.5),this.side(h_,[[e-34,t+8],[e+6,t+8],[e+6,t+15],[e-8,t+19],[e-34,t+17]],27,{b:2}),this.front(h_,[[-19,t+8],[19,t+8],[19,t+42,7],[-19,t+42,7]],e+4,e+34,[[[-14.5,t+14],[14.5,t+14],[14.5,t+38],[-14.5,t+38]]],.8),this.pin(q,e-18,t+5,5,31);for(let n of[-6,6])this.pin(e1,e-34,t+13,2.6,4,n);return this}tele(e,t,n,r,i){let a=e-n/2,o=e+n/2;this.turn(h_,[[a,17],[a,20.5],[a+8,21.5],[a+n*.16,21],[a+n*.22,15.2],[o-n*.34,15.2],[o-n*.2,r],[o-2,r],[o,r-1],[o,r-3]],t,0,28),this.turn(e1,[[a-14,17.5],[a-14,19.5],[a+7,22.2],[a+7,19]],t,0,28),this.turn(s1,[[a+1,17.2],[a+2,.01]],t,0,24).turn(s1,[[o-7,.01],[o-5,r-2.4]],t,0,24);let s=a+n*.42;this.turn(h_,[[s-15,15],[s-13,18.5],[s+13,18.5],[s+15,15]],t,0,24),this.post(h_,s,0,t+14,t+33,10.5,20).post(q,s,0,t+33,t+35,9,20),this.pin(h_,s,t,10.5,19,24,20);for(let e of[a+n*.27,o-n*.4])this.turn(q,[[e-9,15],[e-9,18.6],[e+9,18.6],[e+9,15]],t,0,24),this.box(q,e-9,e+9,i,t-12,18,0,1),this.pin(i1,e,i+6,3.4,27);return this}hider(e,t,n,r=0,i=5){this.turn(q,[[e,.01],[e,n*.86],[e+6,n],[t-2,n],[t,n-1.4],[t,n*.55],[t-8,n*.5],[t-8,.01]],r);for(let a=0;a<i;a++){let o=a/i*Math.PI*2+.3,s=new ar(.0028,.0012,(t-e)*.52/1e3);s.translate(0,n/1e3,0),s.rotateZ(o),s.translate(0,r/1e3,u1(e+(t-e)*.6)),this.put(s,g_)}return this}done(){let e=lr(this.parts,!1),t=e.attributes.normal;for(let e=0;e<t.count;e++)Math.hypot(t.getX(e),t.getY(e),t.getZ(e))>.01||t.setXYZ(e,0,1,0);return e.computeBoundingSphere(),e}},d1=(e,t,n,r=[])=>{let i=new J().side(e,t,n,{b:3});for(let t of r)i.side(e,t,n+1.6,{b:.7,r:1});return i},f1=(e,t,n,r,i,a,o,s=9,c=1.2)=>e.front(t,[[-o/2+s,i,1],[o/2-s,i,1],[o/2,i+s,1],[o/2,a-s,1],[o/2-s,a,1],[-o/2+s,a,1],[-o/2,a-s,1],[-o/2,i+s,1]],n,r,[],c);function p1(e,t,n,r,i,a,o,s=21){e.box(g_,n+4,r-4,i+5,a-5,o-12),e.side(t,[[n,i,4],[r,i,6],[r,i+8],[n,i+8]],o-4,{b:3}).side(t,[[n,a-7],[r,a-7],[r,a,5],[n,a,3]],o-6,{b:3}),e.box(t,n,n+7,i,a,o).box(t,r-7,r,i,a,o-2);let c=(a-i)*.34;for(let l=n+9;l+12+c<r-3;l+=s)e.side(t,[[l,i+5],[l+12,i+5],[l+12+c,a-5],[l+c,a-5]],o,{b:2.4});return e}var m1=(e,t,n,r,i=0)=>{e.tube(q,t,t+n*11+6,r*.62,i);for(let a=0;a<n;a++)e.turn(q,[[t+3+a*11,r*.5],[t+3+a*11,r-1],[t+4+a*11,r],[t+8+a*11,r],[t+9+a*11,r-1],[t+9+a*11,r*.5]],i);return e},h1=(e,t,n,r,i)=>e.side(e1,[[t,r,4],[t-13,r-5,6],[t-13,n+6,6],[t,n,4]],i,{b:5}),g1=(e,t,n,r,i,a)=>e.side(g_,[[t,r],[n,r],[n+5,i],[t+5,i]],1.4,{x:a,b:.3}).side(i1,[[t+3,r+2],[n-1,r+2],[n+3,i-2],[t+7,i-2]],1.6,{x:a+.3,b:.4}),_1={ac5(){let e=new J;f1(e,n1,-72,130,-31,26,33),g1(e,40,88,-8,9,16.6),e.side(n1,[[26,-28],[94,-28],[107,-64,3],[42,-64,3]],28,{b:3}).trigger(n1,-30,-18,30,27).grip(__,-29,-2,27);for(let[t,n]of[[-56,-16],[4,-18],[112,-14],[112,12]])e.pin(q,t,n,3.4,34.5);e.side(q,[[-44,-14],[-26,-18],[-26,-23],[-44,-20]],38,{b:.8}).rail(h_,-62,122,25),p1(e,__,132,322,-25,23,41),e.turn(q,[[128,12],[140,12],[140,9],[400,8.6],[400,7.6],[432,7.6]]).side(q,[[330,-10],[352,-10],[346,12],[336,12]],17,{b:2.4}),m1(e,424,5,12.5),e.side(h_,[[300,24],[316,24],[312,40,2],[305,40,2]],5,{b:1}).box(c1,304.4,305.4,36,39.4,2.4,0,.2),e.side(h_,[[-70,22,5],[-70,-14,4],[-104,-22,8],[-262,-90,8],[-280,-88,5],[-280,18,6],[-262,24,6]],25,{b:5,holes:[[[-116,6],[-256,8],[-256,-66],[-126,-10]]]}),e.side(__,[[-112,25],[-244,27],[-244,33,4],[-120,31,4]],24,{b:3}),h1(e,-278,-92,22,33);let t=d1(n1,[[44,-50],[92,-50],[134,-178,4],[86,-188,4]],21,[[[62,-98],[110,-98],[112,-104],[64,-104]],[[72,-130],[120,-130],[122,-136],[74,-136]]]);return t.side(e1,[[82,-184],[136,-173],[139,-182],[84,-195]],26,{b:2}),{body:e,mag:t,bolt:new J().side(q,[[70,13],[86,13],[90,20],[74,20]],12,{x:-21,b:1.6}).ball(e1,80,-29,16.5,5.4),throw:.05,dot:new J().holo(32,31.4),scope:new J().tele(32,63,190,22,31.4),muzzle:[486,0],eject:[64,2,18],sight:57,lens:[56,57],l:[228,-30]}},ac7(){let e=new J;e.side(q,[[-84,10,6],[-84,-34,3],[138,-34,3],[138,12,3],[112,26,10],[-52,26,12]],34,{b:5}),e.side(q,[[-60,22],[104,22],[98,30,4],[-50,30,4]],15,{b:3}),g1(e,34,92,-4,12,17);for(let t of[-1,1])e.side(q,[[-74,-12],[22,-12],[16,-20],[-74,-20]],2.4,{x:t*17,b:1});for(let[t,n]of[[-66,-27],[-8,-26],[16,-26],[124,-26],[124,4]])e.pin(i1,t,n,2.8,35.4);e.side(q,[[-44,-2],[-26,-6],[-22,-16],[-40,-12]],39,{b:1}).trigger(q,-33,-18,36,27).side(r1,[[-60,-32,4],[-18,-32,4],[-26,-62,14],[-48,-118,8],[-88,-108,10],[-74,-62,16]],30,{b:9}),e.turn(q,[[136,11],[150,11],[150,9.4],[430,9.4],[430,8.2],[476,8.2]]).tube(q,138,356,9.4,-24),e.side(r1,[[142,12,5],[142,-34,8],[168,-44,10],[192,-36,10],[214,-46,10],[240,-37,10],[262,-46,10],[290,-38,8],[312,-34,8],[318,8,6]],43,{b:12}),e.side(r1,[[146,12,4],[306,11,4],[298,27,8],[156,29,8]],32,{b:9});for(let t=172;t<292;t+=20)e.side(g_,[[t,15],[t+11,15],[t+15,22],[t+4,22]],33,{b:.5});e.box(q,316,326,-36,14,36,0,1.5).side(q,[[346,-33],[366,-33],[372,10],[350,12]],19,{b:3}),e.side(q,[[420,6],[440,6],[436,24],[424,24]],13,{b:2}).turn(q,[[424,9],[424,11],[436,11],[436,9],[424,9]],34).post(q,430,0,25,34,1.3),e.side(q,[[-44,28],[-18,28],[-22,44,3],[-40,44,3]],21,{b:2,holes:[[[-34,34],[-27,34],[-28,40],[-33,40]]]}),e.turn(q,[[470,9],[474,12],[520,15.5],[530,15.5],[532,14],[532,7],[522,6],[522,.01]]);for(let t=0;t<6;t++){let n=t/6*6.283;e.box(g_,484,520,Math.sin(n)*13-1.8,Math.sin(n)*13+1.8,3.6,Math.cos(n)*13,.3)}e.side(r1,[[-82,8,6],[-82,-33,5],[-118,-40,14],[-150,-76,16],[-190,-88,12],[-300,-100,8],[-304,10,8],[-240,16,10],[-120,6,20]],37,{b:10,holes:[[[-128,-20],[-196,-26],[-210,-52],[-196,-66],[-166,-60],[-138,-38]]]}),h1(e,-300,-104,12,36);let t=d1(q,[[36,-28],[98,-28],[104,-110,3],[112,-110,3],[118,-194,4],[54,-198,4],[48,-112,3],[40,-112,3]],26,[[[42,-60],[102,-60],[102,-66],[42,-66]],[[52,-140],[114,-140],[115,-146],[52,-146]],[[54,-168],[116,-168],[117,-174],[54,-174]]]);return t.side(q,[[52,-194],[121,-190],[122,-199],[52,-205]],30,{b:1.6}),{body:e,mag:t,bolt:new J().side(q,[[72,13],[86,13],[88,20],[74,20]],16,{x:23,b:1.5}).ball(q,80,34,16.5,6),throw:.07,dot:new J().box(q,-10,66,28,34,20).holo(30,33),scope:new J().box(q,-10,66,28,34,20).tele(24,63,190,21,33),muzzle:[532,0],eject:[66,6,18],sight:59,lens:[54,59],l:[236,-44],r:[-50,-72]}},rf5(){let e=new J;e.side(r1,[[-86,2,6],[-60,-4,8],[150,-8],[420,-8,4],[424,-26,6],[300,-38,14],[150,-44,10],[34,-44,6],[-24,-44,8],[-62,-56,18],[-120,-74,24],[-352,-118,8],[-358,2,8],[-330,12,8],[-190,2,30]],40,{b:12}),f1(e,q,-78,150,-12,25,31),g1(e,40,88,-2,14,15.6),e.rail(q,-40,96,24).box(q,28,100,-56,-40,27,0,2).trigger(q,-42,-18,38,27),e.turn(q,[[148,13],[166,13],[176,10],[560,8.6],[560,7.6],[600,7.6]]),e.side(r1,[[158,0,4],[398,0,4],[392,18,7],[164,22,8]],32,{b:9});for(let t=186;t<380;t+=26)e.side(g_,[[t,6],[t+14,6],[t+18,14],[t+4,14]],33,{b:.5});for(let t of[398,256])e.side(q,[[t,-36+(t>300?9:-6)],[t+13,-36+(t>300?9:-6)],[t+13,20],[t,20]],42,{b:6});e.side(q,[[528,6],[552,6],[546,30,2],[536,30,2]],7,{b:1.4}).box(c1,535.4,536.4,25,29,2.4,0,.2),e.turn(q,[[592,8],[594,11],[640,11],[642,10],[642,6],[634,5.4],[634,.01]]);for(let t of[-1,1])for(let n of[602,618])e.side(g_,[[n,-5],[n+9,-5],[n+9,5],[n,5]],2,{x:t*10.4,b:.4,r:3});h1(e,-354,-122,4,36);for(let t of[-1,1])e.pin(i1,-30,-30,4,2,t*20).pin(i1,128,-26,4,2,t*20).pin(i1,-290,-56,5,2,t*18);return{body:e,mag:d1(q,[[34,-48],[94,-48],[98,-118,4],[40,-122,4]],22,[[[44,-66],[88,-66],[90,-108],[48,-110]]]),bolt:new J().pin(q,74,12,4.4,18,22).ball(q,74,32,12,6.4),throw:.055,dot:new J().holo(28,30.4),scope:new J().tele(30,63,210,23,30.4),muzzle:[642,0],eject:[64,6,17],sight:56,lens:[52,56],l:[250,-38],r:[-56,-52]}},dm7(){let e=new J;f1(e,n1,-120,176,-34,27,37,10),g1(e,44,104,-6,13,18.6),e.side(n1,[[28,-32],[112,-32],[116,-52,3],[30,-52,3]],32,{b:3}).trigger(n1,-33,-18,32,27).grip(r1,-32,-4,30),p1(e,n1,178,452,-30,25,46,25),e.turn(q,[[176,14],[470,13],[640,11.4],[640,10]],0,0,22),e.box(q,632,698,-13,13,34,0,3);for(let t of[642,660,678])e.box(g_,t,t+10,-8,8,35.4,0,.4);e.turn(g_,[[698.6,6.4],[698.8,.01]],0,0,14),e.box(h_,-196,-118,-18,14,24,0,4).side(n1,[[-168,26,8],[-168,-40,8],[-196,-70,14],[-316,-98,8],[-330,-96,5],[-330,24,6]],38,{b:8,holes:[[[-206,-6],[-300,-4],[-300,-66],[-224,-46]]]}),e.side(r1,[[-182,30,6],[-310,30,6],[-300,46,8],[-190,46,8]],34,{b:7});for(let t of[-206,-286])e.post(q,t,0,22,34,4.4);h1(e,-328,-100,28,38),e.tele(36,72,320,27,27).side(q,[[-30,26],[104,26],[96,35],[-22,35]],23,{b:2});let t=d1(q,[[36,-44],[106,-44],[111,-122,4],[44,-126,4]],27,[[[46,-60],[98,-60],[102,-112],[54,-114]]]);return t.side(e1,[[42,-122],[114,-118],[115,-128],[42,-133]],31,{b:2}),{body:e,mag:t,bolt:new J().side(q,[[118,14],[134,14],[138,21],[122,21]],12,{x:-23,b:1.6}).ball(e1,128,-31,17.5,6),throw:.05,muzzle:[700,0],eject:[78,4,20],sight:72,l:[316,-34],r:[-54,-80]}},sn8(){let e=new J;e.side(r1,[[392,-4,5],[390,-30,10],[330,-40,14],[150,-52,12],[44,-52,6],[-20,-50,8],[-34,-66,10],[-58,-120,10],[-92,-122,10],[-104,-92,16],[-160,-84,24],[-346,-116,8],[-352,10,10],[-318,18,10],[-196,14,20],[-120,-8,14],[-84,-10,5]],46,{b:12,holes:[[[-84,-28],[-150,-30],[-172,-48],[-152,-62],[-108,-60],[-84,-48]]]}),h1(e,-348,-122,12,42),e.side(r1,[[-196,20],[-322,24],[-316,40,9],[-204,36,9]],32,{b:8}),e.turn(q,[[-92,.01],[-92,14],[-86,18],[196,18],[200,15]],2).side(q,[[-84,-8],[196,-8],[196,5],[-84,5]],33,{b:2}),e.side(g_,[[58,-2],[140,-2],[146,14],[64,14]],11,{x:13,b:2}).side(q,[[-56,18],[176,18],[168,26],[-46,26]],22,{b:2}),e.turn(q,[[198,16],[250,14.4],[770,10.4],[770,9]],2,0,22),e.turn(q,[[762,10],[764,17],[774,17],[776,12.5],[808,12.5],[810,17],[822,17],[824,15],[824,7.4],[816,6.6],[816,.01]],2,0,22);for(let t of[782,795])for(let n of[-1,1])e.side(g_,[[t,-4],[t+7,-4],[t+7,8],[t,8]],2,{x:n*11.8,b:.4,r:3});for(let t=176;t<350;t+=29)for(let n of[-1,1])e.side(g_,[[t,-26],[t+13,-26],[t+19,-15],[t+6,-15]],1.4,{x:n*22.6,b:.3,r:3});e.trigger(q,-49,-14,40,28).tele(44,68,350,29,25),e.side(q,[[330,-38],[366,-32],[366,-44],[330,-50]],32,{b:2});for(let t of[-15,15])e.tube(h_,176,346,4.8,-56,t,12).ball(e1,172,t,-56,8);return{body:e,mag:d1(q,[[62,-48],[150,-48],[152,-88,5],[68,-92,5]],28,[[[72,-60],[142,-60],[143,-66],[72,-66]]]),bolt:new J().turn(i1,[[-132,.01],[-132,9],[-124,12.5],[-94,12.5],[-94,.01]],2).pin(q,-64,-4,5,28,25).pin(q,-70,-16,4.4,14,42).ball(r1,-72,52,-22,10.5),throw:.085,muzzle:[824,2],eject:[102,8,20],sight:68,l:[270,-36],r:[-58,-84]}},sm9(){let e=new J;e.turn(n1,[[-104,.01],[-104,17],[-98,20],[150,20],[152,17]],2,0,20).turn(q,[[-112,.01],[-112,14],[-104,14],[-104,17]],2,0,20),e.side(n1,[[-92,-8],[118,-8],[112,-32,4],[40,-34],[-84,-34,5]],29,{b:4}),g1(e,44,90,-2,14,19.4),e.trigger(n1,-32,-18,32,26).grip(__,-31,-4,26),e.turn(q,[[150,15.5],[152,17],[312,17],[316,14],[316,6]],2,0,20).turn(q,[[312,7.2],[346,7.2],[348,6],[342,5],[342,.01]],2);for(let t=0;t<6;t++){let n=t/6*6.283+.26;for(let t=166;t<300;t+=28)e.box(g_,t,t+17,2+Math.sin(n)*16-2.6,2+Math.sin(n)*16+2.6,5.2,Math.cos(n)*16,.4)}e.side(r1,[[206,-12,4],[246,-12,4],[244,-40,10],[238,-92,12],[212,-92,12],[208,-40,10]],27,{b:11}),e.side(q,[[296,18],[312,18],[308,36,2],[301,36,2]],6,{b:1.2}).side(q,[[-78,21],[-52,21],[-56,34,3],[-74,34,3]],18,{b:2}).rail(q,-34,60,20.6);for(let t of[6,-26])for(let n of[-12])e.tube(q,-286,-100,3.8,t,n,10).tube(q,-286,-100,3.8,t,-n,10);e.side(q,[[-280,12,4],[-292,10,4],[-292,-60,6],[-280,-62,4]],34,{b:3.5});let t=d1(q,[[62,-26],[100,-26],[106,-186,3],[68,-190,3]],20,[[[70,-52],[94,-52],[98,-170],[76,-172]]]);return t.side(q,[[66,-186],[109,-182],[110,-190],[66,-196]],24,{b:1.4}),{body:e,mag:t,bolt:new J().pin(q,118,16,4,20,-20).ball(e1,118,-31,16,5.6),throw:.05,dot:new J().holo(14,27),scope:new J().tele(14,58,170,20,27),muzzle:[348,2],eject:[70,6,20],sight:53,lens:[38,53],l:[226,-60]}},sl9(){let e=new J;e.side(__,[[-262,28,8],[-268,-46,10],[-240,-64,10],[-170,-56,8],[-110,-48,8],[-84,-40,8],[100,-34,8],[150,-22,8],[156,18,6],[130,30,8]],43,{b:9});for(let t of[-1,1]){e.side(g_,[[-250,-14,4],[-196,-14,4],[-186,6,4],[-250,6,4]],1.6,{x:t*21,b:.5});for(let n=24;n<130;n+=21)e.side(n1,[[n,-16],[n+11,-16],[n+19,8],[n+8,8]],1.8,{x:t*21.2,b:.6})}e.side(g_,[[-150,0],[-98,0],[-92,15],[-146,15]],1.6,{x:21.2,b:.4}),e.trigger(__,-36,-20,34,28).grip(__,-36,0,28),e.side(__,[[88,-32,6],[128,-28,6],[112,-76,12],[84,-80,12]],30,{b:11}),e.side(n1,[[-92,27],[-72,27],[-52,52],[66,52],[86,27],[106,27],[78,64,8],[-66,64,8]],20,{b:3}).rail(h_,-48,60,63),e.turn(q,[[154,10],[186,10],[186,7.6],[204,7.6]]),m1(e,196,3,12),h1(e,-262,-62,26,42);let t=d1(a1,[[-150,-40],[-108,-40],[-114,-214,4],[-158,-210,4]],24,[[[-152,-74],[-110,-74],[-110,-79],[-152,-79]],[[-154,-120],[-112,-120],[-112,-125],[-154,-125]],[[-156,-166],[-113,-166],[-113,-171],[-156,-171]]]);return t.side(e1,[[-162,-206],[-110,-211],[-110,-221],[-162,-216]],28,{b:2}),{body:e,mag:t,bolt:new J().side(q,[[100,26],[114,26],[112,36,3],[102,36,3]],15,{b:2}),throw:.045,dot:new J().holo(4,69.4),scope:new J().tele(4,100,160,20,69.4),muzzle:[235,0],eject:[-122,6,22],sight:95,lens:[28,95],l:[102,-52]}},sg12(){let e=new J;e.side(q,[[-70,14,10],[-70,-30,5],[60,-33],[140,-33,4],[146,22,5],[-36,27,12]],34,{b:7}),g1(e,46,122,-10,13,16.6);for(let[t,n]of[[-36,-22],[40,-24]])e.pin(i1,t,n,3,35);e.turn(q,[[142,15],[160,14],[560,11.6],[560,13],[572,13],[574,11],[574,9.2],[568,9],[568,.01]],8,0,22),e.turn(q,[[142,13],[470,13],[470,15.4],[500,15.4],[506,12],[506,.01]],-21,0,22),e.side(q,[[462,-38],[480,-38],[484,22],[466,22]],15,{b:3}).side(q,[[548,18],[562,18],[558,31,2],[552,31,2]],5,{b:1}).ball(o1,555,0,32,3),e.side(q,[[-30,27],[130,24],[130,29],[-30,32]],11,{b:1}).box(q,-28,-14,30,38,17).box(g_,-29,-13,33,39,5),e.trigger(q,-32,-20,40,30),e.side(r1,[[-66,10,6],[-68,-28,6],[-108,-48,16],[-134,-72,14],[-176,-72,20],[-330,-108,8],[-338,2,10],[-316,10,8],[-160,0,30]],40,{b:12}),h1(e,-334,-112,4,37);let t=new J().turn(r1,[[222,13],[222,20],[232,26],[256,26],[262,22],[276,22],[282,26],[306,26],[312,22],[326,22],[332,26],[352,26],[362,20],[362,13]],-21,0,22);for(let e of[-11,11])t.side(i1,[[112,-22],[226,-22],[226,-16],[112,-16]],2.4,{x:e,b:.5});return{body:e,pump:t,muzzle:[574,8],eject:[84,4,20],sight:35,l:[292,-42],r:[-84,-40]}},pt9(){let e=new J;e.side(n1,[[-88,-14,5],[118,-14,2],[112,-30,4],[58,-33,6],[42,-34],[37,-58,8],[26,-64,6],[-4,-64,10],[-14,-44,6],[-22,-48,6],[-40,-124,5],[-88,-118,6],[-74,-56,16],[-98,-30,8]],27,{b:5,holes:[[[-8,-36],[35,-36],[31,-56],[23,-59.6],[-1,-59.6],[-8,-48]]]});for(let t of[-1,1])e.side(r1,[[-78,-44,6],[-30,-46,5],[-46,-116,4],[-82,-112,4],[-70,-66,12]],5,{x:t*13.4,b:2}).pin(o1,-58,-80,3,2,t*16.2);e.side(q,[[2,-34],[10,-34],[6,-44,4],[9,-55],[4,-55],[0,-44,4]],7,{b:1}).side(q,[[-98,-12],[-86,-12],[-90,10,3],[-104,14,3],[-106,6,2]],8,{b:1.5}),e.tube(q,40,128,6.4,0).turn(g_,[[124,.01],[128.6,4.6]],0,0,14);let t=new J().side(q,[[-92,-13],[122,-13,2],[116,13,4],[-86,13,4]],27,{b:4});for(let e of[-1,1]){for(let n=-80;n<-44;n+=7)t.side(g_,[[n,-9],[n+3,-9],[n+9,8],[n+6,8]],1.2,{x:e*13.4,b:.2,r:.3});for(let n=62;n<104;n+=13)t.side(g_,[[n,-6],[n+5,-6],[n+9,5],[n+4,5]],1.2,{x:e*13.4,b:.2,r:1})}return t.side(g_,[[-2,-1],[36,-1],[40,11],[2,11]],9,{x:9.6,b:1.5}).side(q,[[-80,12],[-66,12],[-68,21],[-78,21]],18,{b:1}).box(g_,-81,-65,17,22,4).side(q,[[100,12],[108,12],[106,20],[102,20]],4,{b:.8}).box(c1,99.4,100.6,16,19,2.2,0,.2),{body:e,mag:new J().side(q,[[-82,-56],[-36,-56],[-46,-122],[-86,-116]],18,{b:2}).side(e1,[[-40,-122],[-90,-116],[-92,-126],[-42,-133]],26,{b:2.5}),bolt:t,throw:.036,muzzle:[129,0],eject:[18,10,12],sight:22,l:[-28,-70],r:[-48,-72]}},lm5(){let e=new J;f1(e,n1,-96,176,-36,30,40,10),g1(e,50,104,-8,10,20),e.side(n1,[[24,-34],[102,-34],[106,-58,3],[28,-58,3]],36,{b:3}).trigger(n1,-35,-18,28,27).grip(__,-34,-4,29);for(let[t,n]of[[-78,-20],[-78,14],[150,-22],[150,16]])e.pin(q,t,n,4,41.4);e.rail(h_,-84,60,29),e.turn(q,[[174,17],[190,17],[190,13.4],[520,12.4],[520,10.6],[566,10.6]],0,0,22),p1(e,n1,178,380,-30,18,48,24),e.tube(q,380,470,7,-21).side(q,[[456,-28],[484,-28],[478,14],[462,14]],22,{b:3}),m1(e,556,5,15),e.side(q,[[430,10],[446,10],[442,34,2],[433,34,2]],6,{b:1.2}),e.pin(q,146,30,4,34,-14).tube(r1,96,176,9.4,38,-34,14).side(q,[[140,20],[152,20],[152,42],[140,42]],5,{x:-27,b:1.4});for(let t of[-13,13])e.tube(h_,250,452,5,-42,t,12).side(e1,[[236,-36,4],[256,-36,4],[256,-52,5],[236,-52,5]],13,{x:t,b:4});e.box(q,440,462,-50,-28,38,0,3),e.side(n1,[[-94,26,6],[-94,-34,5],[-126,-46,12],[-276,-94,8],[-298,-92,5],[-298,24,6]],36,{b:7,holes:[[[-140,2],[-272,4],[-272,-62],[-150,-28]]]}),h1(e,-296,-98,28,40);let t=new J().pin(n1,66,-114,62,58,0,28).pin(q,66,-114,50,61,0,28).pin(n1,66,-114,40,63,0,28).pin(q,66,-114,9,66,0,14).side(n1,[[38,-46],[94,-46],[98,-74],[34,-74]],27,{b:2});for(let e=0;e<8;e++)t.pin(g_,66+Math.cos(e*.785)*28,-114+Math.sin(e*.785)*28,4.6,64.4,0,8);return{body:e,mag:t,bolt:new J().side(q,[[108,-4],[124,-4],[128,5],[112,5]],13,{x:26,b:1.6}).ball(e1,118,35,.5,6.4),throw:.06,dot:new J().holo(-12,35.4),scope:new J().tele(-10,67,190,22,35.4),muzzle:[617,0],eject:[76,0,22],sight:61,lens:[12,61],l:[286,-40]}},hm7(){let e=new J;e.side(n1,[[-110,36,6],[-110,-40,6],[150,-40,4],[190,-30,6],[190,36,6]],54,{b:5}),e.side(q,[[-60,34],[150,34],[140,50,6],[-50,50,6]],44,{b:5});for(let[t,n]of[[-94,-26],[-94,22],[170,-16],[170,24],[40,-30]])e.pin(i1,t,n,4.6,56);e.side(g_,[[36,-6],[112,-6],[116,14],[40,14]],1.6,{x:27,b:.4}).trigger(q,-39,-20,34,30).grip(r1,-38,-2,32),e.turn(q,[[188,22],[196,25],[470,25],[476,21],[476,13]],0,0,24);for(let t=0;t<8;t++){let n=t/8*6.283;for(let r=214;r<456;r+=34)e.pin(g_,r+t%2*17,Math.sin(n)*24,6,6,Math.cos(n)*24,10)}e.turn(q,[[470,13],[610,12],[610,17],[618,21],[660,25],[666,23],[666,9],[656,8],[656,.01]],0,0,22),e.side(q,[[440,24],[458,24],[454,48,2],[444,48,2]],8,{b:1.4}).side(q,[[-44,50],[-22,50],[-26,68,3],[-40,68,3]],26,{b:2,holes:[[[-37,56],[-28,56],[-29,63],[-36,63]]]}),e.tube(r1,60,150,11,50,-44,14);for(let t of[66,138])e.box(q,t,t+9,43,51,30,-30,1.4);for(let t of[-1,1])e.tube(h_,236,470,7,-48,t*19,12).side(e1,[[218,-38,5],[246,-38,5],[246,-60,6],[218,-60,6]],18,{x:t*19,b:5});e.box(q,452,480,-58,-20,52,0,4),e.box(q,-196,-108,-16,18,28,0,4).side(r1,[[-190,24,8],[-190,-40,10],[-226,-70,14],[-312,-92,8],[-316,22,8]],42,{b:11}),h1(e,-312,-96,26,44);let t=new J().box(t1,0,132,-140,-44,78,-42,3).box(t1,-3,135,-56,-46,82,-42,2).side(q,[[56,-140],[76,-140],[76,-40],[56,-40]],3,{x:-83,b:.6});for(let e=0;e<7;e++)t.tube(o1,30,92,5.4,-40+e*5.2,-46+e*3.4-e*e*.3,8).turn(q,[[92,4],[104,2.6],[112,.4]],-40+e*5.2,-46+e*3.4-e*e*.3,8);return{body:e,mag:t,bolt:new J().pin(q,128,4,5.4,26,36).ball(e1,128,52,4,8),throw:.08,dot:new J().holo(16,50),scope:new J().tele(16,82,190,23,50),muzzle:[668,0],eject:[78,2,28],sight:76,lens:[40,76],l:[330,-44],r:[-54,-86]}}},e0=new Map;function t0(e){let t=e0.get(e);if(t)return t;let n=_1[e](),r=(e,t,n=0)=>new F(n/1e3,t/1e3,u1(e)),i=(e,t)=>[t,e[1]/1e3,u1(e[0])],a={body:n.body.done(),mag:n.mag?.done()??null,bolt:n.bolt?.done()??null,pump:n.pump?.done()??null,dot:n.dot?.done()??null,scope:n.scope?.done()??null,boltThrow:n.throw??.04,muzzle:r(n.muzzle[0],n.muzzle[1]),eject:r(n.eject[0],n.eject[1],n.eject[2]),sight:n.sight/1e3,lens:n.lens?r(n.lens[0],n.lens[1]):null,l:i(n.l,-.02),r:i(n.r??[-50,-78],.008)};return e0.set(e,a),a}var n0=new Map,r0=Object.fromEntries(ua.map(e=>[e,{get l(){return t0(e).l},get r(){return t0(e).r}}]));function i0(e){let t=e.attributes.normal;for(let e=0;e<t.count;e++)Math.hypot(t.getX(e),t.getY(e),t.getZ(e))>.01||t.setXYZ(e,0,1,0)}var a0=.17;function o0(e,t,n){let r=[],i=(e,t,n,i,a,o,s,c=0)=>{c&&e.rotateX(c),e.translate(t,n,i);let l=e.index?e.toNonIndexed():e,u=l.attributes.position.count,d=new B;d.setAttribute(`position`,l.attributes.position),d.setAttribute(`normal`,l.attributes.normal),d.setAttribute(`color`,new mr(new Float32Array(u*3).map((e,t)=>a[t%3]),3)),d.setAttribute(`aPbr`,new mr(new Float32Array(u*2).map((e,t)=>t%2?s:o),2)),r.push(d)},a=Math.PI/2,o=[.018,.019,.021],s=e===`sn8`||e===`dm7`?1.2:e===`sm9`||e===`sl9`?.86:1,c=n.z+.03;if(t&la.supp){i(new R(.0185*s,.0185*s,a0,20),0,n.y,c-a0/2,o,.62,.35,a);for(let e of[.012,.03,.158])i(new R(.0198*s,.0198*s,.007,20),0,n.y,c-e,[.03,.031,.034],.45,.6,a);i(new R(.0085,.0085,.004,14),0,n.y,c-a0-.001,[.002,.002,.002],1,0,a)}if(t&la.comp){i(new R(.0155*s,.0155*s,.068,16),0,n.y,c-.034,[.045,.047,.05],.4,.8,a);for(let e of[.016,.034,.052])i(new ar(.0325*s,.012,.008),0,n.y,c-e,[.004,.004,.004],.9,0)}if(t&la.grip){let[,t,n]=r0[e].l;i(new ar(.026,.014,.06),0,t+.016,n+.075,o,.6,.3),i(new R(.0145,.0165,.078,14),0,t-.028,n+.075,[.026,.027,.028],.85,.05,.12),i(new R(.0175,.0175,.008,14),0,t-.068,n+.07,o,.7,.1,.12)}if(!r.length)return null;let l=lr(r,!1);return i0(l),l}function s0(e,t,n){return n.copy(t0(e).muzzle),t&la.supp&&(n.z-=.14),n}var c0=new Map;function l0(e,t){let n=`${e}:${t&~la.emag}`,r=c0.get(n);return r===void 0&&c0.set(n,r=o0(e,t,t0(e).muzzle)),r}function u0(e){let t=n0.get(e);return t||n0.set(e,t=function(e){let t=t0(e),n=lr([t.body,t.mag,t.bolt,t.pump,t.dot].filter(Boolean),!1);return n.computeBoundingSphere(),n}(e)),t}function d0(){return new _t({vertexColors:!0,roughness:.5,metalness:.5})}var f0={gold_engraved:{c:[.52,.33,.09],r:.3,m:.95},police_blue:{c:[.022,.05,.13],r:.42,m:.5},desert_tan:{c:[.235,.175,.105],r:.62,m:.15},tiger_camo:{c:[.36,.14,.022],r:.56,m:.15,s:[.012,.011,.01]},crimson_carbon:{c:[.15,.009,.012],r:.36,m:.35,s:[.016,.016,.018]},arctic_wolf:{c:[.55,.58,.6],r:.5,m:.15,s:[.2,.23,.26]},emerald_cyber:{c:[.008,.13,.066],r:.32,m:.6},dragon_obsidian:{c:[.03,.006,.012],r:.22,m:.8,s:[.15,.02,.012]},bone:{c:[.5,.45,.33],r:.58,m:.04,s:[.11,.08,.05]},toxic:{c:[.012,.018,.01],r:.34,m:.55,s:[.05,.16,.01],g:[.16,.85,.05]},ember:{c:[.013,.008,.007],r:.48,m:.45,s:[.16,.03,.006],g:[1.5,.26,.03]},candy:{c:[.72,.68,.6],r:.26,m:.05,s:[.4,.008,.006],wound:!0}};function p0(e,t=`standard`){let n=f0[t],r=e.onBeforeCompile;e.onBeforeCompile=(t,i)=>{r.call(e,t,i),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 aPbr; varying vec2 vPbr;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vPbr = aPbr;`),t.uniforms.uSkin={value:new ge(...n?.c??[0,0,0],+!!n)},t.uniforms.uSkin2={value:new ge(...n?.s??[0,0,0],+!!n?.s)},t.uniforms.uGlow={value:new F(...n?.g??[0,0,0])},t.uniforms.uSkinP={value:new F(n?.r??.5,n?.m??.5,+!!n?.wound)},t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vOp;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vOp = position;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vPbr; varying vec3 vOp; uniform vec4 uSkin, uSkin2; uniform vec3 uSkinP; uniform vec3 uGlow; float gPaint, gVein;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        gPaint = uSkin.w * step(0.34, vPbr.x) * step(max(vColor.r, vColor.g), 0.27);
        float gW = sin(vOp.z * 62.0 + sin(vOp.y * 34.0) * 1.9 + vOp.x * 20.0);
        if (uSkinP.z > 0.5) gW = sin((vOp.z + vOp.y * 0.85) * 88.0) + 0.40;
        // veins are thin and branch, stripes are broad
        float gB = abs(gW * 0.6 + sin(vOp.z * 117.0 - vOp.y * 71.0) * 0.4);
        gVein = uGlow.r + uGlow.g > 0.0 ? 1.0 - smoothstep(0.03, 0.13, gB) : 0.0;
        vec3 gSk = mix(uSkin.rgb, uSkin2.rgb, (uGlow.r + uGlow.g > 0.0 ? gVein : smoothstep(0.30, 0.42, gW)) * uSkin2.w);
        diffuseColor.rgb = mix(diffuseColor.rgb, gSk, gPaint);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += uGlow * gVein * gPaint;`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = clamp(mix(vPbr.x, uSkinP.x, gPaint), 0.18, 1.0);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = mix(vPbr.y * 0.85, uSkinP.y, gPaint);`)},e.customProgramCacheKey=()=>`br-gun3`}var m0=an.clamp,h0=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Y=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],g0=[.52,.17,.03],_0=[.045,.16,.19],ev=[.29,.21,.1],tv=[.022,.023,.025],nv=[.12,.05,.02],rv=[.37,.29,.1],iv=[.36,.2,.075],av=[.11,.118,.125],ov=[.17,.065,.025],sv=[.62,.62,.62],cv=[.6,.62,.5],lv=(e,t,n,r,i,a,o,s=0,c=0)=>{let l=e*t>.012?new ar(e,t,n,3,3,2):new ar(e,t,n),u=l.attributes.position,d=new Float32Array(u.count*3);for(let n=0;n<u.count;n++){let r=u.getX(n)/(e/2),i=u.getY(n)/(t/2);u.setX(n,u.getX(n)*(1-.05*i*i)),u.setZ(n,u.getZ(n)*(1-.18*r*r*i*i)),d.set(Y(o,.78+.22*(i*.5+.5)),n*3)}return l.setAttribute(`color`,new mr(d,3)),s&&l.rotateX(s),c&&l.rotateZ(c),l.translate(r,i,a),l.computeVertexNormals(),l},uv=(e,t)=>{let n=e.attributes.position,r=new Float32Array(n.count*3);for(let e=0;e<n.count;e++)r.set(t(n.getX(e),n.getY(e),n.getZ(e)),e*3);return e.setAttribute(`color`,new mr(r,3)),e},dv=(e,t,n,r,i=7)=>{let a=new R(n,n,e.distanceTo(t),i,1);return a.applyQuaternion(new ht().setFromUnitVectors(new F(0,1,0),t.clone().sub(e).normalize())),a.translate((e.x+t.x)/2,(e.y+t.y)/2,(e.z+t.z)/2),uv(a,()=>r)},fv=(e,t,n)=>new F(e,t,n);function pv(e){let t=lr(e.map(e=>e.index?e.toNonIndexed():e).map(e=>{for(let t of Object.keys(e.attributes))[`position`,`color`,`normal`].includes(t)||e.deleteAttribute(t);return e}),!1);return t.computeBoundingSphere(),t}function mv(e,t,n,r,i=!1){let a=[],o=[],s=[];for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)a.push(...n(t,i)),o.push(...r(t,i));for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,a=[r,r+e+1,r+1,r+1,r+e+1,r+e+2];s.push(...i?a.reverse():a)}let l=new B;return l.setAttribute(`position`,new c(a,3)),l.setAttribute(`color`,new c(o,3)),l.setIndex(s),l.computeVertexNormals(),l}var hv=.182,gv=.138;function _v(e,t){let n=e=>(t,n)=>{let r=t/28*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=1/(Math.abs(i)**2.5+Math.abs(a)**2.5)**.4,s=Math.abs(i)**2.2,c=-.18+(.185-.17*s+.18)*(n/9),l=e?-.012:0,u=1-.1*Math.max(0,c/.185)*(1-s);return[i*o*(hv+l)*u,c,a*o*(gv+l)]},r=n=>(r,i)=>Y(t&&(i===3||i===4)?t:e,n*(.8+i/9*.2)*(i===0||i===9?.65:1)),i=[mv(28,9,n(!1),r(1)),mv(28,9,n(!0),r(.4),!0)];for(let t of[-.105,.105])i.push(lv(.055,.02,.15,t,.2,.055,Y(e,.8),.42),lv(.055,.02,.15,t,.2,-.062,Y(e,.8),-.42));return i}function ey(e){let t=.15000000000000002,n=-.165;if(e===1||e===0){let r=e?g0:sv,i=_v(r,e?cv:Y(sv,1.35));for(let e of[-.082,.082])i.push(lv(.1,.09,.02,e,-.105,t,Y(r,.86)),lv(.104,.03,.024,e,-.062,.15200000000000002,Y(r,.72))),i.push(lv(.085,.07,.016,e,.055,.138,Y(r,.88)),lv(.09,.022,.02,e,.092,.138,Y(r,.72)));return i.push(lv(.008,.34,.008,0,0,t,tv)),i.push(lv(.009,.06,.009,.06,.085,.15400000000000003,e?[.02,.09,.4]:tv),lv(.009,.06,.009,.074,.083,.15400000000000003,e?[.4,.3,.03]:tv)),i.push(lv(.022,.13,.012,-.148,-.1,.085,e?[.45,.34,.05]:Y(sv,.7)),lv(.27,.27,.035,0,0,n,Y(r,.92)),lv(.2,.06,.008,0,-.01,-.185,e?cv:Y(sv,1.35))),pv(i)}if(e===2){let e=_v([.05,.055,.045]);for(let[t,r]of[[.15600000000000003,1],[n,-1]]){for(let n=0;n<9;n++){let i=(n-4)*.031,a=.3-Math.abs(n-4)*.012,o=Math.abs(n-4)**2*.0016,s=h0(rv,[.3,.27,.12],n*7%4/4);e.push(dv(fv(i,-.02-a/2,t-r*o),fv(i,-.02+a/2,t-r*o),.0165,s,8));for(let a of[-.1,.03])e.push(uv(new R(.0185,.0185,.009,8).translate(i,a+n*5%3*.018,t-r*o),()=>Y(s,.6)))}for(let n of[-.125,-.02,.085])e.push(lv(.285,.014,.008,0,n,t+r*.016,[.24,.17,.09]),lv(.285,.006,.01,0,n+.001,t+r*.017,[.1,.07,.035]))}return pv(e)}let r=_v(tv);for(let[e,t]of[[.15400000000000003,1],[-.153,-1]]){for(let n=0;n<5;n++){let i=-.14+n*.066,a=[.27,.3,.31,.3,.24][n];r.push(mv(10,2,(n,r)=>{let o=n/10-.5;return[o*a*t,i-.036+r*.036,e+t*(.02-o*o*.13+(r===1?.004:0))]},(e,t)=>h0(Y(av,.8+t/2*.3),ov,m0((e*13+n*7+t*5)%9/9-.55,0,.45)),t>0)),r.push(lv(a*.94,.006,.02,0,i-.036,e+t*.006,Y(av,.5)));for(let n of[-.36,.36])r.push(uv(new R(.009,.009,.01,6).rotateX(Math.PI/2).translate(a*n,i,e+t*.012),()=>[.24,.245,.25]))}for(let n of[-.06,.06])r.push(lv(.026,.33,.006,n,-.01,e+t*.024,nv))}return pv(r)}function ty(e,t){let[n,r,i,a]=t.r??[.14,.146,.158,.166],o=t.N??36,s=t.M??9,c=e=>(c,l)=>{let u=c/o*Math.PI*2,d=Math.sin(u),f=Math.abs(Math.cos(u))**3,p=Math.acos(m0(t.low(d,f)/r,-.95,.95))*(l/s),m=Math.sin(p),h=(t.rib?.(u)??0)*m;return[Math.cos(u)*m*(n-e+h),Math.cos(p)*(r-e+h*.4),d*m*((d>0?i:a)-e+h)]},l=(t,n)=>e(t/o*Math.PI*2,n/s);return o<20?[mv(o,s,c(0),l,!0)]:[mv(o,s,c(0),l,!0),mv(o,s,c(.01),()=>tv)]}var ny=e=>[-1,1].flatMap(t=>[[.055,.07],[-.07,.035]].map(([n,r])=>dv(fv(t*.118,.01,n),fv(t*.05,-.12,r),.0045,e,5)));function ry(e,t){let[n,r]=t===1?[16,4]:[8,2],i=(e,t,r,i,a)=>mv(n,1,(e,o)=>{let s=e/n*Math.PI*2,c=Math.sin(s);return[Math.cos(s)*(i+r(c)*o),t-r(c)*o*.22,c*(a+r(c)*o)]},()=>e,!0);if(e===1)return pv([...ty((e,t)=>Math.abs(Math.cos(e)*Math.sin(t*1.9))<.1?[.55,.45,.4]:[.42,.045,.03],{r:[.147,.152,.163,.172],low:(e,t)=>(e>0?.035*e:.1*e)*(1-t)-.075*t,N:n,M:r}),i([.3,.032,.022],.047,e=>.062*Math.max(0,e),.139,.155)]);if(e===3)return pv(ty((e,t)=>h0(Y(av,.9+.25*(1-t)),ov,m0(Math.sin(e*5+t*7)*.4,0,.4)),{r:[.15,.158,.168,.176],low:(e,t)=>(e>0?.02*e:.085*e)*(1-t)-.05*t,N:n,M:r}));let a=e?[.62,.36,.025]:[.8,.8,.8];return pv([...ty((e,t)=>Y(a,.86+.14*(1-t)),{r:[.142,.158,.16,.166],low:()=>.022,N:n,M:r}),i(Y(a,.9),.024,e=>.018+.05*Math.max(0,e)**1.6,.139,.16)])}function iy(e){if(e===1){let e=ty(()=>[.42,.045,.03],{r:[.147,.152,.163,.172],low:(e,t)=>(e>0?.035*e:.1*e)*(1-t)-.075*t});e.push(mv(4,18,(e,t)=>{let n=-1.75+t/18*3.05,r=(e/4-.5)*.044,i=Math.sqrt(1-(r/.147)**2)+.009;return[r,Math.cos(n)*.152*i,Math.sin(n)*(n>0?.163:.172)*i]},()=>[.62,.6,.55]));let t=e=>(t,n)=>{let r=t/14,i=.42+r*(Math.PI-.84),a=.062*Math.sin(r*Math.PI)**.55*(n/3);return[Math.cos(i)*(.141+a*.7),.047-e-a*.22-n/3*.004*(1-Math.sin(i)),Math.sin(i)*(.156+a)]};e.push(mv(14,3,t(0),()=>[.3,.032,.022],!0),mv(14,3,t(.005),()=>[.05,.02,.018]));for(let t of[-1,1])e.push(uv(new R(.016,.016,.012,10).rotateZ(Math.PI/2).translate(t*.139,.045,.062),()=>[.3,.3,.3]));return pv([...e,...ny(tv)])}if(e===2||e===0){let t=e?[.62,.36,.025]:[.8,.8,.8],n=ty((e,n)=>Y(t,.86+.14*(1-n)),{r:[.142,.158,.16,.166],low:()=>.022,rib:e=>0*e});for(let e of[-.034,0,.034])n.push(mv(2,14,(t,n)=>{let r=-1.3+n/14*2.6,i=e+(t-1)*.0095,a=Math.sqrt(1-(i/.142)**2),o=t===1?.0065*Math.min(1,7*(1-Math.abs(n/7-1))):-.001;return[i,Math.cos(r)*(.158*a+o),Math.sin(r)*((r>0?.16:.166)*a+o)]},()=>Y(t,1.05)));return n.push(mv(36,2,(e,t)=>{let n=e/36*Math.PI*2,r=Math.sin(n),i=(.018+.05*Math.max(0,r)**1.6)*(t/2);return[Math.cos(n)*(.139+i),.024-i*.22,r*((r>0?.157:.163)+i)]},()=>Y(t,.9),!0),mv(36,1,(e,t)=>{let n=e/36*Math.PI*2,r=Math.sin(n),i=(.018+.05*Math.max(0,r)**1.6)*t;return[Math.cos(n)*(.137+i),.019-i*.22,r*((r>0?.155:.161)+i)]},()=>Y(t,.4))),pv([...n,...ny(tv)])}let t=ty((e,t)=>h0(Y(av,.85+.25*(1-t)),ov,m0(Math.sin(e*5+t*7)*.4+(t>.85?.25:0),0,.5)),{r:[.15,.158,.168,.176],low:(e,t)=>(e>0?.02*e:.085*e)*(1-t)-.05*t,N:8,M:3});t[0]=(()=>{let e=t[0].toNonIndexed();return e.computeVertexNormals(),e})();for(let e=0;e<8;e++){let n=e/8*Math.PI*2,r=Math.sin(n);for(let e=0;e<5;e++){let i=.12+e/5*1.25,a=.12+(e+1)/5*1.25,o=e=>fv(Math.cos(n)*Math.sin(e)*.15,Math.cos(e)*.158,r*Math.sin(e)*(r>0?.168:.176));t.push(dv(o(i),o(a),.0036,[.2,.205,.21],5))}}t.push(lv(.17,.05,.008,0,.055,.166,Y(av,1.2),-.3));for(let e of[-.07,.07])t.push(uv(new R(.008,.008,.01,6).rotateX(Math.PI/2-.3).translate(e,.055,.172),()=>[.26,.265,.27]));return pv([...t,...ny(nv)])}var ay=(e,t,n,r,i,a,o,s=.09,c=0)=>{let l=Math.min(e,t)>.12?new ar(e,t,n,6,6,3):new ar(e,t,n,2,2,1),u=l.attributes.position,d=new Float32Array(u.count*3);for(let l=0;l<u.count;l++){let f=u.getX(l)/(e/2),p=u.getY(l)/(t/2),m=u.getZ(l)/(n/2),h=(1-s*(f*f*p*p+p*p*m*m+f*f*m*m))*(1+c*(1-p)*.5-c*.4),g=1+.025*Math.sin(p*9+f*3)*(1-p*p);u.setXYZ(l,u.getX(l)*h*g+r,u.getY(l)*(1-s*f*f*.4)+i,u.getZ(l)*h*g+a),d.set(Y(o,.72+.28*(p*.5+.5)),l*3)}return l.setAttribute(`color`,new mr(d,3)),l.computeVertexNormals(),l};function oy(e,t=!0){if(e===1)return pv([ay(.34,.3,.13,0,-.06,0,ev,.13,.22),ay(.33,.15,.02,0,.02,-.072,Y(ev,.9),.05),...[[.3,.03,.03],[.55,.45,.25],[.04,.07,.2],[.55,.45,.25],[.3,.03,.03]].map((e,t)=>ay(.332,.014,.012,0,.055-t*.0155,-.08,e,0)),...t?[dv(fv(-.15,.08,.01),fv(.12,.34,.05),.011,Y(ev,.7)),dv(fv(.12,.34,.05),fv(.17,.06,.02),.011,Y(ev,.7))]:[]]);if(e===2||e===0){let t=e?_0:sv,n=e?nv:Y(sv,.4);return pv([ay(.31,.42,.17,0,0,0,t,.1),ay(.33,.15,.19,0,.17,-.004,Y(t,.86),.12),ay(.2,.17,.07,0,-.1,-.108,Y(t,.9),.08),ay(.21,.05,.08,0,-.022,-.11,Y(t,.72),.05),...[-.082,.082].flatMap(e=>[ay(.024,.26,.012,e,.07,-.1,n,0),ay(.036,.022,.018,e,-.05,-.104,[.4,.29,.1],0)]),dv(fv(-.05,.25,.03),fv(.05,.25,.03),.01,n)])}let n=[],r=e=>.125+.05*((e+.24)/.5),i=(e,t)=>{let n=e/40*Math.PI*2,i=-.24+t/22*.5,a=r(i)+.0045*(((e>>1)+t)%2?1:-1);return[Math.cos(n)*a*1.08,i,Math.sin(n)*a*.8]};n.push(mv(40,22,i,(e,t)=>Y(h0(iv,[.24,.12,.045],(e*3+t*5)%7/9),((e>>1)+t)%2?1.06:.55)),mv(40,4,(e,t)=>{let[n,,r]=i(e,0);return[n*.92,-.24+t/4*.5,r*.92]},()=>Y(iv,.25),!0));for(let[e,t]of[[.262,.013],[0,.007],[-.24,.011]])n.push(uv(new m(r(e)+.004,t,6,32).rotateX(Math.PI/2).scale(1.08,1,.8).translate(0,e,0),()=>Y(iv,.7)));for(let e of[-.09,.09])n.push(dv(fv(e,.24,.125),fv(e*1.3,-.1,.13),.011,nv));return n.push(ay(.27,.1,.2,0,.24,0,[.3,.05,.05],.3)),pv(n)}var sy=36,cy=-.27,ly=10,uy=.04,dy=.045,fy=5,py=.02,my=18,hy=class{constructor(e){this.T=e,this.rows=new Map,this.cols=new Map,this.round=[],this.over=[],this.flat=[];let t=e.pos.length/3;this.only=e.bones.flatMap((e,t)=>/^(Hips|Spine.*|Neck|Head|.*Shoulder|LeftArm|RightArm|LeftForeArm|RightForeArm|LeftUpLeg|RightUpLeg)$/.test(e)?[t]:[]),this.shoulders=this.only.flatMap((t,n)=>/Shoulder|Arm/.test(e.bones[t])?[n]:[]);let n=new Int8Array(e.bones.length).fill(-1);this.only.forEach((e,t)=>n[e]=t),this.to=n,this.bones=this.only.length,this.p=new Float32Array(e.pos.length);for(let n=0;n<t;n++)this.p[n*3]=-e.pos[n*3],this.p[n*3+1]=e.pos[n*3+1]-e.origin[0],this.p[n*3+2]=-(e.pos[n*3+2]-e.origin[1]);let r=new Set(e.bones.map((e,t)=>/Arm|Hand|Leg|Foot|Toe/.test(e)?t:-1));this.arm=t=>{let n=0;for(let i=0;i<4;i++)r.has(e.si[t*4+i])&&(n+=e.sw[t*4+i]);return n/255};let i=(e,t,n,r)=>{for(let i=Math.floor(t/.02);i<=Math.floor(n/.02);i++)(e.get(i)??e.set(i,[]).get(i)).push(r)};for(let t=0;t<e.tri.length;t+=3){let n=[e.tri[t],e.tri[t+1],e.tri[t+2]],r=n.map(e=>this.p[e*3+1]),a=n.map(e=>this.p[e*3]),[o,s]=[Math.min(...r),Math.max(...r)];s<-.3||o>.3||n.some(e=>this.arm(e)>.55)||(i(this.rows,o,s,t),i(this.cols,Math.min(...a),Math.max(...a),t))}let a=(e,t,n,r,i)=>{let a=Array.from({length:e},(e,r)=>Array.from({length:t},(e,t)=>n(r,t)));for(let n=0;n<6;n++)for(let n=0;n<e;n++)for(let i=0;i<t;i++)if(!a[n][i]){let t=[[n-1,i],[n+1,i],[n,i-1],[n,i+1]].map(([t,n])=>(r?a[(t+e)%e]:a[t])?.[n]).find(Boolean);t&&(a[n][i]={r:t.r,w:t.w})}let o=a.map(e=>e.map(e=>e??{r:i,w:this.none()})),s=t=>t.map((n,i)=>n.map((n,a)=>{let o=t[i][a]*2,s=2;for(let[n,c]of[[i-1,a],[i+1,a],[i,a-1],[i,a+1]]){let i=(r?t[(n+e)%e]:t[n])?.[c];i!==void 0&&(o+=i,s++)}return o/s})),c=s(s(s(o.map(e=>e.map(e=>e.r)))).map((e,t)=>e.map((e,n)=>Math.max(e,o[t][n].r))));return o.map((e,t)=>e.map((e,n)=>({r:Math.max(c[t][n],e.r),w:e.w})))};this.round=a(sy,ly,(e,t)=>{let n=e/sy*Math.PI*2,r=cy+t*uy;return this.ray(0,r,0,Math.cos(n),0,Math.sin(n),this.rows.get(Math.floor(r/.02)))},!0,.15),this.over=[1,-1].map(e=>a(fy,19,(t,n)=>{let r=e*(dy+t*py),i=n/my*Math.PI;return this.ray(r,0,0,0,Math.sin(i),Math.cos(i),this.cols.get(Math.floor(r/.02)))},!1,.13)),this.flat=[1,-1].map(e=>a(17,ly,(t,n)=>{let r=(t-8)*.02,i=cy+n*uy;return this.ray(r,i,0,0,0,e,this.rows.get(Math.floor(i/.02)))},!1,.1))}near(e){let{p:t,T:n}=this,r=[];for(let i=0;i<e.length;i+=3){let a=[e[i],e[i+1],e[i+2]];a.every(e=>t[e*3+1]<n2)||a.some(e=>t[e*3+1]>.3||t[e*3+1]<-.6)||a.every(e=>this.arm(e)>.7||Math.abs(t[e*3])>.24)||r.push(a.map(e=>{let r=Array(this.bones).fill(0);for(let t=0;t<4;t++){let i=this.to[n.si[e*4+t]];i>=0&&(r[i]+=n.sw[e*4+t]/255)}return[t[e*3],t[e*3+1],t[e*3+2],-n.nrm[e*4],n.nrm[e*4+1],-n.nrm[e*4+2],this.arm(e),...r]}))}return r}none(){let e=new Float32Array(this.bones);return e[this.to[this.T.bones.indexOf(`Spine2`)]]=1,e}ray(e,t,n,r,i,a,o){if(!o)return null;let{p:s,T:c}=this,l=[];for(let u=0;u<o.length;u++){let d=o[u],f=c.tri[d]*3,p=c.tri[d+1]*3,m=c.tri[d+2]*3;if((s[f]-e)*r+(s[f+1]-t)*i+(s[f+2]-n)*a<0&&(s[p]-e)*r+(s[p+1]-t)*i+(s[p+2]-n)*a<0&&(s[m]-e)*r+(s[m+1]-t)*i+(s[m+2]-n)*a<0)continue;let h=s[p]-s[f],g=s[p+1]-s[f+1],_=s[p+2]-s[f+2],v=s[m]-s[f],y=s[m+1]-s[f+1],b=s[m+2]-s[f+2],x=i*b-a*y,S=a*v-r*b,C=r*y-i*v,w=h*x+g*S+_*C;if(Math.abs(w)<1e-10)continue;let T=e-s[f],E=t-s[f+1],D=n-s[f+2],O=(T*x+E*S+D*C)/w;if(O<0||O>1)continue;let k=E*_-D*g,A=D*h-T*_,j=T*g-E*h,ee=(r*k+i*A+a*j)/w;if(ee<0||O+ee>1)continue;let te=(v*k+y*A+b*j)/w;te>.05&&te<.32&&l.push([te,d,O,ee])}if(!l.length)return null;let u=Math.min(...l.map(e=>e[0])),[d,f,p,m]=l.filter(e=>e[0]<u+.04).reduce((e,t)=>t[0]>e[0]?t:e),h=new Float32Array(this.bones);return[1-p-m,p,m].forEach((e,t)=>{let n=c.tri[f+t]*4;for(let t=0;t<4;t++){let r=this.to[c.si[n+t]];r>=0&&(h[r]+=e*c.sw[n+t]/255)}}),{r:d,w:h}}mixDots(e,t,n,r){let i=e.length,a=m0(n,0,e[0].length-1.001),o=r?(t%i+i)%i:m0(t,0,i-1.001),s=Math.floor(o),c=Math.floor(a),[l,u]=[o-s,a-c],d=new Float32Array(this.bones),f=0;for(let[t,n]of[[e[s][c],(1-l)*(1-u)],[e[(s+1)%i][c],l*(1-u)],[e[s][c+1],(1-l)*u],[e[(s+1)%i][c+1],l*u]]){f+=t.r*n;for(let e=0;e<d.length;e++)d[e]+=t.w[e]*n}return{r:f,w:d}}at(e,t,n){let r=this.mixDots(this.round,e/(Math.PI*2)*sy,(t-cy)/uy,!0);return[Math.cos(e)*(r.r+n),t,Math.sin(e)*(r.r+n),r.w]}up(e,t,n){let r=this.mixDots(this.over[e>0?0:1],(Math.abs(e)-dy)/py,t/Math.PI*my,!1);return[e,Math.sin(t)*(r.r+n),Math.cos(t)*(r.r+n),r.w]}face(e,t,n,r,i){let a=this.flat[n>0?0:1],o=e/.02+8,s=this.mixDots(a,o,(t-cy)/uy,!1);if(i){let e=0;for(let t=0;t<9;t++)e=Math.max(e,this.mixDots(a,o,t,!1).r);s.r+=(e-s.r)*i}for(let e of this.shoulders)s.w[e]*=.2;return[e,t,n*(s.r+r),s.w]}},gy=class{constructor(e,t){this.T=e,this.only=t,this.pos=[],this.col=[],this.si=[],this.sw=[],this.ix=[]}dot(e,t){this.pos.push(-e[0],e[1]+this.T.origin[0],-e[2]+this.T.origin[1]),this.col.push(...t);let n=e[3],r=[0,0,0,0],i=[0,0,0,0];for(let e=0;e<n.length;e++){let t=n[e],a=e;for(let e=0;e<4&&t>0;e++)t>r[e]&&([r[e],t,i[e],a]=[t,r[e],a,i[e]])}let a=r[0]+r[1]+r[2]+r[3]||1,o=255;for(let e=3;e>0;e--)o-=r[e]=Math.round(r[e]/a*255);r[0]=o;for(let e=0;e<4;e++)this.si.push(this.only[i[e]]),this.sw.push(r[e]);return this.pos.length/3-1}net(e,t,n=!1){for(let r=0;r+1<e.length;r++){let i=e[r].length;for(let a=0;a<(t?i:i-1);a++){let[t,o,s,c]=[e[r][a],e[r][(a+1)%i],e[r+1][(a+1)%i],e[r+1][a]];this.ix.push(...n?[t,o,s,t,s,c]:[t,s,o,t,c,s])}}}part(e,t,n,r,i=0){let a=e.attributes.position,o=e.attributes.color,s=this.pos.length/3;for(let e=0;e<a.count;e++)this.dot(t.face(a.getX(e),a.getY(e),n,r+a.getZ(e),i),[o.getX(e),o.getY(e),o.getZ(e)]);let c=e.index?e.index.count:a.count;for(let t=0;t<c;t+=3){let r=[0,1,2].map(n=>s+(e.index?e.index.getX(t+n):t+n));this.ix.push(...n>0?r:r.reverse())}}done(){let e=new B;return e.setAttribute(`position`,new c(this.pos,3)),e.setAttribute(`color`,new c(this.col,3)),e.setAttribute(`skinIndex`,new dn(this.si,4)),e.setAttribute(`skinWeight`,new dn(this.sw,4,!0)),e.setIndex(this.ix),e.computeVertexNormals(),e.boundingSphere=new d(new F(0,1.3,0),1),e}};function _y(e,t,n,r,i,a){let o=a===1?.012:.018,s=e=>.72-e[6],c=e=>.2-Math.abs(e[0]),l=(r,i,...o)=>{for(let l of t.near(n.far[a])){let t=l;for(let e of[s,c,...o]){let n=[];for(let r=0;r<t.length;r++){let i=t[r],a=t[(r+1)%t.length],[o,s]=[e(i),e(a)];o>=0&&n.push(i),o>=0!=s>=0&&n.push(i.map((e,t)=>e+(a[t]-e)*(o/(o-s))))}t=n}if(t.length<3)continue;let n=t.map(t=>{let n=Math.hypot(t[3],t[4],t[5])||1,a=r+.022*m0(t[5]/n,0,1);return e.dot([t[0]+t[3]/n*a,t[1]+t[4]/n*a,t[2]+t[5]/n*a,Float32Array.from(t.slice(7))],i)});for(let t=2;t<n.length;t++)e.ix.push(n[0],n[t-1],n[t])}},u=e=>t=>t[1]-e,d=e=>t=>e-t[1],f=(e,t=1)=>n=>n[0]*t-e,p=(e,t=1)=>n=>e-n[0]*t,m=-.015;if(r>=0){let e=r<2,t=Y(r===0?sv:r===1?g0:r===2?[.05,.055,.045]:tv,.92);if(e)l(o,t,u(n2),d(-.128)),l(o,r?cv:Y(sv,1.35),u(-.128),d(-.09)),l(o,t,u(-.09),d(m));else{l(o,r===2?Y(rv,.8):Y(av,.95),u(n2),d(m),f(-.125),p(.125));for(let e of[1,-1])l(o,t,u(n2),d(m),f(.125,e))}for(let e of[1,-1])l(o,t,u(m),d(.17),f(.05,e),p(.124,e))}if(i>=0){let e=i===1?Y(ev,.8):i===0?Y(sv,.4):nv,t=o+(r>=0?.009:0),n=e=>e[0]*.66-e[1]*.75+.01;if(i===1)l(t,e,e=>.024-n(e),e=>n(e)+.024,u(n2),d(.17));else for(let n of[1,-1])l(t,e,u(-.05),d(.17),f(.066,n),p(.1,n))}}var e2=(e,t,n,r,i,a,o)=>{let s=new R(r,r,n-t,a,o).translate(e,(t+n)/2,0),c=new Float32Array(s.attributes.position.count*3);for(let t=0;t<c.length/3;t++)c.set(Y(i,.86+.14*Math.sin(s.attributes.position.getY(t)*60+e*90)),t*3);return s.setAttribute(`color`,new mr(c,3)),s},t2=e=>{let t=Math.abs(Math.cos(e))**2.4,n=Math.exp(-((Math.cos(e)/.3)**2));return Math.sin(e)>0?.062-.105*t-.055*n:.078-.121*t},n2=-.252;function r2(e,t,n){let r=n<2,i=n===0?sv:n===1?g0:n===2?[.05,.055,.045]:tv,a=n?cv:Y(sv,1.35),o=.0165,s=[];s.push([-.248,Y(i,.35),.001],[n2,Y(i,.72),o],[-.19,i,o],[-.128,i,o]),r&&s.push([-.128,a,o],[-.09,a,o],[-.09,i,o]);for(let e of[.25,.5,.75,1])s.push([null,e===1?Y(i,.72):i,e]);s.push([null,Y(i,.35),2]),e.net(s.map(([n,r,i])=>Array.from({length:36},(a,s)=>{let c=(s+.5)/36*Math.PI*2,l=t2(c),u=n??(i===2?l-.004:-.09+(l+.09)*i),d=n===null?i===2?.001:o:i;return e.dot(t.at(c,u,d),r)})),!0);for(let n of[1,-1])e.net([-1.02,-1,0,1,1.02].map(r=>Array.from({length:15},(a,o)=>{let s=.24+o/14*(Math.PI-.5),c=Math.abs(r)>1,l=n*(.087+r*.031);return e.dot(t.up(l,s,c?0:.018000000000000002),Y(i,c?.35:r?.74:.95))})),!1,n>0);let c=(n,r,i=0)=>e.part(n,t,r,o,i);if(r){for(let e of[-.078,.078])c(lv(.092,.084,.02,e,-.2,0,Y(i,.86)),1),c(lv(.096,.024,.023,e,-.162,0,Y(i,.7)),1),c(lv(.074,.056,.012,e,-.042,0,Y(i,.88)),1),c(lv(.078,.017,.016,e,-.012,0,Y(i,.7)),1);c(e2(0,-.242,.004,.0042,tv,5,6),1),c(e2(.062,-.03,.022,.0042,n?[.02,.09,.4]:tv,6,1),1,0),c(e2(.075,-.03,.018,.0042,n?[.4,.3,.03]:tv,6,1),1,0),c(lv(.02,.1,.018,-.128,-.185,0,n?[.45,.34,.05]:Y(sv,.7)),1),c(lv(.21,.19,.022,0,-.07,0,Y(i,.9)),-1),c(lv(.17,.034,.008,0,-.005,.0125,a),-1)}else for(let e of[1,-1])if(n===2){for(let t=0;t<9;t++){let n=t/8-.5,r=.045-Math.abs(n)*.05-(e>0?Math.exp(-((n/.12)**2))*.03:-.012);c(e2(n*.25,-.238+Math.abs(n)*.03,r,.0155,h0(rv,[.3,.27,.12],t*7%4/4),8,5),e,.5);for(let r of[-.185,-.11,-.035])c(e2(n*.25,r+t*5%3*.018,r+t*5%3*.018+.008,.0178,Y(rv,.55),8,1),e,.5)}for(let t of[-.2,-.105,-.008])c(lv(.275,.013,.012,0,t,.0155,[.24,.17,.09]),e,.5)}else{for(let t=0;t<5;t++){let n=-.212+t*.0575,r=[.24,.27,.28,.26,.19][t];c(lv(r,.054,.01,0,n,.006+t%2*.004,h0(av,ov,t*7%5/14),.1*e),e,.4);for(let t of[-.38,.38])c(e2(r*t,n-.006,n+.006,.008,[.24,.245,.25],6,1),e,.4)}for(let t of[-.06,.06])c(lv(.024,.29,.006,t,-.095,.016,nv),e,.4)}}function i2(e,t,n,r){let i=n===1?Y(ev,.8):n===0?Y(sv,.4):nv,a=n===1?.021:.017,o=[[-1.02,-.007,.4],[-1,0,.8],[0,.002,1],[1,0,.8],[1.02,-.007,.4]],s=e=>Y(i,e);for(let i of n===1?[1]:[1,-1]){e.net(o.map(([n,o,c])=>Array.from({length:13},(l,u)=>e.dot(t.up(i*(.082+n*a),.16+u/12*(Math.PI-.5),r+o),s(c)))),!1,i>0);let[c,l]=n===1?[Math.PI/2-.6,Math.PI+.75]:[Math.PI/2-i*.6,Math.PI/2-i*2.55],[u,d]=n===1?[.035,-.17]:[.03,-.17],f=n===1?.8:.45;e.net(o.map(([i,o,p])=>Array.from({length:17},(m,h)=>{let g=h/16,_=n===1?g:g**.8,v=c+(l-c)*g;return e.dot(t.at(v-Math.sign(l-c)*i*a*f*4*(1-g),u+(d-u)*_+i*a*(.35+.65*g),r+o),s(p))})),!1,l<c)}}var a2=new Map,o2=(e,t)=>a2.get(t)??a2.set(t,new hy(e())).get(t),s2=new Map;function c2(e,t){let n=s2.get(t);if(!n){let r=o2(e,t),i=e().origin,[,,a]=r.face(0,.06,-1,0,0),[,,o]=r.face(0,-.16,-1,0,0);s2.set(t,n=[i[0]-.045,i[1]-Math.min(a,o,r.face(0,-.05,-1,0,0)[2]),Math.atan2(a-o,.22)*.6])}return n}var l2=new Map,u2=0;function d2(e,t,n,r,i,a=!1){let o=`${t},${n},${r},${i}`,s=l2.get(o);if(s!==void 0)return s;if(n<0&&r<0)return null;if(!a&&performance.now()<u2)return;let c=e(),l=o2(e,t),u=new gy(c,l.only);i?_y(u,l,c,n,r,i):(n>=0&&r2(u,l,n),r>=0&&i2(u,l,r,n>=0?.0255:.007));let d=u.done();return l2.set(o,d),u2=performance.now()+30,d}var f2=(e,t)=>new x(e,t);function p2(e,t,n,r,i){let a=e.index?e.toNonIndexed():e;i&&a.applyMatrix4(i);let o=a.attributes.position.count,s=new B;return s.setAttribute(`position`,a.attributes.position),s.setAttribute(`normal`,a.attributes.normal),s.setAttribute(`color`,new mr(new Float32Array(o*3).map((e,n)=>t[n%3]),3)),s.setAttribute(`aPbr`,new mr(new Float32Array(o*2).map((e,t)=>t%2?r:n),2)),s}var m2=(e,t,n,r=0,i=0,a=0,o=1)=>new ir().compose(new F(e,t,n),new ht().setFromEuler(new v(r,i,a)),new F(o,o,o)),h2=[.23,.115,.046],g2=[.34,.2,.09],_2=[.075,.077,.08],e4=[.34,.345,.355],t4=(e,t=14)=>new pe(e.map(([e,t])=>f2(e,t)),t),n4=(e,t,n=.0015)=>{let r=new gt(e.map(([e,t])=>f2(e,t)));return new hn(r,{depth:t,bevelEnabled:!0,bevelSize:n,bevelThickness:n,bevelSegments:1,curveSegments:6}).translate(0,0,-t/2)},r4={parang:()=>[p2(t4([[.001,-.075],[.017,-.072],[.019,-.06],[.014,-.03],[.0155,.02],[.0135,.062],[.001,.064]]),h2,.5,.03),p2(t4([[.0165,.05],[.0165,.066],[.001,.066]]),_2,.45,.8),p2(n4([[-.012,.06],[.012,.06],[.024,.16],[.034,.28],[.03,.37],[.006,.43],[-.012,.42],[-.016,.3],[-.015,.16]],.004),_2,.42,.85),p2(n4([[.012,.075],[.026,.16],[.0365,.28],[.0325,.372],[.008,.434],[.022,.36],[.026,.28],[.016,.16]],.0018,6e-4),e4,.24,.95)],axe:()=>[p2(t4([[.001,-.19],[.018,-.185],[.0205,-.16],[.0155,-.08],[.0155,.2],[.0175,.42],[.001,.425]]),g2,.55,.02,m2(0,0,0)),p2(n4([[-.045,.345],[.02,.35],[.075,.318],[.108,.302],[.114,.365],[.106,.43],[.074,.408],[.02,.398],[-.045,.4]],.02,.006),_2,.5,.8),p2(n4([[.092,.31],[.112,.299],[.119,.365],[.11,.434],[.092,.42],[.1,.365]],.004,.001),e4,.22,.95)],hoe:()=>[p2(t4([[.001,-.3],[.016,-.295],[.0165,.62],[.001,.63]]),g2,.6,.02),p2(t4([[.021,.575],[.024,.645],[.001,.646]]),_2,.6,.7),p2(n4([[-.085,0],[.085,0],[.098,.2],[-.098,.2]],.005),_2,.55,.75,m2(.012,.615,0,0,0,0).multiply(m2(0,0,0,0,Math.PI/2,0)).multiply(m2(0,0,0,1.28,0,0))),p2(n4([[-.098,.186],[.098,.186],[.1,.206],[-.1,.206]],.003),e4,.28,.95,m2(.012,.615,0,0,0,0).multiply(m2(0,0,0,0,Math.PI/2,0)).multiply(m2(0,0,0,1.28,0,0)))],bamboo:()=>{let e=[[.001,-.35],[.0185,-.35]];for(let t=-.35;t<.86;t+=.2)e.push([.0178,t+.02],[.0172,t+.17],[.0208,t+.194],[.0208,t+.2]);return e.push([.0185,.87],[.013,.872],[.012,.84],[.001,.84]),[p2(t4(e,12),[.27,.225,.075],.36,.02)]},wrench:()=>[p2(n4([[-.012,-.12],[.012,-.12],[.014,.1],[.02,.15],[-.018,.15],[-.013,.1]],.012,.004),[.34,.05,.03],.5,.3),p2(n4([[-.02,.14],[.022,.14],[.05,.17],[.05,.185],[.006,.182],[-.022,.2]],.018,.003),_2,.45,.85),p2(n4([[-.024,.15],[-.006,.15],[-.004,.225],[.05,.222],[.052,.245],[-.012,.252],[-.026,.236]],.016,.003),_2,.4,.85),p2(new R(.0135,.0135,.022,12),e4,.35,.9,m2(-.005,.168,0))],pestle:()=>[p2(t4([[.001,-.1],[.014,-.098],[.018,-.085],[.0145,-.06],[.0135,.02],[.017,.08],[.026,.14],[.0325,.19],[.0335,.225],[.0275,.252],[.013,.268],[.001,.27]],20),[.3,.165,.07],.4,.02)]},i4=new Map;function a4(e){let t=i4.get(e);return t||((t=lr(r4[e](),!1)).computeBoundingSphere(),i4.set(e,t)),t}var o4=()=>new F,s4=o4(),c4=o4(),l4=o4(),u4=o4(),d4=o4(),f4=o4(),p4=o4(),m4=o4(),h4=new ht,g4=new ht,_4=new ir;function e3(e,t,n){e.getWorldPosition(p4),t.getWorldPosition(m4),m4.sub(p4).normalize();let r=p4.subVectors(n,p4).normalize();h4.setFromUnitVectors(m4,r),e.getWorldQuaternion(g4).premultiply(h4),e.parent.getWorldQuaternion(h4).invert(),e.quaternion.copy(h4.multiply(g4)),e.updateMatrixWorld(!0)}function t3(e,t,n,r,i){e.getWorldPosition(s4),t.getWorldPosition(c4),n.getWorldPosition(l4);let a=s4.distanceTo(c4),o=c4.distanceTo(l4);u4.subVectors(r,s4);let s=I(u4.length(),.05,(a+o)*.998);u4.normalize();let c=I((a*a+s*s-o*o)/(2*a*s),-1,1);d4.copy(i).addScaledVector(u4,-i.dot(u4)).normalize();let l=l4.copy(s4).addScaledVector(u4,a*c).addScaledVector(d4,a*Math.sqrt(1-c*c));e3(e,t,f4.copy(l)),e3(t,n,r)}var n3=(e,t,n)=>{let r=p4.copy(e).normalize(),i=m4.crossVectors(r,t).normalize(),a=d4.crossVectors(i,r);return _4.makeBasis(r,a,i),n.setFromRotationMatrix(_4)};function r3(e,t,n,r,i){n3(t,n,h4).invert(),n3(r,i,g4),g4.multiply(h4),e.parent.getWorldQuaternion(h4).invert(),e.quaternion.copy(h4.multiply(g4)),e.updateMatrixWorld(!0)}var i3=[{name:`กระบะ`,L:2.62,W:.94,H:1.8,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:31,accel:7.2,offroad:.72,hp:900,seats:[[.4,.55,.02,!0],[-.4,.55,.02,!0],[-.42,.74,1.35,!1],[.42,.74,1.95,!1]]},{name:`สองแถว`,L:2.66,W:.95,H:2.15,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:26,accel:6.2,offroad:.74,hp:980,seats:[[.4,.55,.02,!0],[-.4,.55,.02,!0],[-.52,.86,1.2,!1],[.52,.86,1.75,!1]],bench:{h:.27,feet:.36,y:-.03,w:.11,side:!0}},{name:`ซาเล้ง`,L:1.16,W:.86,H:1.1,axF:-.74,axR:.6,track:.55,wheel:.29,vmax:23,accel:6.8,offroad:.66,hp:480,open:!0,seats:[[.4,.2,.2,!0],[-.4,.47,.02,!1],[-.2,.47,.72,!1]],hull:[[.24,.24,-1.02,.56,.8,.92],[-.8,.28,-.6,.12,.62,1.02]],wheels:[[.4,-.74],[.4,.6],[-.82,.34]],steer:1},{name:`เรือหางยาว`,L:4.15,W:.76,H:.95,axF:-2,axR:2,track:.5,wheel:.66,vmax:14.5,accel:4.4,offroad:1,hp:620,open:!0,boat:!0,seats:[[0,.17,2.75,!0],[.12,.17,-1.45,!1],[-.12,.17,-.1,!1],[.12,.17,1.25,!1]],hull:[[-.72,-.25,-3.1,.72,.48,3.9]],wheels:[[0,3.72]],steer:1},{name:`ตุ๊กตุ๊ก`,L:1.5,W:.7,H:1.78,axF:-1.12,axR:.92,track:.56,wheel:.27,vmax:21,accel:6.4,offroad:.6,hp:520,open:!0,seats:[[0,.24,-.3,!0],[-.31,.3,.72,!1],[.31,.3,.72,!1]],bench:{h:.45,feet:.4,y:.09,w:.12},helm:{hip:[.43,-.17],foot:[.17,.15,.22],hand:[.29,.775,.33]},hull:[[-.62,.2,-1.1,.62,.86,1.35],[-.66,1.62,-.95,.66,1.78,1.35]],wheels:[[0,-1.12],[-.56,.92],[.56,.92]],steer:1},{name:`มอเตอร์ไซค์`,L:1.05,W:.34,H:1.05,axF:-.74,axR:.6,track:.16,wheel:.29,vmax:27,accel:8.4,offroad:.74,hp:340,open:!0,bike:!0,seats:[[0,.2,.1,!0],[0,.24,.52,!1]],bench:{h:.68,feet:.08,y:.12,w:.2},hull:[[-.18,.24,-1,.18,.84,.92]],wheels:[[0,-.74],[0,.6]],steer:1},{name:`รถพุ่มพวง`,L:2.62,W:.98,H:2.3,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:20,accel:5,offroad:.7,hp:2600,seats:[]}],a3=e=>e.wheels??[[-e.track,e.axF],[e.track,e.axF],[-e.track,e.axR],[e.track,e.axR]],o3=(e,t)=>i3[e].seats[t]?.[3]??!0;function s3(e,t,n){let r=i3[e];return!r.bench||t===0||c3(e,t)?null:{...r.bench,yaw:r.bench.side?n+Math.sign(r.seats[t][0])*Math.PI/2:n}}var c3=(e,t)=>!i3[e].open&&o3(e,t);function l3(e,t,n,r,i,a,o){return{id:e,type:t,paint:n,x:r,y:i,z:a,yaw:o,pitch:0,roll:0,vx:0,vz:0,vy:0,v:0,steer:0,air:!1,hp:i3[t].hp,dead:!1,flat:0,seats:i3[t].seats.map(()=>-1),by:-1,slip:0,still:0,noiseAt:-9,lastY:i}}function u3(e,t){let n=E(t^32321),r=[],i=(t,n,i)=>{if(e.heightAt(t,n)<1.8)return!1;for(let e of r)if(Math.hypot(e.x-t,e.z-n)<24)return!1;let a=!0;for(let r of[-2.1,0,2.1]){let o=t-Math.sin(i)*r,s=n-Math.cos(i)*r,c=e.heightAt(o,s);e.forBoxes(o-1.5,s-1.5,o+1.5,s+1.5,t=>{let n=t*6;e.box[n]<o+1.5&&e.box[n+3]>o-1.5&&e.box[n+2]<s+1.5&&e.box[n+5]>s-1.5&&e.box[n+4]>c+.3&&e.box[n+1]<c+2&&(a=!1)}),e.forCyls(o-1.5,s-1.5,o+1.5,s+1.5,t=>{let n=t*6;Math.hypot(e.cyl[n]-o,e.cyl[n+1]-s)<e.cyl[n+2]+1.4&&(a=!1)})}return a},a=(t,a,o,s)=>{if(!i(t,a,o))return!1;let c=l3(r.length,s,Math.floor(n()*5),t,e.heightAt(t,a),a,o);return d3(e,c),r.push(c),!0};for(let t of e.pois){if(t.isle)continue;let r=t.id===`town`?5:t.id===`port`||t.id===`mill`?3:t.id===`mangrove`?1:2,i=e.roads.filter(e=>{let n=e.pts.length>>1;return Math.hypot(e.pts[n&-2]-t.x,e.pts[(n&-2)+1]-t.z)<t.r*1.6});for(let e=0;e<90&&r>0&&i.length;e++){let e=i[Math.floor(n()*i.length)],a=n(),s=t.id===`town`||t.id===`port`||t.id===`hospital`?a<.4?4:a<.62?1:a<.82?5:0:a<.45?5:+(a<.6);o(e,Math.floor(n()*(e.pts.length/2-4))+1,s)&&r--}}function o(e,t,r){let i=e.pts.length/2;if(i<5)return!1;t=I(t,1,i-3);let o=e.pts[t*2],s=e.pts[t*2+1],c=e.pts[t*2+2]-o,l=e.pts[t*2+3]-s,u=Math.hypot(c,l)||1,d=n()<.5?-1:1,f=Math.min(e.width,9)/2-.7,p=Math.atan2(-(c/u)*-d,-(l/u)*-d)+(n()-.5)*.16;return a(o+-l/u*d*f,s+c/u*d*f,p,r)}for(let[t,r]of[[`town`,2],[`fish`,2],[`prawn`,2],[`coco`,1],[`resort`,1],[`port`,1],[`rubber`,2],[`quarry`,1]]){let i=e.pois.find(e=>e.id===t);if(!i)continue;let o=r;for(let e=0;e<160&&o>0;e++){let e=n()*Math.PI*2,t=Math.sqrt(n())*i.r*.8;a(i.x+Math.cos(e)*t,i.z+Math.sin(e)*t,Math.floor(n()*4)*(Math.PI/2)+(n()-.5)*.4,2)&&o--}}let s=(t,i,a)=>{for(let e of r)if(Math.hypot(e.x-t,e.z-i)<16)return!1;let o=!0;for(let n of[-3.4,-1.7,0,1.7,3.4,5]){let r=t+Math.sin(a)*n,s=i+Math.cos(a)*n;e.heightAt(r,s)>-.55&&(o=!1),e.forBoxes(r-1.6,s-1.6,r+1.6,s+1.6,()=>o=!1),e.forCyls(r-1.6,s-1.6,r+1.6,s+1.6,()=>o=!1)}return o?(r.push(l3(r.length,3,Math.floor(n()*5),t,0,i,a)),!0):!1},c=(t,r,i)=>{let a=Math.cos(i),o=Math.sin(i);for(let i=0;i<260;i+=1.5){let c=t+a*i,l=r+o*i;if(Math.abs(c)>985||Math.abs(l)>985)return!1;if(e.heightAt(c,l)<-1.05&&e.heightAt(c+a*26,l+o*26)<-1.2)return s(c,l,Math.atan2(a,o)+(n()-.5)*1.1)}return!1};for(let[t,r,i]of[[`fish`,3,Math.PI/2],[`resort`,1,Math.PI],[`coco`,2,Math.PI/2],[`port`,1,0]]){let a=e.pois.find(e=>e.id===t),o=r;for(let e=0;e<60&&o>0;e++)c(a.x+(n()-.5)*a.r,a.z+(n()-.5)*a.r*.5,i+(n()-.5)*.9)&&o--}for(let t of e.pois)if(t.isle){let e=2;for(let r=0;r<40&&e>0;r++)c(t.x,t.z,n()*Math.PI*2)&&e--}for(let t of e.landings)n()<.45&&c(t.x,t.z,Math.atan2(t.sz-t.z,t.sx-t.x));for(let t of e.roads.slice(0,14)){let e=t.pts.length/2;for(let r=40+Math.floor(n()*40);r<e-30;r+=75+Math.floor(n()*60))o(t,r,n()<.4?5:0)}for(let e=0;e<68;e++)r.push(l3(r.length,e<64?3:i3.length-1,e%5,1010,-90,-1010+e,0));return r}function d3(e,t){let n=p3(e,t);t.y=n.y,t.pitch=n.pitch,t.roll=n.roll,t.lastY=n.y}var f3={y:0,pitch:0,roll:0,road:0};function p3(e,t){let n=i3[t.type],r=Math.cos(t.yaw),i=Math.sin(t.yaw),a=(n,a)=>e.groundAt(t.x+n*r+a*i,t.z-n*i+a*r,t.y+.42,.05),o=a(-n.track,n.axF),s=a(n.track,n.axF),c=a(-n.track,n.axR),l=a(n.track,n.axR),u=(o+s)/2,d=(c+l)/2,f=n.axR-n.axF;return f3.y=y(u,d,-n.axF/f),f3.pitch=Math.atan2(u-d,f),f3.roll=Math.atan2((s+l-o-c)/2,n.track*2),f3}function m3(e,t,n,r,i){let a=Math.cos(e.roll),o=Math.sin(e.roll),s=t*a-n*o,c=t*o+n*a,l=Math.cos(e.pitch),u=Math.sin(e.pitch),d=c*l-r*u,f=c*u+r*l,p=Math.cos(e.yaw),m=Math.sin(e.yaw);return i.x=e.x+s*p+f*m,i.y=e.y+d,i.z=e.z-s*m+f*p,i}var h3={gas:0,steer:0,brake:!1};function g3(e){let t=i3[e.type],n=a3(t),r=0,i=0;for(let a=0;a<n.length;a++)e.flat>>a&1&&(r++,i+=Math.sign(Math.round(n[a][0]*10))*(a<(t.steer??2)?1.3:.7));let a=e.hp/t.hp;return{pull:(a<.16?.62:a<.32?.78:a<.55?.92:1)*(1-.6*r/n.length),grip:1-.42*r/n.length,veer:I(i,-1.6,1.6)}}function _3(e,t,n,r,i,a,o,s){let c=i3[e.type];if(c.boat)return null;let l=Math.cos(e.yaw),u=Math.sin(e.yaw),d=(t-e.x)*l-(r-e.z)*u,f=(t-e.x)*u+(r-e.z)*l,p=i*l-o*u,m=i*u+o*l,h=n-e.y-c.wheel,g=null;return a3(c).forEach(([e,t],n)=>{let r=Math.abs(p)>.3?(e-Math.sign(p)*.09-d)/p:(t-Math.sign(m)*c.wheel*.9-f)/(m||1e-6);if(r<0||r>s||g&&g.t<r)return;let i=d+p*r-e,o=h+a*r,l=f+m*r-t;o*o+l*l<(c.wheel+.02)**2&&Math.abs(i)<.12&&(g={t:r,i:n})}),g}function e6(e,t,n,r,i){let a=i3[t.type];if(a.boat)return t6(e,t,a,n??h3,r,i);let o=!n,s=n??h3,c=t.flat||t.hp<a.hp*.55?g3(t):null,l=0,u=Math.max(1,Math.ceil(Math.abs(t.v)*i/.45)),d=i/u;for(let n=0;n<u;n++){let n=-Math.sin(t.yaw),i=-Math.cos(t.yaw),u=-i,f=n,p=t.vx*n+t.vz*i,m=t.vx*u+t.vz*f,h=+(e.maskAt(t.x,t.z,0)>.4),g=e.heightAt(t.x,t.z)<-.55,_=(h?1:.74)*(g?.4:1)*(c?.grip??1),v=a.vmax*(c?.pull??1)*(h?1:a.offroad)*(g?.16:1)*!t.dead;if(!t.air){let e=Math.sin(t.pitch)*9.8,n=t.dead?0:s.gas;n>.02?p+=p<-.5?13*_*d:a.accel*n*_*Math.max(0,1-(Math.max(0,p)/v)**2.2)*d:n<-.02&&(p-=p>.5?13*_*d*-n:a.accel*.62*-n*Math.max(0,1+p/8.5)*d),p-=e*d;let r=(o||s.brake?12:Math.abs(n)<.02?2.1:.35)+p*p/(a.vmax*a.vmax)*1.4+(Math.abs(p)>v?5:0);p=Math.abs(p)<r*d?0:p-Math.sign(p)*r*d,t.steer+=I(s.steer-t.steer,-3.6*d,3.6*d);let i=t.steer*y(.62,.13,I(Math.abs(p)/26,0,1))+(c?c.veer*.022*I(Math.abs(p)/9,0,1):0),l=p*Math.tan(i)/(a.axR-a.axF),u=8.6*_*(s.brake?1.5:1)/Math.max(3,Math.abs(p));l=I(l,-u,u),t.yaw-=l*d,m*=Math.exp(-(s.brake?2:h?8.5:5.2)*d)}t.vx=n*p+u*m,t.vz=i*p+f*m,t.v=p,t.slip=m,t.x+=t.vx*d,t.z+=t.vz*d,(Math.abs(t.x)>1008||Math.abs(t.z)>1008)&&(t.x=I(t.x,-1008,1008),t.z=I(t.z,-1008,1008),t.vx=t.vz=0),l=Math.max(l,n6(e,t,a,r)),t.v=-Math.sin(t.yaw)*t.vx-Math.cos(t.yaw)*t.vz}let f=p3(e,t),p=(f.y-t.lastY)/i;t.lastY=f.y,t.air||(f.y<t.y+Math.min(0,t.vy)*i-.09&&Math.abs(t.v)>7?t.air=!0:(t.y=f.y,t.vy=I(p,-9,7))),t.air&&(t.vy-=15*i,t.y+=t.vy*i,t.y<=f.y&&(t.vy<-8&&(l=Math.max(l,-t.vy*.75)),t.y=f.y,t.vy=0,t.air=!1));let m=1-Math.exp(-(t.air?1.4:13)*i);return t.pitch+=((t.air?I(t.vy*.02,-.35,.3):f.pitch)-t.pitch)*m,a.bike?t.roll+=(-t.steer*I(Math.abs(t.v)/14,0,1)*.42-(Math.abs(t.v)<.6&&o?-.14:0)-t.roll)*(1-Math.exp(-7*i)):t.roll+=((t.air?t.roll*.96:f.roll)-t.roll)*m,l}function t6(e,t,n,r,i,a){let o=0;if(t.dead)return t.v=t.vx=t.vz=t.slip=0,t.y=Math.max(Math.min(-1.2,t.y),t.y-.22*a),t.air=!(t.y<=-1.15),0;let s=Math.max(1,Math.ceil(Math.abs(t.v)*a/.45)),c=a/s;for(let a=0;a<s;a++){let a=-Math.sin(t.yaw),s=-Math.cos(t.yaw),l=-s,u=a,d=t.vx*a+t.vz*s,f=t.vx*l+t.vz*u,p=0;for(let r of[-n.L+.5,0,n.L-.5])p=Math.max(p,I((e.heightAt(t.x-a*r,t.z-s*r)+.42)/.34,0,1));let m=r.gas;m>.02?d+=n.accel*m*Math.max(0,1-(Math.max(0,d)/n.vmax)**2)*(1-.55*p)*c:m<-.02&&(d+=n.accel*.45*m*Math.max(0,1+d/4)*c),d*=Math.exp(-(.16+(r.brake?1.1:0)+p*2.4)*c),f*=Math.exp(-(1.5+p*3)*c),t.steer+=I(r.steer-t.steer,-2.4*c,2.4*c);let h=I(Math.abs(d)/5,0,1)*Math.sign(d||1)+Math.max(0,m)*.35;t.yaw-=t.steer*h*y(.95,.62,I(Math.abs(d)/n.vmax,0,1))*(1-.6*p)*c,t.vx=a*d+l*f,t.vz=s*d+u*f,t.slip=f,t.x=I(t.x+t.vx*c,-1008,1008),t.z=I(t.z+t.vz*c,-1008,1008);for(let r of[-n.L+.5,0,n.L-.5]){let n=t.x-a*r,i=t.z-s*r,o=e.heightAt(n,i);if(o<.02)continue;let c=e.heightAt(n+.8,i)-e.heightAt(n-.8,i),l=e.heightAt(n,i+.8)-e.heightAt(n,i-.8),u=Math.hypot(c,l)||1;t.x-=c/u*Math.min(.3,o),t.z-=l/u*Math.min(.3,o);let d=(t.vx*c+t.vz*l)/u;d>0&&(t.vx-=c/u*d,t.vz-=l/u*d)}o=Math.max(o,n6(e,t,n,i)*.7),t.v=-Math.sin(t.yaw)*t.vx-Math.cos(t.yaw)*t.vz}let l=1-Math.exp(-3*a),u=I(t.v/n.vmax,0,1);return t.pitch+=(.075*u*u-t.pitch)*l,t.roll+=(-t.steer*.13*u-t.roll)*l,t.y+=(.1*u-t.y)*l,t.vy=0,t.air=!1,t.lastY=t.y,o}function n6(e,t,n,r){let i=0,a=n.W+.04,o=(e,n,r,a)=>{t.x+=e*r,t.z+=n*r;let o=t.vx*e+t.vz*n;if(o<0){i=Math.max(i,-o),t.vx-=e*o*1.18,t.vz-=n*o*1.18;let r=-Math.sin(t.yaw),s=-Math.cos(t.yaw),c=r*n-s*e;t.yaw+=I(c*a*-o*.012,-.05,.05)}};for(let i of n.L>3?[a-n.L,(a-n.L)/2,0,(n.L-a)/2,n.L-a]:[a-n.L,0,n.L-a]){let s=()=>t.x+i*Math.sin(t.yaw),c=()=>t.z+i*Math.cos(t.yaw),l=s(),u=c(),d=t.y;e.forBoxes(l-a,u-a,l+a,u+a,t=>{let r=t*6,l=e.box;if(l[r+4]<d+.46||l[r+1]>d+n.H*.92)return;let u=s(),f=c(),p=I(u,l[r],l[r+3]),m=I(f,l[r+2],l[r+5]),h=u-p,g=f-m,_=Math.hypot(h,g);if(!(_>=a)){if(_>1e-4)o(h/_,g/_,a-_,i);else{let e=u-l[r],t=l[r+3]-u,n=f-l[r+2],s=l[r+5]-f,c=Math.min(e,t,n,s);c===e?o(-1,0,e+a,i):c===t?o(1,0,t+a,i):c===n?o(0,-1,n+a,i):o(0,1,s+a,i)}}}),e.forCyls(l-a,u-a,l+a,u+a,t=>{let r=t*6,l=e.cyl;if(l[r+4]<d+.4||l[r+3]>d+n.H)return;let u=s()-l[r],f=c()-l[r+1],p=Math.hypot(u,f),m=a*.92+l[r+2];p<m&&p>1e-4&&o(u/p,f/p,m-p,i)});for(let e of r){if(e.id===t.id||Math.hypot(e.x-t.x,e.z-t.z)>9||Math.abs(e.y-t.y)>2)continue;let n=i3[e.type],r=a+n.W+.04;for(let t of[.97-n.L,0,n.L-.97]){let n=s()-(e.x+t*Math.sin(e.yaw)),a=c()-(e.z+t*Math.cos(e.yaw)),l=Math.hypot(n,a);l<r&&l>1e-4&&o(n/l,a/l,r-l,i)}}}return i}function r6(e,t,n,r,i,a,o,s){let c=i3[e.type],l=t-e.x,u=r-e.z,d=-(l*i+(n-e.y-.9)*a+u*o),f=I(d,0,s);if(Math.hypot(l+i*f,n-e.y-.9+a*f,u+o*f)>c.L+.6)return-1;let p=Math.cos(e.yaw),m=Math.sin(e.yaw),h=l*p-u*m,g=l*m+u*p,_=i*p-o*m,v=i*m+o*p,y=n-e.y,b=-1;for(let[e,t,n,r,i,o]of c.hull??[[-c.W,.32,-c.L,c.W,1.16,c.L],[-c.W+.12,1.1,-.95,c.W-.12,c.H,1]]){let c=0,l=s;for(let[s,u,d,f]of[[h,_,e,r],[y,a,t,i],[g,v,n,o]]){if(Math.abs(u)<1e-7){(s<d||s>f)&&(l=-1);continue}let e=(d-s)/u,t=(f-s)/u;c=Math.max(c,Math.min(e,t)),l=Math.min(l,Math.max(e,t))}c<=l&&(b<0||c<b)&&(b=c)}return b}function i6(e,t,n){let r=i3[e.type],i=t-e.x,a=n-e.z,o=Math.cos(e.yaw),s=Math.sin(e.yaw);return Math.hypot(Math.max(0,Math.abs(i*o-a*s)-r.W),Math.max(0,Math.abs(i*s+a*o)-r.L))}function a6(e,t=0,n=0){let r=0;return e.seats.forEach((e,t)=>r|=e>=0?1<<t:0),r|=e.flat<<8,[e.id,Math.round(e.x*50),Math.round(e.y*50),Math.round(e.z*50),Math.round(e.yaw*1e3),Math.round(e.pitch*1e3),Math.round(e.roll*1e3),Math.round(e.v*20),Math.round(e.steer*100),e.dead?-1:Math.ceil(e.hp/i3[e.type].hp*100),e.seats[0],r,t?Math.max(0,Math.min(900,Math.round((n-t)*1e3))):0]}function o6(e,t){return{id:e[t],x:e[t+1]/50,y:e[t+2]/50,z:e[t+3]/50,yaw:e[t+4]/1e3,pitch:e[t+5]/1e3,roll:e[t+6]/1e3,v:e[t+7]/20,steer:e[t+8]/100,hp:e[t+9],driver:e[t+10],mask:e[t+11]&255,flat:e[t+11]>>8,age:e[t+12]/1e3}}function s6(e,t,n=.34){for(let r of e){let e=t.x-r.x,i=t.z-r.z;if(e*e+i*i>30||t.y>r.y+1.7||t.y<r.y-1.6)continue;let a=i3[r.type],o=Math.cos(r.yaw),s=Math.sin(r.yaw),c=e*o-i*s,l=e*s+i*o,u=a.W+n-Math.abs(c),d=a.L+n-Math.abs(l);u<=0||d<=0||(u<d?c+=Math.sign(c||1)*u:l+=Math.sign(l||1)*d,t.x=r.x+c*o+l*s,t.z=r.z-c*s+l*o)}}var X=()=>new F,Z=X(),c6=X(),l6=X(),u6=X(),d6=X(),f6=new ht,p6=new ht,m6=new ht,h6=new ht,g6=new v(0,0,0,`YXZ`),_6=[0xffffff,0x9a3226,2774426],eb=class{gunMat(t){let n=r[e(t).gun].id,i=this.guns.get(n);return i||(this.guns.set(n,i=d0()),this.adopt(i),p0(i,n)),i}constructor(e,t,n){this.A=e,this.adopt=t,this.guns=new Map,this.gear=[],this.helmetGeo=[],this.helmetFar=[[],[]],this.bagGeo=[],this.ground=null,this.gait={},this.avatar=new me(e.avatar,t,n),_6.forEach(e=>{let r=new _t({color:e,roughness:.8,metalness:.02,vertexColors:!0});t(r);let i=r.onBeforeCompile;r.onBeforeCompile=(e,t)=>{i.call(r,e,t),e.uniforms.uCam3={value:n},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vGp;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vGp = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uCam3; varying vec3 vGp;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          vec2 gq = vec2(vGp.x + vGp.z * 0.8, vGp.y - vGp.z * 0.35); float weave = texture2D(uCam3, gq * 36.0).g, stain = texture2D(uCam3, gq * 3.1).r;
          diffuseColor.rgb *= (0.84 + 0.32 * weave) * (0.80 + 0.36 * stain);`)},r.customProgramCacheKey=()=>`br-gear2`,this.gear.push(r)});for(let e=0;e<4;e++)this.helmetGeo.push(iy(e)),this.helmetFar.forEach((t,n)=>t.push(ry(e,n+1))),this.bagGeo.push(oy(e,!1))}},tb=[`Spine`,`Spine1`,`Spine2`],nb=1.35,rb=0,ib=[`idle`,`walk`,`jog`,`sprint`,`crouch`,`sneak`,`swimIdle`,`swim`,`air`,`climb`],ab=[`walk`,`jog`,`sprint`,`sneak`],ob={walk:1.2,jog:4.3,sprint:6.4,sneak:1.15},sb=7.4,cb=[`drink`,`throw`,`pickup`,`punch`],lb=/Spine|Neck|Head|Shoulder|Arm|Hand/,ub=new F(0,1,0),db=new B,fb=class{join(e){if(e===this.side)return;this.side=e,this.wornKind=[-1,-1,-1];let t=this.dress;t&&e!==-1&&(t.look=n(t.look,e),t.geo=this.K.avatar.geometry(t.look,t.helmet),t.mesh.geometry=t.geo[Math.min(2,Math.max(0,this.lod))])}constructor(e,t,n=-1){this.K=e,this.zed=n,this.root=new C,this.pivot=new C,this.act={},this.W={idle:1,walk:0,jog:0,sprint:0,crouch:0,sneak:0,swimIdle:0,swim:0,air:0,climb:0},this.over={drink:0,throw:0,pickup:0,punch:0},this.B={},this.gunId=null,this.body=[],this.hipYaw=0,this.turning=0,this.low=1,this.crouch=0,this.gl=0,this.gr=0,this.prone=0,this.swim=0,this.air=0,this.lastY=0,this.vy=0,this.bank=0,this.surge=0,this.lastV=0,this.lastYaw=0,this.dead=0,this.recoil=0,this.gait=0,this.crawlT=0,this.bodyYaw=0,this.slope=0,this.roll=0,this.cradle=0,this.lame=0,this.strokeT=0,this.steps=0,this.phase=0,this.lean=0,this.rlT=-1,this.gesture=null,this.bones=null,this.hipAt=new F,this.muzzle=new F,this.first=!0,this.side=-1,this.dress=null,this.reach=[0,0],this.size=1,this.jolt=new F,this.blow=0,this.blowDur=1,this.roar=0,this.side2=1,this.att=0,this.bits=null,this.lod=-1,this.wornKind=[-1,-1,-1],this.cloth=``,this.shade=!0,this.shadeKit=!0,this.rag=null,this.push=new F,this.vel=new F,this.toolMesh=null,n>=0&&this.root.scale.setScalar(this.size=aa[n].size),this.model=nt(e.A.soldier.scene),this.model.traverse(e=>{e.name.startsWith(`mixamorig`)&&(this.B[e.name.replace(`mixamorig`,``).replace(`:`,``)]=e)});let r=e.avatar.body(t);for(let[e,t]of Object.entries(r.move))this.B[e]?.position.fromArray(t);this.model.scale.setScalar(r.scale),this.reach=r.hand;let i=e.avatar.geometry(t,!1),a=new N(i[0],n>=0?e.avatar.zed:e.avatar.mat);a.bind(e.avatar.skeleton(t,this.B),new ir),a.boundingSphere=new d(new F(0,1,0),2),a.castShadow=a.receiveShadow=!0,a.frustumCulled=!1,m_(a),this.model.add(a),this.body.push(a),this.dress={mesh:a,look:t,helmet:!1,geo:i},this.model.rotation.y=rb,this.pivot.add(this.model),this.root.add(this.pivot),this.mixer=new oe(this.model);for(let t of e.A.soldier.animations)this.act[t.name]=this.mixer.clipAction(t);e.axes||this.measureAxes();for(let e of ib)this.act[e].play(),this.act[e].setEffectiveWeight(+(e===`idle`));for(let t of cb){let n=e.A.soldier.animations.find(e=>e.name===t),r=new at(t+`+`,n.duration,n.tracks.filter(e=>lb.test(e.name))),i=this.act[t]=this.mixer.clipAction(r);i.play(),i.timeScale=0,i.setEffectiveWeight(0)}this.gun=new pr(new B,e.gunMat(t)),m_(this.gun),this.gun.castShadow=!0,this.gun.visible=!1,this.gun.frustumCulled=!1,this.root.add(this.gun),this.helmet=new pr(e.helmetGeo[1],e.gear[0]),this.bag=new pr(e.bagGeo[1],e.gear[0]),this.vest=new N(db,e.gear[0]),this.vest.bind(a.skeleton,new ir),this.vest.boundingSphere=a.boundingSphere,this.vest.frustumCulled=!1,this.vest.receiveShadow=!0,this.model.add(this.vest),this.root.add(this.helmet,this.bag);for(let e of[this.helmet,this.bag,this.vest])e.visible=!1,e.castShadow=!0;this.setLod(0)}measureAxes(){this.model.updateMatrixWorld(!0);let e=(e,t,n)=>{let r=this.B[e];return r.getWorldQuaternion(f6).invert(),r.getWorldPosition(Z),this.B[t].getWorldPosition(c6),[c6.sub(Z).normalize().applyQuaternion(f6).clone(),n.clone().applyQuaternion(f6).normalize()]},t=new F(0,-1,0),[n,r]=e(`RightHand`,`RightHandMiddle1`,t),[i,a]=e(`LeftHand`,`LeftHandMiddle1`,t);this.K.axes={rf:n,rp:r,lf:i,lp:a};for(let e of ab){let t=this.act[e],n=t.getClip().duration;t.play();let r=[],i=[],a=0,o=1,s=0;for(let e=0;e<=48;e++){t.time=n*e/48*.9999,this.mixer.update(0),this.model.updateMatrixWorld(!0),s+=this.B.Hips.getWorldPosition(Z).y/49,this.B.LeftToeBase.getWorldPosition(Z),this.B.RightToeBase.getWorldPosition(c6),r.push(c6.z-Z.z);let c=Z.y<c6.y?1:2,l=c===1?Z.z:c6.z;e&&c===o&&i.push((l-a)*48/n),o=c,a=l}t.stop(),i.sort((e,t)=>e-t),this.K.gait[e]={dur:n,at:r.indexOf(Math.max(...r))/48,v:e===`sprint`?sb:Math.max(.3,i[Math.floor(i.length*.6)]),hip:s/(this.model.scale.y*this.size)}}}kick(){this.recoil=1}flinch(e,t,n){this.jolt.set(e,0,t).multiplyScalar(n)}strike(e){this.blow=1e-4,this.blowDur=e,this.side2=-this.side2}bellow(){this.roar=1.5}shamble(e,t,n,r,i){let a=this.B,o=this.root.id,s=performance.now()*.001+o%97*1.37,c=aa[this.zed].id,l=c===`brute`||c===`boss`,u=I((i-2.6)/1.6,0,1),d=this.size;this.blow&&(this.blow+=t/this.blowDur,this.blow>=1&&(this.blow=0)),this.roar=Math.max(0,this.roar-t);let f=I(this.roar*2.2,0,1)*I((1.5-this.roar)*5,0,1),p=this.blow,m=p?an.smoothstep(p,0,.34)-an.smoothstep(p,.36,.52):0,h=p?an.smoothstep(p,.36,.52)-an.smoothstep(p,.62,1):0,g=Math.sin(this.gait*Math.PI*2),_=(l?.16:.24+o*7%10*.014)+u*.2+h*.42-m*.34-f*.55;this.spin(`Spine`,n,-_*.4),this.spin(`Spine1`,n,-_*.34),this.spin(`Spine2`,n,-_*.26);let v=(1-u)*(l?.05:.11);this.spin(`Spine`,r,g*v+(o%5-2)*.035),this.spin(`Spine2`,ub,Math.sin(s*.9)*.08+g*.1*u),this.spin(`Neck`,n,_*.55+Math.sin(s*1.7)*.05+f*.25),this.spin(`Head`,n,_*.3+f*.3),this.spin(`Head`,r,(o%7-3)*.09+Math.sin(s*.63)*.12),this.spin(`Head`,ub,Math.sin(s*.41)*.16*(1-u));for(let[e,t]of[[`Left`,-1],[`Right`,1]]){let i=t===this.side2?1:.55;a[e+`Arm`].getWorldPosition(Z);let c=Math.sin(s*(1.1+t*.17)+t)*.05,p=l?.2:.4-u*.08,g=(l?-.42:-.14-(t>0?.1:0)*(o%3-.4))+c,_=t*(l?.24:.03+o%4*.02);if(u>.05){let e=Math.sin(this.gait*Math.PI*2+(t>0?0:Math.PI));p=y(p,.16+e*.26,u*.8),g=y(g,-.26+Math.max(0,e)*.2,u*.8),_=y(_,t*.16,u*.8)}p+=-m*.18*i+h*.24*i,g+=m*.62*i-h*.3*i+f*.06,_+=t*(m*.12-h*.12*i)+t*f*.36,p-=f*.3;let v=X().copy(Z).addScaledVector(n,_*d).addScaledVector(r,p*d);v.y+=g*d,this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,v,X().copy(n).multiplyScalar(t*(.9+m)).addScaledVector(ub,-.7+m*.9));let b=this.K.axes;this.hand(e+`Hand`,e===`Left`?b.lf:b.rf,e===`Left`?b.lp:b.rp,X().copy(r).addScaledVector(ub,-.55+m*1.2-h*.4),X().copy(ub).multiplyScalar(-1).addScaledVector(r,-.4)),[`Index`,`Middle`,`Ring`,`Pinky`].forEach((t,n)=>{for(let r=1;r<=3;r++)a[`${e}Hand${t}${r}`]?.quaternion.setFromAxisAngle(u6.set(0,0,1),.32+(o+n*3+r)%4*.13+h*.4)})}}play(e,t){this.gesture={n:e,t:0,dur:t}}setGun(e,t=0){if(e===this.gunId&&t===this.att||(this.gunId=e,this.att=t,this.gun.visible=!!e,!e))return;this.gun.geometry=this.gunGeo(e);let n=t?l0(e,t):null;n&&!this.bits&&(this.bits=new pr(n,this.gun.material),this.bits.frustumCulled=!1,this.gun.add(this.bits)),this.bits&&(this.bits.visible=!!n,n&&(this.bits.geometry=n))}aim(e,t,n){e3(e,t,n)}ik(e,t,n,r,i){t3(this.B[e],this.B[t],this.B[n],r,i)}hand(e,t,n,r,i){r3(this.B[e],t,n,r,i)}wear(e,t,n,r){let i=this.side<0?r:0;t.material=this.K.gear[this.side<0?0:1+this.side],this.wornKind[e]!==i&&(this.wornKind[e]=i,t.geometry=this.lod>0?e===1?this.K.helmetFar[Math.min(1,this.lod-1)][i]:d_(n[i],this.lod===1?.03:.075):n[i])}wearCloth(e,t,n=!1){let[r,i]=this.side<0?[e||-1,t||-1]:[e?0:-1,t?0:-1];if(this.vest.visible=r>=0||i>=0,!this.vest.visible||!this.dress)return;let a=this.dress.look,o=`${a},${r},${i},${this.lod},${this.side}`;if(o===this.cloth)return;let s=d2(()=>this.K.avatar.torso(a),this.K.avatar.cut(a),r,i,I(this.lod,0,2),n);s!==void 0&&(this.cloth=o,this.vest.material=this.K.gear[this.side<0?0:1+this.side],this.vest.geometry=s??db)}setLod(e){e!==this.lod&&(this.lod=e,this.dress&&(this.dress.mesh.geometry=this.dress.geo[Math.min(2,e)]),this.gunId&&(this.gun.geometry=this.gunGeo(this.gunId)),this.wornKind=[-1,-1,-1])}prepare(){this.dress&&this.K.avatar.geometry(this.dress.look,!0),this.wearCloth(1,0,!0),this.vest.visible=!1;for(let e of[1,2,0]){this.setLod(e);for(let e of ua)this.gunGeo(e)}}gunGeo(e){let t=u0(e);return this.lod===2?d_(t,.06):p_(d_(t,this.lod?.03:.004),.06)}setShadow(e,t=!0){if(e!==this.shade||t!==this.shadeKit){this.shade=e,this.shadeKit=t;for(let t of[...this.body,this.gun])t.castShadow=e;for(let n of[this.helmet,this.bag,this.vest])n.castShadow=e&&t}}hit(e,t,n){this.push.set(e,t,n)}update(e,t,n,r=!0){if(e.mode===5&&this.K.ground&&r&&!this.first&&(this.rag||!this.dead)){if(this.setGun(null),this.rag||(this.root.updateMatrixWorld(!0),this.rag=new l_(this.B,this.K.ground,this.vel,this.push),this.push.set(0,0,0)),this.rag.asleep)return;this.rag.step(t),this.rag.apply((e,t,n)=>this.aim(e,t,n)),this.gearUp(e);return}this.rag=null,this.vel.set(e.vx,0,e.vz);let i=this.first,a=e=>i?1:1-Math.exp(-e*t),o=Math.hypot(e.vx,e.vz),s=e.mode===5;e.ride&&(e={...e,yaw:e.ride.yaw,vx:0,vz:0,pitch:0}),i&&(this.lastY=e.y,this.lastYaw=this.hipYaw=this.bodyYaw=e.yaw,this.lastV=o),this.vy+=(I((e.y-this.lastY)/Math.max(t,.004),-20,12)-this.vy)*a(14),this.lastY=e.y;let c=(e,t,n)=>t+(+!!e-t)*a(n),l=!e.ride&&!s;this.crouch=c(e.stance===1&&l&&!e.swim&&!e.sit,this.crouch,9),this.prone=c(e.stance===2&&l&&!e.swim,this.prone,6),this.swim=c(e.swim&&l,this.swim,5),this.air=c(l&&!e.grounded&&!e.swim&&Math.abs(this.vy)>1.2,this.air,11),this.dead+=(+!!s-this.dead)*(i?1:s?1-Math.exp(-7*t):1);let u=s||e.swim||!!e.ride||!!e.tiller||e.using||this.gesture?.n===`throw`||(e.climb??-1)>=0||!!e.cocked;this.setGun(s||e.ride||e.tiller?null:e.gun,e.att??0);let d=!!this.gunId&&!u,f=this.gunId===`pt9`,p=-Math.sin(e.yaw),m=-Math.cos(e.yaw),h=o>.3?(e.vx*p+e.vz*m)/o:1,g=o>.3?(e.vx*-m+e.vz*p)/o:0,_=h<-.25&&!e.swim,v=d&&!f&&this.prone<.5?(e.ads?-.42:-.3)*(1-.65*I((o-4.8)/1.4,0,1)):0,b=o>.35;if(b||this.prone>.3||!l){let t=b?e.swim?Math.atan2(-g,h):I(Math.atan2(-g*(_?-1:1),Math.abs(h)),-1.15,1.15)*(1-this.prone):0,n=e.yaw+t+(Math.abs(g)<.4?v*.3:0);this.hipYaw+=P(n,this.hipYaw)*a(e.swim?4:9),this.turning=0}else{let n=P(e.yaw+v*.55,this.hipYaw);Math.abs(n)>.8&&(this.turning=1),this.turning&&(this.hipYaw+=I(n,-5.2*t,5.2*t),Math.abs(n)<.06&&(this.turning=0))}if(this.prone>.4&&l&&!e.swim){let n=P(e.yaw,this.bodyYaw),r=I(n,-2.3*t,2.3*t);this.bodyYaw+=r;let i=P(e.yaw,this.bodyYaw);Math.abs(i)>.85&&(this.bodyYaw=e.yaw-Math.sign(i)*.85),b||(this.crawlT=(this.crawlT+Math.abs(r)*.28)%1),this.hipYaw=this.bodyYaw}else this.bodyYaw=e.yaw;let x=P(this.hipYaw,e.yaw),S=this.prone,C=(b&&l?o:this.turning&&l?1.1:0)/this.size,w=I(C/.9,0,1),T=I((C-2.4)/1.3,0,1),E=I((C-5.1)/.9,0,1),D=this.crouch,O=(1-this.swim)*(1-this.air),k={idle:O*(1-D)*(1-w*(1-this.prone)),walk:O*(1-D)*w*(1-T)*(1-this.prone),jog:O*(1-D)*w*T*(1-E)*(1-this.prone),sprint:O*(1-D)*w*E*(1-this.prone),crouch:O*D*(1-w),sneak:O*D*w,swimIdle:this.swim*(1-I(o/1.2,0,1)),swim:this.swim*I(o/1.2,0,1),air:this.air*(1-this.swim),climb:0},A=e.climb??-1;if(A>=0){for(let e of ib)k[e]=0;k.climb=1}let j=0;for(let e of ib)j+=this.W[e]+=(k[e]-this.W[e])*a(A>=0||this.W.climb>.05?18:12);let ee=this.K.gait,te=0,M=0,ne=0;for(let e of ab){let t=this.W[e];te+=t*I(C/ob[e],.62,e===`walk`?1.75:e===`sneak`?2.3:1.5)/ee[e].dur,ne+=t*ee[e].v*ee[e].dur,M+=t}te=M>.01?te/M:0;let re=M>.01&&te>0&&b?I(o/(ne/M*te),.6,1.9):1,ie=e.swim?this.strokeT:S>.3?this.crawlT:this.gait;this.gait=(this.gait+t*te*(_?-1:1)+1)%1,e.swim&&(this.strokeT=(this.strokeT+t*I(o/2.6,0,1))%1);let ae=e.swim?this.strokeT:S>.3?(this.crawlT+t*o*1.05)%1:this.gait;Math.floor(ie*2)!==Math.floor(ae*2)&&this.steps++;for(let e of ib){let t=this.act[e];t.setEffectiveWeight(this.W[e]/Math.max(.001,j));let n=ee[e];e===`climb`?(t.timeScale=0,A>=0&&(t.time=Math.min(.999,A)*t.getClip().duration)):n?(t.timeScale=0,t.time=(this.gait+n.at)%1*n.dur*.9999):t.timeScale=e===`swim`?I(o/1.7,.7,1.35):e===`swimIdle`?1.1:1}e.cocked?this.gesture={n:`throw`,t:Math.min(.27,(this.gesture?.n===`throw`?this.gesture.t:0)+t),dur:.9}:this.gesture&&(this.gesture.t+=t)>this.gesture.dur&&(this.gesture=null);for(let t of cb){let n=this.act[t],r=t===`drink`?e.using&&!s:this.gesture?.n===t,i=this.over[t]=c(!!r,this.over[t],10);n.setEffectiveWeight(i<.01?0:i*9);let a=n.getClip().duration;t===`drink`?n.time=i<.01?0:(.5-.5*Math.cos(performance.now()*.0016))*a*.72:this.gesture?.n===t&&(n.time=Math.min(.999,this.gesture.t/this.gesture.dur)*a)}let oe=this.bones??=Object.values(this.B).map(e=>({bn:e,q:e.quaternion.clone()}));if(!i){for(let e of oe)e.bn.quaternion.copy(e.q);this.B.Hips.position.copy(this.hipAt)}this.mixer.update(t);for(let e of oe)e.q.copy(e.bn.quaternion);this.hipAt.copy(this.B.Hips.position),this.phase+=t*o*2.4,this.root.position.set(e.x,e.y,e.z),this.root.rotation.y=this.prone>.4?this.bodyYaw:e.yaw;let se=P(e.yaw,this.lastYaw)/Math.max(t,.004);this.lastYaw=e.yaw;let ce=(o-this.lastV)/Math.max(t,.004);this.lastV=o,this.bank+=(I(se*o*.011,-.16,.16)*O*(1-this.prone)-this.bank)*a(6),this.surge+=(I(ce*.012,-.12,.12)*(_?-1:1)*O*(1-this.prone)-this.surge)*a(7);let le=-1.5*this.prone-(s?1.52*this.dead:0),ue=this.prone>.05&&r&&!!this.K.ground&&!s,N=0;if(ue){let t=-Math.sin(this.root.rotation.y),n=-Math.cos(this.root.rotation.y),r=(r,i)=>I(this.K.ground(e.x+t*r-n*i,e.z+n*r+t*i,e.y)-e.y,-.7,.7),i=r(.75,0),o=r(-.85,0);this.slope+=(I(Math.atan2(i-o,1.6),-.6,.6)-this.slope)*a(8),this.roll+=(I(Math.atan2(r(0,.3)-r(0,-.3),.6),-.5,.5)-this.roll)*a(8),N=-Math.sin(this.slope)*.9}else this.slope=this.roll=0;if(this.pivot.rotation.set(le-this.surge+this.slope*this.prone,0,this.bank+this.roll*this.prone),this.pivot.position.set(0,N*this.prone+.1*this.prone+.12*this.dead+nb*this.swim,.9*this.prone+.8*this.dead),this.model.rotation.y=rb+x*(1-this.prone),this.root.updateMatrixWorld(!0),this.first=!1,s){this.gearUp(e);return}if(!n&&!this.crouch&&!e.ride){d?this.placeGunFar(e):this.gunId&&this.sling(),this.gearUp(e);return}let de=this.B;if(e.ride){this.ridePose(e,p,m),this.gearUp(e);return}let fe=X().set(-m,0,p),F=X().set(p,0,m),pe=r&&!!e.plant&&!!this.K.ground&&e.grounded&&!e.swim&&this.prone<.3,me=this.prone,he=e.sit?0:this.W.idle/Math.max(.001,j)*(d?1:.5),[ge,_e]=[this.W.jog/Math.max(.001,j),this.W.sprint/Math.max(.001,j)],et=e.sit?0:ge+_e,tt=this.root.rotation.y,nt=X().set(Math.cos(tt),0,-Math.sin(tt)),rt=X().set(-Math.sin(tt),0,-Math.cos(tt));if(me>.02)this.crawl(nt,rt,e,o,_,t);else if(r&&(pe||he>.05||et>.05||Math.abs(re-1)>.05)&&this.air<.5&&!e.swim){let t=de.LeftFoot.getWorldPosition(X()),n=de.RightFoot.getWorldPosition(X()),r=de.Hips.getWorldPosition(X());if(b){let i=e.vx/o,a=e.vz/o;for(let e of[t,n]){let t=(e.x-r.x)*i+(e.z-r.z)*a;e.x+=i*t*(re-1),e.z+=a*t*(re-1)}}if(he>.05){let i=Math.cos(this.hipYaw),a=-Math.sin(this.hipYaw),o=.124*this.size,s=(d&&!f?e.ads?.19:.16:.05)*this.size;for(let[e,c]of[[t,-1],[n,1]])e.x=y(e.x,r.x+c*(i*o-a*s),.8*he),e.z=y(e.z,r.z+c*(a*o+i*s),.8*he);r.y+=(d?e.ads?.006:.016:.012)*he*this.size}if(et>.05){let e=(ee.jog.hip*ge+ee.sprint.hip*_e)/et,t=this.model.scale.y*this.size,n=(r.y-this.root.position.y)/t-e;r.y+=(-n*(.62*ge+.4*_e)+.014*et)*t}let i=t=>pe?I(this.K.ground(t.x,t.z,e.y)-e.y,-.5,.5):0;this.gl+=(i(t)-this.gl)*a(16),this.gr+=(i(n)-this.gr)*a(16),r.y+=Math.min(0,this.gl,this.gr)+Math.max(0,Math.min(this.gl,this.gr))-.05*Math.max(0,re-1),de.Hips.parent.worldToLocal(r),de.Hips.position.copy(r);let s=de.LeftFoot.getWorldQuaternion(new ht),c=de.RightFoot.getWorldQuaternion(new ht);de.Hips.updateMatrixWorld(!0),t.y+=this.gl,n.y+=this.gr;let l=this.hipYaw,u=X();for(let[e,r,i,a]of[[`Left`,t,s,-1],[`Right`,n,c,1]])u.set(-Math.sin(l),.2,-Math.cos(l)).addScaledVector(u6.set(Math.cos(l),0,-Math.sin(l)),a*(.08+.3*D)),this.ik(e+`UpLeg`,e+`Leg`,e+`Foot`,r,u),this.turnTo(e+`Foot`,i)}else this.gl=this.gr=0;e.sit&&this.seat(e.sit);let it=me>.5?0:I(e.pitch,-1.1,1.1)*(1-this.swim);if(this.lean+=((e.lean??0)-this.lean)*a(11),!e.swim){let t=d?(e.ads?.12*(1-D):.05)+.09*T*w*(1-E*1.6)-.2*D:0,n=(v-x)*(1-me);if(tb.forEach((e,r)=>{this.spin(e,ub,n*[.26,.34,.4][r]),this.spin(e,fe,(it*.7-t)*[.28,.34,.38][r]),Math.abs(this.lean)>.01&&this.spin(e,F,this.lean*.62/3)}),d&&me<.5){de.LeftArm.getWorldPosition(c6),de.RightArm.getWorldPosition(Z);let t=I(P(e.yaw+v,Math.atan2(c6.z-Z.z,Z.x-c6.x)),-.9,.9)*(b?.8*w:0)*(1-me);this.spin(`Spine1`,ub,t*.5),this.spin(`Spine2`,ub,t*.5)}}if(me>.3){let t=this.crawlT*Math.PI*2,n=I(o/.6,0,1)*me;for(let[t,n]of[[`Spine`,.03],[`Spine1`,.08],[`Spine2`,.12],[`Neck`,.45],[`Head`,.42+I(e.pitch,-.3,.6)*.5]])this.spin(t,nt,n*me);this.spin(`Spine1`,rt,Math.sin(t)*.11*n),this.spin(`Spine2`,ub,Math.sin(t)*.17*n),this.spin(`Neck`,ub,-Math.sin(t)*.12*n+P(e.yaw,tt)*.4),this.spin(`Head`,ub,P(e.yaw,tt)*.6)}else if(this.swim>.4)this.spin(`Head`,fe,.35*I(o/1.2,0,1));else{let t=d&&!f&&e.ads?1:0;for(let[n,r]of[[`Neck`,.45],[`Head`,.55]])this.spin(n,ub,(-v+(e.gaze??0))*r),this.spin(n,fe,it*.28*r-t*.1*r),t&&this.spin(n,F,.2*r)}let at=e.tired??0;if(at>.02&&me<.3&&!e.swim){let e=Math.sin(performance.now()*.0066+this.root.id),t=1-E*.6;this.spin(`Spine`,fe,-at*(.07+.02*e)*t),this.spin(`Spine2`,fe,at*.045*e*t),this.spin(`LeftShoulder`,F,-at*(.05+.05*e)*t),this.spin(`RightShoulder`,F,at*(.05+.05*e)*t),this.spin(`Neck`,fe,-at*.05*e)}if(this.lame+=((e.limp&&!e.swim&&me<.4?I(o/2,0,1):0)-this.lame)*(1-Math.exp(-6*t)),this.lame>.02){let e=Math.max(0,Math.sin(this.gait*Math.PI*2));this.spin(`Spine`,F,this.lame*(e*.17-.03)),this.spin(`Spine`,fe,-this.lame*(.07+e*.08)),this.spin(`Neck`,F,-this.lame*e*.1)}let ot=this.jolt.length();if(ot>.01){let e=u6.set(this.jolt.z/ot,0,-this.jolt.x/ot).clone();this.spin(`Spine1`,e,ot*.16),this.spin(`Spine2`,e,ot*.2),this.spin(`Head`,e,-ot*.14),this.jolt.multiplyScalar(Math.exp(-8*t))}if(this.zed>=0&&!e.swim&&me<.4)this.shamble(e,t,fe,F,o);else if(d)this.holdGun(e,t,T*w,fe,v);else if(this.gunId&&this.sling(),e.tiller)this.ik(`RightArm`,`RightForeArm`,`RightHand`,X().set(e.tiller.x,e.tiller.y,e.tiller.z),X().copy(fe).add(u6.set(-p*.6,-.4,-m*.6)));else if(me>.4&&!e.using)for(let[e,t]of[[`Left`,-1],[`Right`,1]]){de[e+`Arm`].getWorldPosition(Z);let n=Math.sin(this.crawlT*Math.PI*2+(t>0?Math.PI:0))*I(o,0,1),r=X().copy(Z).addScaledVector(nt,t*.04).addScaledVector(rt,.3+n*.2);r.y=this.root.position.y+.05+Math.max(0,n)*.05,this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,r,X().copy(nt).multiplyScalar(t).addScaledVector(ub,-.6))}this.gearUp(e)}spin(e,t,n){Math.abs(n)<5e-4||(this.B[e].getWorldQuaternion(p6).premultiply(f6.setFromAxisAngle(t,n)),this.turnTo(e,p6))}turnTo(e,t){let n=this.B[e];n.parent.getWorldQuaternion(f6).invert(),n.quaternion.copy(f6.multiply(t)),n.updateMatrixWorld(!0)}crawl(e,t,n,r,i,a){let o=this.B,s=this.prone,c=I(r/.7,0,1);this.crawlT=(this.crawlT+a*r*1.05*(i?-1:1)+1)%1;let l=this.crawlT*Math.PI*2,u=this.root.position.y,d=e=>this.K.ground?u+I(this.K.ground(e.x,e.z,n.y)-n.y,-.7,.7):u;this.spin(`Hips`,t,Math.sin(l)*.17*c*s),this.spin(`Hips`,ub,Math.cos(l)*.12*c*s);for(let[n,r]of[[`Left`,-1],[`Right`,1]]){let i=Math.max(0,Math.sin(l+(r>0?Math.PI:0)))*c;o[n+`Foot`].getWorldPosition(c6),o[n+`UpLeg`].getWorldPosition(Z);let a=X().copy(Z).addScaledVector(t,-.86+i*.5).addScaledVector(e,r*(.17+i*.16));a.y=d(a)+.09+i*.03,a.lerp(c6,1-s),this.ik(n+`UpLeg`,n+`Leg`,n+`Foot`,a,X().copy(e).multiplyScalar(r).addScaledVector(ub,-.12));let u=o[n+`Foot`];u.getWorldPosition(Z),o[n+`ToeBase`].getWorldPosition(c6),this.aim(u,o[n+`ToeBase`],X().copy(Z).addScaledVector(t,-.1).addScaledVector(e,r*.09).addScaledVector(ub,-.05).lerp(c6,1-s))}}sling(){let e=this.B.Spine2;e.getWorldQuaternion(p6),e.getWorldPosition(Z);let t=this.bag.visible;Z.add(u6.set(t?.2:.02,.2,t?-.2:-.19).applyQuaternion(p6)),this.gun.position.copy(this.root.worldToLocal(Z)),p6.multiply(f6.setFromAxisAngle(u6.set(0,0,1),t?.08:.42)).multiply(f6.setFromAxisAngle(u6.set(1,0,0),-Math.PI/2)).multiply(f6.setFromAxisAngle(u6.set(0,0,1),Math.PI/2)),this.root.getWorldQuaternion(f6).invert(),this.gun.quaternion.copy(f6.multiply(p6))}seat(e){let t=this.B,n=e.yaw+I(P(this.hipYaw,e.yaw),-.8,.8),r=X().set(-Math.sin(n),0,-Math.cos(n)),i=X().set(Math.cos(n),0,-Math.sin(n)),a=(e,t,n)=>X().copy(this.root.position).addScaledVector(i,e).addScaledVector(r,n).addScaledVector(ub,t),o=a(0,e.h,-.04);t.Hips.parent.worldToLocal(o),t.Hips.position.copy(o),t.Hips.updateMatrixWorld(!0);for(let[t,n]of[[`Left`,-1],[`Right`,1]])this.ik(t+`UpLeg`,t+`Leg`,t+`Foot`,a(n*e.w,e.y,e.feet),X().copy(r).addScaledVector(ub,.7).addScaledVector(i,n*.25))}ridePose(e,t,n){let r=this.B,i=X().set(-n,0,t),a=(e,r,a)=>X().copy(this.root.position).addScaledVector(i,e).add(u6.set(t*a,r,n*a)),o=i3[e.ride.type].helm,s=a(0,o?o.hip[0]:.66,o?o.hip[1]:-.12);r.Hips.parent.worldToLocal(s),r.Hips.position.copy(s),r.Hips.updateMatrixWorld(!0);for(let[e,r]of[[`Left`,-1],[`Right`,1]])this.ik(e+`UpLeg`,e+`Leg`,e+`Foot`,o?a(r*o.foot[0],o.foot[1],o.foot[2]):a(r*.19,.19,.06),X().set(t,.35,n).addScaledVector(i,r*.35));for(let e of[`Spine`,`Spine1`,`Spine2`]){let t=r[e];t.getWorldQuaternion(p6),p6.premultiply(f6.setFromAxisAngle(i,-.07)),t.parent.getWorldQuaternion(f6).invert(),t.quaternion.copy(f6.multiply(p6)),t.updateMatrixWorld(!0)}let c=e.ride.steer*.12;for(let[e,s]of[[`Left`,-1],[`Right`,1]]){this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,o?a(s*o.hand[0],o.hand[1],o.hand[2]-s*c):a(s*.31,.885,.44-s*c),X().copy(i).multiplyScalar(s*.8).add(u6.set(0,-.6,0)));let l=this.K.axes;this.hand(e+`Hand`,e===`Left`?l.lf:l.rf,e===`Left`?l.lp:l.rp,X().set(t,-.35,n),X().set(t*-.35,-1,n*-.35));for(let t of[`Index`,`Middle`,`Ring`,`Pinky`])for(let n=1;n<=3;n++)r[`${e}Hand${t}${n}`]?.quaternion.setFromAxisAngle(u6.set(0,0,1),.95)}}gearUp(e){let t=this.B;if(this.dress&&this.dress.helmet!==!!e.helmet&&(this.dress.helmet=!!e.helmet,this.dress.geo=this.K.avatar.geometry(this.dress.look,this.dress.helmet),this.dress.mesh.geometry=this.dress.geo[Math.min(2,Math.max(0,this.lod))]),this.wearCloth(e.vest,e.bag),this.fist(e),e.helmet){this.helmet.visible=!0,this.wear(1,this.helmet,this.K.helmetGeo,e.helmet),t.Head.getWorldQuaternion(f6),t.Head.getWorldPosition(Z);let n=this.side<0?e.helmet:0;Z.add(u6.set(0,[.11,.108,.11,.112][n],.016).applyQuaternion(f6)),this.helmet.scale.setScalar([.87,.9,.87,.86][n]),this.root.worldToLocal(Z),this.helmet.position.copy(Z),this.root.getWorldQuaternion(p6).invert(),this.helmet.quaternion.copy(p6.multiply(f6))}else this.helmet.visible=!1;if(e.bag){this.bag.visible=!0,this.wear(2,this.bag,this.K.bagGeo,e.bag);let n=[.86,.82,.86,.92][e.bag]??.86,r=this.K.avatar.body(this.dress.look).scale,i=this.vest.skeleton,a=this.K.avatar.D.meta.bones,o=c2(()=>this.K.avatar.torso(this.dress.look),this.K.avatar.cut(this.dress.look)),s=[.073,.05,.073,.125][e.bag]+(e.vest?.022:.004);t.Spine2.updateWorldMatrix(!0,!1),Z.set(0,0,0);for(let e of[`Spine1`,`Spine2`]){let t=a.indexOf(e);u6.set(0,o[0],o[1]+s/r).applyMatrix4(i.boneInverses[t]).applyMatrix4(i.bones[t].matrixWorld),Z.addScaledVector(u6,.5)}t.Spine1.getWorldQuaternion(f6),t.Spine2.getWorldQuaternion(p6),f6.slerp(p6,.5),f6.multiply(p6.setFromAxisAngle(u6.set(1,0,0),o[2])),this.root.worldToLocal(Z),this.bag.position.copy(Z),this.bag.scale.setScalar(n),this.root.getWorldQuaternion(p6).invert(),this.bag.quaternion.copy(p6.multiply(f6))}else this.bag.visible=!1}fist(e){if(!e.mel||this.gunId||e.mode!==4||e.swim||e.ride||e.using){this.toolMesh&&(this.toolMesh.visible=!1);return}let t=this.toolMesh??=(()=>{let e=new pr(new B,this.gun.material);return e.castShadow=!0,this.root.add(e),e})();t.visible=!0,t.geometry=a4(e.mel);let n=this.B.RightHand;n.updateWorldMatrix(!0,!1),n.getWorldQuaternion(f6);let r=u6.copy(this.K.axes.rf).applyQuaternion(f6).normalize(),i=d6.copy(this.K.axes.rp).applyQuaternion(f6).normalize(),a=X().crossVectors(r,i).normalize(),o=X().copy(r),s=X().crossVectors(o,a);n.getWorldPosition(Z).addScaledVector(r,.085).addScaledVector(i,.026),t.position.copy(this.root.worldToLocal(Z)),p6.setFromRotationMatrix(new ir().makeBasis(o,a,s)),this.root.getWorldQuaternion(f6).invert(),t.quaternion.copy(f6.multiply(p6));for(let e of[`Index`,`Middle`,`Ring`,`Pinky`])for(let t=1;t<=3;t++)this.B[`RightHand${e}${t}`]?.quaternion.setFromAxisAngle(u6.set(0,0,1),1.15)}placeGunFar(e){this.gunId&&(this.gun.position.set(.12,1.32*(1-this.prone)+.3*this.prone,-.3-this.prone*.4),this.gun.rotation.set(e.pitch,0,0),this.muzzle.copy(this.gun.position).add(u6.set(0,0,-.7)).applyMatrix4(this.root.matrixWorld))}holdGun(e,t,n,r,i){let a=this.B,o=this.K,s=this.gunId,c=s===`pt9`;this.recoil*=Math.exp(-13*t);let l=this.prone,u=Math.hypot(e.vx,e.vz);this.cradle+=(+(l>.6&&u>.22&&!e.ads&&this.recoil<.1&&!e.reloading)-this.cradle)*(1-Math.exp(-8*t));let d=l>.5||e.ads?0:e.rest?1.22:I(.3+n*.62,0,1);this.low+=((this.recoil>.15?0:d)-this.low)*(1-Math.exp(-(this.recoil>.15?30:9)*t));let f=this.low;this.rlT=e.reloading?this.rlT<0?0:this.rlT+t*1e3/U[s].reload:-1;let p=e.reloading?I(this.rlT,0,1):0,m=(e,t)=>an.smoothstep(p,e,t),h=m(0,.12)-m(.88,1),g=this.gait*Math.PI*2,_=Math.sin(g)*n*f,v=Math.cos(g*2)*n,b=Math.sin(performance.now()*.0013+this.root.id)*(1-n),x=I(e.pitch,-1.2,1.2);g6.set(x*(1-f*.6)-f*(c?.5:.52)+h*.32+this.recoil*.05+b*.008*(1-l)+v*.03*f,e.yaw+f*(c?.1:.74)+_*.12,h*-.42+f*.16+_*.08),m6.setFromEuler(g6),h6.setFromEuler(g6.set(x*(1-l*.4),e.yaw,0)),a.RightArm.getWorldPosition(Z),a.LeftArm.getWorldPosition(c6);let S=l6.addVectors(Z,c6).multiplyScalar(.5).clone(),C=X();if(c)C.copy(S).add(u6.set(.05,.04-f*.24,-.44+f*.12+this.recoil*.03).applyQuaternion(h6));else{let e=X().copy(Z).lerp(S,.28),t=X().copy(S).add(u6.set(.13,0,-.02).applyQuaternion(h6));e.lerp(t,.38),C.copy(e).add(u6.set(.015-f*.05,.055-f*.2+v*.014*f,-.235-f*.03+this.recoil*.04).applyQuaternion(h6)),C.y=y(C.y,this.root.position.y+.3,l)}if(this.cradle>.01&&!c){let t=Math.sin(this.crawlT*Math.PI*2),n=this.root.rotation.y,r=u6.set(-Math.sin(n),0,-Math.cos(n)),i=X().copy(S).addScaledVector(r,.27+.1*t).addScaledVector(d6.set(Math.cos(n),0,-Math.sin(n)),.17);i.y=(o.ground?this.root.position.y+I(o.ground(i.x,i.z,e.y)-e.y,-.7,.7):this.root.position.y)+.15+.035*Math.abs(Math.cos(this.crawlT*Math.PI*2)),C.lerp(i,this.cradle),m6.slerp(f6.setFromEuler(g6.set(.06,n+1.12+.42*t,-.35)),this.cradle)}let w=r0[s],T=X().set(.66,.16,-.73).applyQuaternion(m6).normalize(),E=e=>e.set(w.l[0],w.l[1]-(c?.03:.034),w.l[2]).applyQuaternion(m6).add(C).addScaledVector(T,-.088+this.reach[1]);if(!e.reloading&&this.cradle<.05){let e=c6.distanceTo(a.LeftForeArm.getWorldPosition(u6))+u6.distanceTo(a.LeftHand.getWorldPosition(d6)),t=E(d6).sub(c6),n=t.length()-e*.97;n>0&&C.addScaledVector(t.normalize(),-Math.min(n,.22))}this.gun.position.copy(C),this.root.worldToLocal(this.gun.position),this.root.getWorldQuaternion(p6).invert(),this.gun.quaternion.copy(p6.multiply(m6)),this.muzzle.copy(s0(s,this.att,u6)).applyQuaternion(m6).add(C);let D=(e,t,n,r)=>X().set(e[0]+t,e[1]+n,e[2]+r).applyQuaternion(m6).add(C),O=X().set(0,-1,0),k=X().copy(r).multiplyScalar(.62+l*.4).addScaledVector(O,.9),A=X().copy(r).multiplyScalar(-.35-l*.4).addScaledVector(O,1),j=X().set(-.12,.28,-.95).applyQuaternion(m6);this.ik(`RightArm`,`RightForeArm`,`RightHand`,D(w.r,.022,-.035,.075).addScaledVector(j,this.reach[0]),k),this.hand(`RightHand`,o.axes.rf,o.axes.rp,j,X().set(-1,-.1,.12).applyQuaternion(m6));let ee=E(X());if(h>.01){let t=D([0,-.15,w.r[2]-.13],-.03,-.05,.07),n=a.Hips.getWorldPosition(X()).addScaledVector(r,-.2).add(u6.set(-Math.sin(e.yaw+i)*.12,.1,-Math.cos(e.yaw+i)*.12)),o=D([-.05,.03,w.r[2]-.08],-.03,-.02,.07);ee.lerp(t,m(.02,.14)).lerp(n,m(.2,.36)-m(.42,.6)).lerp(o,m(.68,.78)-m(.86,.94)),p>.9&&ee.lerp(E(X()),m(.9,1))}this.ik(`LeftArm`,`LeftForeArm`,`LeftHand`,ee,A),this.hand(`LeftHand`,o.axes.lf,o.axes.lp,T,X().set(-.12,.98,.1).applyQuaternion(m6));for(let e of[`Left`,`Right`])for(let t of[`Index`,`Middle`,`Ring`,`Pinky`])for(let n=1;n<=3;n++){let r=a[`${e}Hand${t}${n}`];r&&r.quaternion.setFromAxisAngle(u6.set(0,0,1),e===`Right`?t===`Index`?.55:1:[.62,1.05,.72][n-1])}}dispose(){this.mixer.stopAllAction(),this.body.forEach(e=>e.skeleton.dispose()),this.root.removeFromParent()}},pb=new WeakMap;function mb(e){let t=pb.get(e);if(t)return t;let n={x:[],z:[],e:[]},r=[];e.roads.forEach((e,t)=>{let i=e.pts.length/2,a=-1;for(let o=0;o<i;o+=4){let s=Math.min(o,i-1),c=n.x.length;if(n.x.push(e.pts[s*2]),n.z.push(e.pts[s*2+1]),n.e.push([]),r.push(t),a>=0){let e=Math.hypot(n.x[c]-n.x[a],n.z[c]-n.z[a]);n.e[c].push([a,e]),n.e[a].push([c,e])}a=c}});for(let e=0;e<n.x.length;e++)for(let t=e+1;t<n.x.length;t++){if(r[e]===r[t])continue;let i=Math.hypot(n.x[e]-n.x[t],n.z[e]-n.z[t]);i<11&&(n.e[e].push([t,i+2]),n.e[t].push([e,i+2]))}return pb.set(e,n),n}function hb(e,t,n,r,i){let a=mb(e),o=(e,t)=>{let n=0,r=1e9;for(let i=0;i<a.x.length;i++){let o=(a.x[i]-e)**2+(a.z[i]-t)**2;o<r&&(r=o,n=i)}return n},s=o(t,n),c=o(r,i),l=new Float64Array(a.x.length).fill(1e9),u=new Int32Array(a.x.length).fill(-1),d=[[0,s]];for(l[s]=0;d.length;){let e=0;for(let t=1;t<d.length;t++)d[t][0]<d[e][0]&&(e=t);let[t,n]=d[e];if(d[e]=d[d.length-1],d.pop(),n===c)break;if(!(t>l[n]))for(let[e,r]of a.e[n])t+r<l[e]&&(l[e]=t+r,u[e]=n,d.push([l[e],e]))}let f=[];for(let e=c;e>=0;e=u[e])f.push({x:a.x[e],z:a.z[e]});return f.reverse(),f.map((e,t)=>{let n=f[Math.max(0,t-1)],r=f[Math.min(f.length-1,t+1)],i=Math.hypot(r.x-n.x,r.z-n.z)||1;return{x:e.x+(r.z-n.z)/i*1.7,z:e.z-(r.x-n.x)/i*1.7}})}function gb(e){let t=E(e^15470)();return t<.45?`clear`:t<.66?`golden`:t<.81?`mist`:`rain`}var _b={clear:1,golden:.95,mist:.55,rain:.75,night:.5},e8=[{calm:95,warn:45,n:6,dps:.8},{calm:45,warn:40,n:4,dps:1.4},{calm:36,warn:36,n:3,dps:2.6},{calm:30,warn:34,n:3,dps:4},{calm:26,warn:32,n:3,dps:5.6},{calm:24,warn:30,n:2,dps:7}],t8={calm:30,close:62,dps:7.5},n8=.45,r8={first:.3,full:13},i8=e=>r8.first+(1-r8.first)*I(e/r8.full,0,1),a8=.5,o8=(e,t,n)=>{if(e.ring)return Math.hypot(t-e.x,n-e.z)>e.ring;let r=oi(t,n);return e.shut>>r&1?!0:e.k>=1?!1:e.k<=.001||!!(e.shut>>oi(e.x+(t-e.x)/e.k,e.z+(n-e.z)/e.k)&1)},s8=new WeakMap;function c8(e){let t=s8.get(e);if(t)return t;let n=mt.length,r=new Int8Array(16384).fill(-1),i={near:Array.from({length:n},()=>[]),land:Array(n).fill(0),spots:Array.from({length:n},()=>[])};for(let t=0;t<128;t++)for(let n=0;n<128;n++){let a=(n+.5)*16-1024,o=(t+.5)*16-1024,s=e.heightAt(a,o);if(s<.4||u(a,o,3))continue;let c=oi(a,o);r[t*128+n]=c,i.land[c]++,s>2.4&&s<40&&i.spots[c].push([a,o])}let a=new Map;for(let e=0;e<127;e++)for(let t=0;t<127;t++){let n=r[e*128+t];if(!(n<0)){for(let i of[r[e*128+t+1],r[(e+1)*128+t]])if(i>=0&&i!==n){let e=Math.min(n,i)*64+Math.max(n,i);a.set(e,(a.get(e)??0)+1)}}}for(let[e,t]of a)t>=5&&(i.near[e>>6].push(e&63),i.near[e&63].push(e>>6));return s8.set(e,i),i}var l8=class{constructor(e,t){this.w=e,this.rng=E(t^20979);let n=c8(e),r=mt.length,i=mt.map((e,t)=>t).filter(e=>!mt[e].sea&&n.near[e].length>1&&n.spots[e].length>90);this.eye=i[Math.floor(this.rng()*i.length)],this.plan=Array(r).fill(e8.length);let a=new Set(mt.map((e,t)=>t)),o=mt[this.eye],s=mt.map(e=>Math.hypot(e.x-o.x,e.z-o.z)+this.rng()*330+(e.sea?5e3:0));e8.forEach((e,t)=>{let r=t===e8.length-1?a.size-1:e.n;for(;r-->0&&a.size>1;){let e=[...a].filter(e=>e!==this.eye&&this.holds(a,e,n)).sort((e,t)=>s[t]-s[e])[0]??[...a].find(e=>e!==this.eye);this.plan[e]=t,a.delete(e)}}),this.z={shut:0,soon:0,phase:0,t:e8[0].calm,dps:e8[0].dps,k:1,x:0,z:0}}holds(e,t,n){if(mt[t].sea)return!0;let r=new Set([this.eye]),i=[this.eye];for(;i.length;)for(let a of n.near[i.pop()])a!==t&&e.has(a)&&!r.has(a)&&(r.add(a),i.push(a));for(let n of e)if(n!==t&&!mt[n].sea&&!r.has(n))return!1;return!0}step(e){let t=this.z;if(t.phase<e8.length){if(t.t-=e,t.t>0)return;let n=e8[t.phase];if(!t.soon){for(let e=0;e<this.plan.length;e++)this.plan[e]===t.phase&&(t.soon|=1<<e);t.t=n.warn;return}if(t.shut|=t.soon,t.soon=0,t.dps=n.dps,t.phase++,t.phase<e8.length)t.t=e8[t.phase].calm;else{let e=c8(this.w).spots[this.eye],n=mt[this.eye],r=1e9;for(let[i,a]of e){let e=Math.hypot(i-n.x,a-n.z)*(.5+this.rng())+(this.w.clear(i,this.w.heightAt(i,a)+1.2,a,i,this.w.heightAt(i,a)+12,a)?0:400);e<r&&oi(i,a)===this.eye&&(r=e,t.x=i,t.z=a)}t.t=t8.calm+t8.close}}else t.t<=0?t.dps=Math.min(24,t.dps+n8*e):(t.t=Math.max(0,t.t-e),t.t<t8.close&&(t.dps=t8.dps,t.k=I(t.t/t8.close,0,1)))}dry(e,t){let n=this.z;if(o8(n,e,t))return 0;let r=this.plan[oi(e,t)];if(r>=e8.length){if(n.phase<e8.length)return 900;let r=0,i=n.k;for(let a=0;a<7;a++){let a=(r+i)/2;o8({...n,k:a},e,t)?r=a:i=a}return Math.max(0,n.t-i*t8.close)}let i=n.t+(n.soon?0:e8[n.phase].warn);for(let e=n.phase+1;e<=r;e++)i+=e8[e].calm+e8[e].warn;return i}haven(e,t,n,r){let i=this.z,a=c8(this.w);if(i.phase>=e8.length){let e=a.spots[this.eye],t=Math.max(0,i.k*.8-.05),n=e[Math.floor(r()*e.length)]??[i.x,i.z];return{x:i.x+(n[0]-i.x)*t+(r()-.5)*6,z:i.z+(n[1]-i.z)*t+(r()-.5)*6}}let o=this.eye,s=1e9;for(let c=0;c<this.plan.length;c++){if(this.plan[c]<Math.min(e8.length,i.phase+n)||!a.spots[c].length)continue;let l=Math.hypot(mt[c].x-e,mt[c].z-t)*(.8+r()*.4);l<s&&(s=l,o=c)}let c=a.spots[o][0]??[mt[o].x,mt[o].z],l=1e9;for(let n=0;n<5;n++){let n=a.spots[o][Math.floor(r()*a.spots[o].length)],i=Math.hypot(n[0]-e,n[1]-t);i<l&&(l=i,c=n)}return{x:c[0],z:c[1]}}},u8={[ti.wood]:.13,[ti.metal]:.03,[ti.goods]:.16,[ti.steel]:.065},d8={[ti.wood]:.27,[ti.metal]:.07,[ti.goods]:.32,[ti.plaster]:.06,[ti.steel]:.125},f8={[ti.wood]:.42,[ti.metal]:.11,[ti.goods]:.5,[ti.plaster]:.15,[ti.steel]:.16},p8={ac5:d8,ac7:f8,rf5:d8,dm7:f8,sn8:{[ti.wood]:.6,[ti.metal]:.18,[ti.goods]:.75,[ti.plaster]:.23,[ti.brick]:.16,[ti.steel]:.25},sm9:u8,sl9:u8,sg12:{[ti.wood]:.06,[ti.goods]:.08},pt9:u8,lm5:d8,hm7:f8},m8={};function h8(e,t,n,r,i,a){if(n.kind!==1)return null;let o=p8[t][n.mat];if(!o)return null;let s=o+.012,c=n.x+r*s,l=n.y+i*s,u=n.z+a*s,d=e.raycast(c,l,u,-r,-i,-a,s,m8,!0);if(!d)return null;let f=s-d.t;return f>o?null:{x:n.x+r*(f+.01),y:n.y+i*(f+.01),z:n.z+a*(f+.01),keep:.9-f/o*.45,t:f}}var g8=(e,t,n,r)=>e.kind!==2&&e.mat!==ti.wood&&e.mat!==ti.goods&&Math.abs(t*e.nx+n*e.ny+r*e.nz)<.24,_8={arm:.56,leg:.5},ex={drip:.45,clot:16,floor:15,most:2,leg:24,arm:18,sore:7,open:15,limp:4.1},tx=.95,nx=.9,rx=1.52,ix=(e,t,n)=>e.clear(t.x,t.y+.72,t.z,n.x,n.y+.72,n.z);function ax(e,t,n,r,i){let a=i.y+1.45;if(e.clear(i.x,a,i.z,t,n+nx,r))return null;let o=i.x-t,s=i.z-r,c=Math.hypot(o,s)||1;if(e.clear(i.x,a,i.z,t,n+rx,r))return{x:t,y:n,z:r,low:!0,px:t,pz:r,side:0};for(let l of[1,-1]){let u=t-s/c*tx*l,d=r+o/c*tx*l,f=e.groundAt(u,d,n+.5,.2);if(!(Math.abs(f-n)>.45||!O(e,u,f,d,1.6,.28)||!e.clear(i.x,a,i.z,u,f+1.35,d)))return{x:t,y:n,z:r,low:!1,px:u,pz:d,side:l}}return null}function ox(e,t,n,r,i,a,o){let s=n[0],c=Math.hypot(s.x-t.x,s.z-t.z),l=a()*6.283,u=null,d=1e9,f=(r,l,f)=>{if(e.heightAt(r,l)<.15||o?.(r,l))return;let p=e.groundAt(r,l,t.y+1.1,.22);if(Math.abs(p-t.y)>1.4+f*.18)return;let m=Math.hypot(s.x-r,s.z-l);if(m<6)return;let h=f*1.1+Math.abs(m-(c-i))*.55+a()*2.5;if(h>=d||!O(e,r,p,l,1.25,.34-.04))return;let g=ax(e,r,p,l,s);if(!(!g||f>.6&&!ix(e,t,g))){for(let t=1;t<n.length;t++)e.clear(n[t].x,n[t].y+1.45,n[t].z,r,p+nx,l)&&(h+=9);h<d&&(d=h,u=g)}};f(t.x,t.z,0);let p={t:0,x:0,y:0,z:0,nx:0,ny:0,nz:0,kind:0,mat:0},m=r>9?18:12;for(let n=0;n<m;n++){let i=l+n/m*6.283,a=Math.cos(i),o=Math.sin(i);if(!e.raycast(t.x,t.y+.55,t.z,a,0,o,r,p,!0)||p.kind===0)continue;let c=p.x-s.x,u=p.z-s.z,d=Math.hypot(c,u)||1;for(let e of p.kind===2?[.75,1.1]:[.5,1.2]){let n=p.x+c/d*e+p.nx*.2,r=p.z+u/d*e+p.nz*.2;f(n,r,Math.hypot(n-t.x,r-t.z))}let h=p.x+p.nx*.45+p.nz*1.6*(n&1?1:-1),g=p.z+p.nz*.45-p.nx*1.6*(n&1?1:-1);f(h,g,Math.hypot(h-t.x,g-t.z))}return u}var sx=e=>e>2.6?0:.3*(1-e/2.6)+.05,cx=(e,t)=>Math.max(0,e-t*(.22+e*.25)),lx=e=>1+I(e,0,1)*1.7;function ux(e,t,n,r,i,a){let o=i&&n<e.heightAt(t,r)+.35?e.brush(t,r):0,s=1-I(a/1.6,0,1);return i===2?(.42-.24*Math.min(1.2,o))*(1-.3*s):i===1?(.74-.2*Math.min(1.3,o))*(1-.18*s):1-.14*s}var dx=16,fx=128,px=new WeakMap;function mx(e){let t=px.get(e);if(t)return t;let n=new Float32Array(16384);for(let t=0;t<fx;t++)for(let r=0;r<fx;r++){let i=1,a=0,o=1e9,s=-1e9;for(let n=0;n<3;n++)for(let c=0;c<3;c++){let l=(r+.17+n*.33)*dx-1024,u=(t+.17+c*.33)*dx-1024,d=e.heightAt(l,u);d<-.8&&a++,o=Math.min(o,d),s=Math.max(s,d),e.forCyls(l,u,l,u,t=>{e.cyl[t*6+5]===3&&e.cyl[t*6+2]>4&&Math.hypot(e.cyl[t*6]-l,e.cyl[t*6+1]-u)<e.cyl[t*6+2]+2&&(i=1e4)})}i+=Math.max(0,(s-o)/dx-.35)*14,a&&(i+=a>5?40:a*3),n[t*fx+r]=i}return px.set(e,n),n}var hx=new Float32Array(16384),gx=new Int32Array(16384),_x=new Int32Array(16384),e5=new Int32Array(16384),t5=0;function n5(e,t,n,r,i){let a=mx(e),o=e=>I(Math.floor((e+1024)/dx),0,127),s=o(n)*fx+o(t),c=o(i)*fx+o(r);if(s===c||r5(a,t,n,r,i))return[];t5++;let l=c%fx,u=Math.floor(c/fx),d=[],f=[],p=(e,t)=>{let n=d.length;for(d.push(e),f.push(t);n>0;){let e=n-1>>1;if(f[e]<=f[n])break;[d[e],d[n]]=[d[n],d[e]],[f[e],f[n]]=[f[n],f[e]],n=e}},m=()=>{let e=d[0],t=d.pop(),n=f.pop();if(d.length){d[0]=t,f[0]=n;let e=0;for(;;){let t=e*2+1,n=e;if(t<d.length&&f[t]<f[n]&&(n=t),t+1<d.length&&f[t+1]<f[n]&&(n=t+1),n===e)break;[d[n],d[e]]=[d[e],d[n]],[f[n],f[e]]=[f[e],f[n]],e=n}}return e};_x[s]=t5,hx[s]=0,gx[s]=-1,p(s,0);let h=!1;for(;d.length;){let e=m();if(e5[e]===t5)continue;if(e5[e]=t5,e===c){h=!0;break}let t=e%fx,n=Math.floor(e/fx);for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){if(!i&&!r||t+i<0||n+r<0||t+i>=fx||n+r>=fx)continue;let o=e+r*fx+i;if(e5[o]===t5||i&&r&&(a[e+i]>1e3||a[e+r*fx]>1e3))continue;let s=hx[e]+(i&&r?1.414:1)*(a[o]+a[e])*.5;(_x[o]!==t5||s<hx[o])&&(_x[o]=t5,hx[o]=s,gx[o]=e,p(o,s+Math.hypot(t+i-l,n+r-u)))}}if(!h)return[];let g=[];for(let e=c;e>=0;e=gx[e])g.push({x:(e%fx+.5)*dx-1024,z:(Math.floor(e/fx)+.5)*dx-1024});g.reverse();let _=[],v={x:t,z:n};for(let e=1;e<g.length-1;e++)r5(a,v.x,v.z,g[e+1].x,g[e+1].z)||(_.push(g[e]),v=g[e]);return _}function r5(e,t,n,r,i){let a=Math.hypot(r-t,i-n),o=Math.ceil(a/7);for(let a=1;a<o;a++){let s=I(Math.floor((t+(r-t)*a/o+1024)/dx),0,127);if(e[I(Math.floor((n+(i-n)*a/o+1024)/dx),0,127)*fx+s]>3.2)return!1}return!0}var i5=28,a5=new WeakMap,o5=e=>{let t=a5.get(e);return t||a5.set(e,t=new s5(e)),t},s5=class{constructor(e){this.maps=new Map,this.todo=[],this.w=e,this.houses=e.buildings.filter(e=>e.type!==`prop`&&e.prefab.nav.length>0)}inside(e,t,n){for(let r of this.houses)if(Math.abs(e-r.x)<r.hw+.3&&Math.abs(n-r.z)<r.hd+.3&&t>r.y-.6)return r;return null}path(e,t,n,r,i){let a=this.maps.get(e),o=e.prefab.nav.map(t=>{let[n,r]=this.w.rot(t.out[0],t.out[1],e.q);return{x:e.x+n,z:e.z+r}});if(!a){let t=Math.max(e.hw+1.5,...o.map(t=>Math.abs(t.x-e.x)+1.5)),n=Math.max(e.hd+1.5,...o.map(t=>Math.abs(t.z-e.z)+1.5));if(a=new to(this.w,e.x,e.z,Math.ceil(Math.max(t,n)),o[0],[t,n],!0),this.maps.set(e,a),this.todo.push(a),this.maps.size>i5){for(let[e,t]of this.maps)if(t!==a&&t.ready){this.maps.delete(e);break}}}if(!a.ready)return null;let s=e=>Math.hypot(e.x-t,e.z-r)+Math.hypot(e.x-i.x,e.z-i.z);for(let e of o.sort((e,t)=>s(e)-s(t)).slice(0,3)){let i=a.path(t,n,r,e.x,this.w.heightAt(e.x,e.z),e.z);if(i.length)return i}return[]}step(e){if(!this.todo.length)return;let t=performance.now()+e;for(;this.todo.length&&performance.now()<t;)(!this.todo[0].job||this.todo[0].job.next().done)&&this.todo.shift()}},Q={wait:0,ground:4,dead:5},c5=[`ตามมา`,`ขอความช่วยเหลือ`,`ศัตรูอยู่ใกล้`,`รับทราบ`],l5=100;function u5(e,t=0){let n=e.cur<3?e.guns[e.cur]:null,r=e.stance|(e.ads?4:0)|(e.reloadAt?8:0)|(e.useAt?16:0)|(e.swim?32:0)|e.mode<<6|(e.grounded?512:0)|(e.lean<0?1024:e.lean>0?2048:0)|(e.knock?4096:0)|(e.reviving>=0?8192:0)|(e.climb?16384:0)|(e.cocked?32768:0)|(e.puff?65536:0)|(e.legAt>t&&e.legAt>0?131072:0)|(e.bleed&&!e.knock?262144:0);return[e.idx,Math.round(e.x*l5),Math.round(e.y*l5),Math.round(e.z*l5),Math.round(e.yaw*1e3),Math.round(e.pitch*1e3),r,n?gi(n.id)|(n.att??0)<<5:e.cur===3&&e.mel?gi(e.mel):-1,e.vest|e.helmet<<2|e.bag<<4,Math.ceil(e.hp),e.veh<0?0:e.veh*8+e.seat+1,e.at?I(Math.round((t-e.at)*1e3),0,900):0]}function d5(e,t){let n=e[t+6],r=e[t+8];return{age:e[t+11]/1e3,climb:!!(n&16384),cocked:!!(n&32768),puff:!!(n&65536),limp:!!(n&131072),drip:!!(n&262144),idx:e[t],x:e[t+1]/l5,y:e[t+2]/l5,z:e[t+3]/l5,yaw:e[t+4]/1e3,pitch:e[t+5]/1e3,stance:n&3,ads:!!(n&4),reloading:!!(n&8),using:!!(n&16),swim:!!(n&32),mode:n>>6&7,grounded:!!(n&512),lean:n&1024?-1:n&2048?1:0,knock:!!(n&4096),gun:e[t+7]>=0&&ta(ca[e[t+7]&31])?ca[e[t+7]&31]:null,mel:e[t+7]>=0&&hi(ca[e[t+7]&31])?ca[e[t+7]&31]:null,att:e[t+7]>=0?e[t+7]>>5:0,vest:r&3,helmet:r>>2&3,bag:r>>4&3,hp:e[t+9],veh:e[t+10]?e[t+10]-1>>3:-1,seat:e[t+10]?e[t+10]-1&7:0}}var f5=`เสือดำ.ขุนเดช.น้องมายด์.หมูกรอบ.พี่บอย.ลุงพล.กระทิง.แม่นปืน191.สายซุ่ม.ไอ้ขวัญ.มะระ.ทองดี.NongPloy.KhunSuk.Tiger99.SomTum.Mhee.BangRak.PadThai.TukTuk.Songkran.Kwan.Nemo.Falcon.Rider.Cobra.Ranger.ChaYen.Muay.Phoenix.Pakdee.Singto.ฟ้าคราม.เจ้าขุน.นายฮ้อย.ต้นกล้า.เมฆา.ข้าวโพด.ปลาทู.หนุ่มสุพรรณ.ใบเตย.บ่าวอีสาน.JaoSua.ThongThai.NightOwl.Viper.Mango.DuriaN.Kraken.Storm`.split(`.`),p5=14.5,m5=40,h5=3.2,g5={easy:{cut:.42,wild:6,calm:3.4,gang:1,react:.7,head:1},normal:{cut:.6,wild:3.6,calm:2.6,gang:2,react:.4,head:1.25},hard:{cut:.85,wild:1.5,calm:1.4,gang:3,react:.1,head:1.8}},_5=class{constructor(e,t){this.t=0,this.phase=`lobby`,this.players=[],this.loot=new Map,this.taken=[],this.dropped=[],this.storm=null,this.fleet=[],this.wish=new Map,this.nades=[],this.bullets=[],this.closed=new Set,this.vans=[],this.vehicles=[],this.events=[],this.startAt=0,this.endAt=0,this.lootId=1e5,this.nadeId=1,this.nextVan=1e9,this.lootGrid=new Map,this.noise=[],this.score=[0,0],this.horde=null,this.key=(e,t)=>Math.floor((e+1024)/16)*200+Math.floor((t+1024)/16),this.sight=1,this.duelAt=-9,this.duelK=.17,this.fires=[],this.smokes=[],this.roofAt=new Float64Array(256).fill(-9),this.roofOn=new Uint8Array(256),this.field=t.game===`tdm`,this.world=e,this.out=o5(e),this.opt=t,this.rng=E(t.seed),this.countdown=t.lobby,this.sight=_b[gb(t.seed)];let n=t.game===`zom`;if(!this.field&&!n)for(let n of ia(e,t.seed))this.addLoot(n);this.zone={shut:0,soon:0,phase:0,t:1e6,dps:0,k:1,x:0,z:0,ring:1e5},n?(this.horde=new da(this),Object.assign(this.zone,{x:_a.x,z:_a.z,ring:_a.r,dps:9})):this.field||(this.vehicles=u3(e,t.seed),this.storm=new l8(e,t.seed),this.zone=this.storm.z)}addLoot(e){this.loot.set(e.id,e);let t=this.key(e.x,e.z),n=this.lootGrid.get(t);n?n.push(e.id):this.lootGrid.set(t,[e.id])}removeLoot(e){let t=this.loot.get(e);if(!t)return;this.loot.delete(e);let n=this.lootGrid.get(this.key(t.x,t.z));n&&n.splice(n.indexOf(e),1),e<1e5?this.taken.push(e):this.dropped=this.dropped.filter(t=>t.id!==e),this.events.push({k:`lt`,id:e})}lootNear(e,t,n,r){for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let o=this.lootGrid.get(this.key(e+i*16,t+a*16));if(o)for(let i of o){let a=this.loot.get(i);Math.hypot(a.x-e,a.z-t)<n&&r(a)}}}dropLoot(e,t,n,r,i,a,o,s,c){let l={id:this.lootId++,x:Math.round(e*100)/100,y:Math.round(t*100)/100,z:Math.round(n*100)/100,item:r,n:i,mag:a,scope:o,...s?{att:s}:{}};this.addLoot(l),this.dropped.push(l),this.events.push({k:`ld`,l:c?{...l,f:c}:l})}addPlayer(e,t,n,r,i=0,a=-1){let o=this.players.length;this.field&&(r??=this.thinSide()),this.horde&&(r??=0);let s={idx:o,id:e,name:t,bot:n,team:r??o,look:i,x:0,y:0,z:0,vx:0,vy:0,vz:0,grounded:!0,stance:0,swim:!1,yaw:0,pitch:0,mode:Q.wait,hp:100,boost:0,mel:null,calm:0,vest:0,vestDur:0,helmet:0,helmetDur:0,bag:0,guns:[null,null,null],cur:3,inv:{},ads:!1,lean:0,kills:0,dmgDone:0,headshots:0,reloadAt:0,useAt:0,useItem:null,lastShot:-9,lastLoud:-9,shotSeq:0,airY:0,rtt:80,hist:new Float64Array(240),hp0:0,histN:0,veil:1,veilAt:0,lastHitBy:-1,diedAt:0,place:0,connected:!0,radioAt:-9,landAt:0,away:!1,ai:null,lastIn:0,bud:6,at:0,co:NaN,bleed:0,clotAt:0,legAt:0,armAt:0,wet:0,mt:0,mx:0,mz:0,fixAt:-9,veh:-1,seat:0,snaps:0,hitCar:-9,climb:!1,cocked:!1,puff:!1,zed:a,kit:0,backAt:0,safe:0,hurtAt:-99,deaths:0,knockHow:`zone`,knock:!1,knocks:0,knockBy:-1,reviving:-1,reviveAt:0},c=this.world.pois.find(e=>e.id===`port`);if(s.x=c.x+104+(this.rng()-.5)*11,s.z=c.z+26+(this.rng()-.5)*15,s.y=this.world.groundAt(s.x,s.z,c.h+2),s.yaw=this.rng()*6.28,this.field&&this.stand(s),this.horde){let e=o*1.6;s.x=_a.x+Math.cos(e)*2.4,s.z=_a.z+Math.sin(e)*2.4,s.y=this.world.heightAt(s.x,s.z)}return n&&(s.ai=this.newBrain()),this.players.push(s),a<0&&this.events.push({k:`ros`,list:this.roster()}),s}roster(){return this.players.map(e=>this.horde?[e.idx,e.name,e.team,+!!e.bot,e.look,e.kills,0,e.zed+1]:this.field?[e.idx,e.name,e.team,+!!e.bot,e.look,e.kills,e.deaths]:[e.idx,e.name,e.team,+!!e.bot,e.look])}newBrain(){let e=this.opt.level===`easy`?.18:this.opt.level===`normal`?.45:.75;return{skill:I(e+(this.rng()-.5)*.3,.05,1),trail:[],bound:null,laid:-9,goal:null,path:[],target:-1,seenAt:0,sawAt:0,lx:0,ly:0,lz:0,think:this.rng(),flee:!1,exit:!1,outAt:0,need:0,needAt:0,tries:0,side:1,jamAt:-99,hold:0,strafe:1,blind:0,strafeAt:0,burst:0,burstAt:0,stuck:0,px:0,pz:0,looted:0,lootGoal:0,wander:0,errX:0,errY:0,alert:0,heading:0,drive:null,car:-1,noCar:35+this.rng()*80,route:[],rev:0,jam:0,jams:0,order:null,close:0,lockAt:0,post:null,press:0,nerve:this.rng(),cover:null,cs:0,cu:0,cyc:0,coverAt:0,coverOk:0,round:null,hush:null,hushAt:0}}hold(e){e.away=!0,e.at=0,e.ads=!1,e.reviving=-1,e.vx=e.vz=0,e.veh>=0&&this.exit(e,!0)}resume(e){e.away=!1,e.lastIn=this.t,e.airY=e.y,e.snaps=0}takeover(e,t,n,r){e.veh>=0&&this.exit(e,!0),e.bot=!1,e.ai=null,e.id=t,e.name=n,e.look=r,e.connected=!0,e.kills=e.dmgDone=e.headshots=0,e.vx=e.vz=0,e.ads=!1,e.reviving=-1,e.useItem=null,e.useAt=0,this.resume(e),this.events.push({k:`ros`,list:this.roster()})}disconnect(e){e.connected=!1,e.away=!1,(this.field||this.horde)&&this.phase===`play`?(e.bot=!0,e.ai=this.newBrain(),e.id=`bot`+e.idx,e.name=f5[Math.floor(this.rng()*f5.length)],e.connected=!0,e.kills=e.deaths=e.dmgDone=e.headshots=0,this.events.push({k:`ros`,list:this.roster()})):this.phase===`lobby`?(e.mode=Q.dead,e.hp=0):e.mode!==Q.dead&&this.kill(e,-1,`zone`)}thinSide(){let e=[0,0];for(let t of this.players)(t.mode!==Q.dead||this.phase!==`lobby`)&&(e[t.team&1]+=t.bot?.01:1);return e[0]<=e[1]?0:1}stand(e){let t=-1e9,n=o(e.team)[0];for(let r of o(e.team)){let i=this.rng()*6;for(let t of this.players){if(t===e||t.mode===Q.dead)continue;let n=Math.hypot(t.x-r.x,t.z-r.z);t.team===e.team?n<2&&(i-=30):i-=Math.max(0,40-n)}i>t&&(t=i,n=r)}e.x=e.mx=n.x+(this.rng()-.5)*.8,e.z=e.mz=n.z+(this.rng()-.5)*.8,e.y=e.airY=this.world.groundAt(e.x,e.z,ii.y+1),e.yaw=n.yaw,e.pitch=0}arm(e){let t=eo[e.kit]??eo[0];e.guns=[{id:t.gun,mag:ao(t.gun,t.att),scope:t.scope,att:t.att},null,{id:t.second??`pt9`,mag:7,scope:0,att:0}],e.cur=0,e.inv={...t.nade,gauze:2,tape:1},this.supply(e),e.vest=2,e.vestDur=mi[2],e.helmet=1,e.helmetDur=io[1],e.bag=0}supply(e){for(let t of e.guns)t&&(e.inv[U[t.id].ammo]=Math.max(e.inv[U[t.id].ammo]??0,U[t.id].mag*(t.id===`sg12`||t.id===`sn8`?6:5)))}enlist(e){this.stand(e),this.arm(e),Object.assign(e,{mode:Q.ground,hp:100,boost:0,stance:0,vx:0,vy:0,vz:0,grounded:!0,swim:!1,ads:!1,lean:0,reloadAt:0,useAt:0,useItem:null,knock:!1,lastHitBy:-1,backAt:0,safe:this.t+ha.safe,hurtAt:-99,histN:0,bleed:0,legAt:0,armAt:0,bud:6,lastIn:this.t,fixAt:-9,landAt:this.t,lastShot:-9,lastLoud:-9}),e.ai&&Object.assign(e.ai,{target:-1,path:[],goal:null,post:null,stuck:0,cover:null,cs:0,press:0,coverAt:0,round:null,hush:null,think:this.rng()*.2}),this.events.push({k:`sp`,p:e.idx,x:$(e.x),y:$(e.y),z:$(e.z),yaw:$(e.yaw)})}standUp(e,t,n,r,i){this.arm(e),Object.assign(e,{x:t,y:n,z:r,mx:t,mz:r,airY:n,yaw:i,pitch:0,mode:Q.ground,hp:100,boost:0,stance:0,vx:0,vy:0,vz:0,grounded:!0,swim:!1,ads:!1,lean:0,reloadAt:0,useAt:0,useItem:null,knock:!1,reviving:-1,lastHitBy:-1,backAt:0,safe:this.t+ha.safe,hurtAt:-99,histN:0,bleed:0,legAt:0,armAt:0,bud:6,lastIn:this.t,fixAt:-9,landAt:this.t,lastShot:-9,at:0}),e.ai&&Object.assign(e.ai,{target:-1,path:[],goal:null,post:null,stuck:0,cover:null,cs:0,press:0,coverAt:0,round:null,hush:null,think:this.rng()*.2}),this.events.push({k:`sp`,p:e.idx,x:$(t),y:$(n),z:$(r),yaw:$(i)})}refill(e){for(let t of e.guns)t&&(e.inv[U[t.id].ammo]=Math.max(e.inv[U[t.id].ammo]??0,U[t.id].mag*(t.id===`sg12`||t.id===`sn8`?10:8)))}say(e){this.events.push(e)}fell(e,t,n,r){let i=t>=0?this.players[t]:null;this.events.push({k:`k`,a:t,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:gi(n===`frag`?`frag`:n),head:+!!r,dist:i?Math.round(Math.hypot(i.x-e.x,i.z-e.z)):0})}end(e,t){this.kill(e,t,`zone`)}closeNight(e,t){if(this.phase!==`end`){this.phase=`end`,this.endAt=this.t;for(let n of this.players)n.bot||(n.place=t,this.events.push({k:`r`,to:n.idx,place:t,kills:n.kills,dmg:Math.round(n.dmgDone),time:Math.round(this.t-this.startAt),hs:n.headshots,win:+!!e}))}}startTown(){let e=new Set(this.players.map(e=>e.name));if(this.opt.bots)for(;this.players.filter(e=>e.mode!==Q.dead).length<_a.crew;){let n=f5[Math.floor(this.rng()*f5.length)];e.has(n)&&(n+=Math.floor(this.rng()*90+10)),e.add(n);let r=this.addPlayer(`bot`+this.players.length,n,!0,0,t(this.rng));r.kit=[0,2,3,0,1][Math.floor(this.rng()*5)],r.ai.skill=Math.max(.55,r.ai.skill)}this.phase=`play`,this.startAt=this.t,this.horde.begin(),this.events.push({k:`ros`,list:this.roster()})}timeLeft(){return Math.max(0,ha.time-(this.t-this.startAt))}startField(){let e=new Set(this.players.map(e=>e.name));if(this.opt.bots)for(let n of[0,1])for(;this.players.filter(e=>e.team===n&&e.mode!==Q.dead).length<ha.side&&this.players.length<60;){let r=f5[Math.floor(this.rng()*f5.length)];e.has(r)&&(r+=Math.floor(this.rng()*90+10)),e.add(r);let i=this.addPlayer(`bot`+this.players.length,r,!0,n,t(this.rng));i.kit=[0,0,1,2,2,3,4,5][Math.floor(this.rng()*8)]}this.phase=`play`,this.startAt=this.t;for(let e of this.players)e.mode!==Q.dead&&this.enlist(e)}stepField(){for(let e of this.players)e.mode===Q.dead?e.backAt&&this.t>=e.backAt&&this.enlist(e):(e.hp<100&&this.t-e.hurtAt>6&&(e.hp=Math.min(100,e.hp+.6)),pn(e.team,e.x)&&this.supply(e));(this.score[0]>=ha.goal||this.score[1]>=ha.goal||this.timeLeft()<=0)&&this.endField()}endField(){this.phase=`end`,this.endAt=this.t;let e=this.score[0]===this.score[1]?-1:this.score[0]>this.score[1]?0:1;for(let t of this.players)t.bot||(t.place=t.team===e?1:2,this.result(t,t.team===e))}fieldThink(e,t){if(t.path.length||t.post&&this.t<t.post.until)return;let n=this.players.filter(t=>t.team!==e.team&&t.mode===Q.ground),r=n.length?n.sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z))[Math.floor(this.rng()*Math.min(3,n.length))]:null,i=r&&this.rng()<.45,a=null,o=-1e9;for(let t of fe){let n=Math.hypot(t.x-e.x,t.z-e.z);if(n<5)continue;let s=this.rng()*26-n*.25;s-=i?Math.abs(Math.hypot(t.x-r.x,t.z-r.z)-14)*.9:t.side===e.team?0:9;for(let n of this.players)n!==e&&n.team===e.team&&n.mode===Q.ground&&Math.hypot(n.x-t.x,n.z-t.z)<4&&(s-=22);s>o&&(o=s,a=t)}if(!a)return;t.goal=null,t.path=te(this.world).path(e.x,e.z,a.x,a.z,1+Math.floor(this.rng()*50));let s=a.side===e.team;t.post={x:s?a.lx:a.x*2-a.lx,z:s?a.lz:a.z*2-a.lz,until:0}}start(){if(this.phase!==`lobby`)return;if(this.field)return this.startField();if(this.horde)return this.startTown();let e=new Set(this.players.map(e=>e.name));if(this.opt.bots){let n=this.opt.squad??1,r=new Map;for(let e of this.players)e.mode!==Q.dead&&r.set(e.team,(r.get(e.team)??0)+1);let i=Math.max(-1,...this.players.map(e=>e.team))+1,a=Math.min(255,this.opt.size+this.players.filter(e=>e.mode===Q.dead).length),o=()=>{for(let[e,t]of r)if(t<n&&!this.closed.has(e))return r.set(e,t+1),e;return r.set(i,1),i++};for(;this.players.length<a;){let r=f5[Math.floor(this.rng()*f5.length)];e.has(r)&&(r+=Math.floor(this.rng()*90+10)),e.add(r);let i=n>1?o():void 0;this.addPlayer(`bot`+this.players.length,r,!0,i,t(this.rng))}}this.launch(),this.phase=`sail`,this.startAt=this.t,this.nextVan=this.t+135}launch(){let e=this.world,t=e.landings,n=Array(t.length).fill(0),r=new Map;for(let e of this.players)e.mode!==Q.dead&&r.set(e.team,[...r.get(e.team)??[],e]);let i=new Map;for(let[e,a]of this.wish)r.has(e)&&t[a]&&(i.set(e,a),n[a]++);let a=t.map(t=>e.pois.reduce((e,n)=>e+(n.isle?0:n.hot*Math.max(0,1-Math.hypot(n.x-t.x,n.z-t.z)/520)),.18));for(let e of r.keys())if(!i.has(e)){let t=a.map((e,t)=>e/(1+n[t]*n[t]*1.4)),r=this.rng()*t.reduce((e,t)=>e+t,0),o=0;for(;o<t.length-1&&(r-=t[o])>0;)o++;i.set(e,o),n[o]++}let o=Array(t.length).fill(0),s=this.vehicles.findIndex(e=>i3[e.type].boat&&e.y<-50),c=0;for(let[n,a]of r){let r=t[i.get(n)],l=this.vehicles[s+c],u=Math.hypot(r.x-r.sx,r.z-r.sz),d=(r.x-r.sx)/u,f=(r.z-r.sz)/u,p=o[i.get(n)]++,m=(p%2?1:-1)*Math.ceil(p/2)*13,h=Math.min(u,262)-p%3*9,g=r.x-d*h-f*m,_=r.z-f*h+d*m,v=h*.5;for(;v<h+60&&e.heightAt(g+d*(v+3.4),_+f*(v+3.4))<-.28;)v+=.5;!l||c>=64?a.forEach((e,t)=>this.stepOff(e,g+d*(v+5+t),_+f*(v+5+t),Math.atan2(-d,-f))):(c++,Object.assign(l,{x:g,y:0,z:_,yaw:Math.atan2(-d,-f),vx:d*p5,vz:f*p5,v:p5,still:0}),a.forEach((e,t)=>{let n=Math.min(t,l.seats.length-1);l.seats[n]=e.idx,Object.assign(e,{mode:Q.ground,hp:100,veh:l.id,seat:n,yaw:l.yaw,pitch:0,cur:3}),this.place(e),this.events.push({k:`fix`,to:e.idx,x:e.x,y:e.y,z:e.z})}),this.fleet.push({v:l,x:g,z:_,dx:d,dz:f,len:v,s:0}))}}landIn(e){let t=e&&this.fleet.find(t=>t.v.id===e.veh);if(!t)return 0;let n=12.1/.42,r=Math.max(0,t.len-t.s);return Math.ceil(Math.max(0,r-n)/p5+Math.log((2.4+.42*Math.min(r,n))/2.4)/.42)}stepOff(e,t,n,r){let i=Math.max(-1.35,this.world.groundAt(t,n,60));Object.assign(e,{mode:Q.ground,hp:e.mode===Q.wait?100:e.hp,veh:-1,seat:0,x:t,y:i,z:n,mx:t,mz:n,vx:0,vy:0,vz:0,airY:i,yaw:r,stance:0,grounded:!0,landAt:this.t,safe:this.t+1.5}),e.ai&&this.ashore(e,e.ai),this.events.push({k:`fix`,to:e.idx,x:$(t),y:$(i),z:$(n)},{k:`ash`,to:e.idx})}ashore(e,t){if(this.leader(e))return;let n=this.world.pois[0],r=-1;for(let t of this.world.pois){let i=Math.hypot(t.x-e.x,t.z-e.z);if(t.isle||i>620)continue;let a=(t.hot+.25)*(1.1-i/620)*(.35+this.rng());a>r&&(r=a,n=t)}let i=this.rng()*6.28,a=Math.sqrt(this.rng())*n.r*.75;t.goal=this.dry(n.x+Math.cos(i)*a,n.z+Math.sin(i)*a),e.idx%6==0&&(t.noCar=0)}stepFleet(e){for(let t of this.fleet){let n=t.v,r=t.len-t.s,i=n.dead?0:Math.min(p5,2.4+r*.42);t.s+=i*e;let a=Math.sin(this.t*.9+n.id*2.1)*.035*Math.min(1,r/30);n.x=t.x+t.dx*t.s,n.z=t.z+t.dz*t.s,n.vx=t.dx*i,n.vz=t.dz*i,n.v=i,n.steer=-a*9,n.yaw=Math.atan2(-t.dx,-t.dz)+a,n.pitch=.075*(i/p5)**2,n.roll=a*1.4,n.y=i/p5*.1,n.still=0;let o=n.seats.filter(e=>e>=0).map(e=>this.players[e]);for(let e of o)this.place(e);t.s<t.len&&!n.dead||(n.vx=n.vz=n.v=n.steer=0,n.seats.fill(-1),o.forEach((e,r)=>{let i=(r%2?1:-1)*.9,a=e=>[n.x+t.dx*e-t.dz*i,n.z+t.dz*e+t.dx*i],[o,s]=a(8.6+(r>>1)*1.5),c=this.world.groundAt(o,s,60,.35);(Math.abs(c-this.world.heightAt(o,s))>.15||!O(this.world,o,c+.05,s,1.8,.35))&&([o,s]=a(5.4+(r>>1)*1.5)),this.stepOff(e,o,s,n.yaw)}))}this.fleet=this.fleet.filter(e=>e.s<e.len&&!e.v.dead),!this.fleet.length&&this.phase===`sail`&&(this.phase=`play`)}alive(){let e=0;for(let t of this.players)t.mode!==Q.dead&&e++;return e}teams(){let e=new Set;for(let t of this.players)t.mode!==Q.dead&&e.add(t.team);return e.size}input(e,t,n=this.t){if(e.mode===Q.dead||t.length<7||t.some(e=>typeof e!=`number`||!Number.isFinite(e)))return;let[r,i,a,o,s,c,l]=t;e.yaw=o,e.pitch=I(s,-1.55,1.55),e.stance=(c&3)>2?0:c&3,e.ads=!!(c&4),e.swim=!!(c&32),e.grounded=!!(c&512),e.climb=!!(c&4096),e.cocked=!!(c&8192),e.puff=!!(c&16384),e.knock&&(e.stance=2),e.lean=e.stance===2?0:c&1024?-1:c&2048?1:0;let u=n,d=I(u-e.lastIn,.02,1.2);if(e.lastIn=u,e.id!==`me`){let t=u-l;Math.abs(t-e.co)<1.5?e.co+=t<e.co?(t-e.co)*.5:(t-e.co)*.004:e.co=t,e.at=I(l+e.co,Math.max(e.at,u-.6),u)}if(e.veh>=0){e.seat===0&&this.phase!==`sail`&&this.driven(e,t,d);return}let f=Math.hypot(r-e.x,a-e.z),p=i-e.y<9*d+1.2;if(e.bud=Math.min(14,e.bud+9*d),f>e.bud+.6||!p||Math.abs(r)>1015||Math.abs(a)>1015||this.field&&(Math.abs(r-ii.x)>ii.hw+1||Math.abs(a-ii.z)>ii.hd+1))u-e.fixAt>.3&&this.events.push({k:`fix`,to:e.idx,x:e.x,y:e.y,z:e.z}),u-e.fixAt>.3&&(e.fixAt=u);else{if(e.bud=Math.max(0,e.bud-f),u-e.mt>.1){let t=u-e.mt;e.vx=t<1.5?(r-e.mx)/t:0,e.vz=t<1.5?(a-e.mz)/t:0,e.mt=u,e.mx=r,e.mz=a}e.x=r,e.z=a,e.y=Math.max(i,this.world.heightAt(r,a)-.2),e.mode===Q.ground&&this.fallCheck(e),e.useAt&&Math.hypot(e.vx,e.vz)>3.4&&this.cancelUse(e),e.reviving>=0&&Math.hypot(e.vx,e.vz)>1.6&&(e.reviving=-1)}}radio(e,t){if(this.t-e.radioAt<.5)return;e.radioAt=this.t;let n=this.players.filter(t=>t.team===e.team&&t.mode!==Q.dead);if(t.t===`ping`){if(![t.x,t.y,t.z].every(e=>typeof e==`number`&&Number.isFinite(e))||Math.abs(t.x)>1024||Math.abs(t.z)>1024)return;let r=+!!t.e;for(let i of n)if(!i.bot)this.events.push({k:`pg`,to:i.idx,a:e.idx,x:$(t.x),y:$(I(t.y,-5,400)),z:$(t.z),e:r});else if(i.ai&&!e.bot&&i.mode===Q.ground&&Math.hypot(i.x-t.x,i.z-t.z)<420){if(r)i.ai.lx=t.x,i.ai.ly=t.y,i.ai.lz=t.z,i.ai.alert=this.t,i.ai.heading=Math.atan2(-(t.x-i.x),-(t.z-i.z));else{let e=this.dry(t.x+Math.cos(i.idx*2.4)*2.4,t.z+Math.sin(i.idx*2.4)*2.4);i.ai.order={...e,until:this.t+45}}}return}let r=Math.floor(Number(t.i));if(!(r>=0&&r<c5.length))return;let i=-1;for(let t of n)t.bot?t.ai&&!e.bot&&r<2&&(t.ai.order=null,t.ai.close=this.t+40,t.ai.lootGoal=0,i<0&&(i=t.idx)):this.events.push({k:`say`,to:t.idx,a:e.idx,i:r});i>=0&&this.events.push({k:`say`,to:e.idx,a:i,i:3})}botDuel(){if(this.field)return .8;if(this.t-this.duelAt>2){this.duelAt=this.t;let e=1+(this.opt.size-1)*(1-I((this.t-this.startAt-45)/530,0,1))**.95;this.duelK=I(.17*(this.alive()/e)**5,.045,.6)}return this.duelK}wild(e,t,n){if(n.bot)return 1;let r=g5[this.opt.level],i=0;for(let r of this.players)r.ai&&r!==e&&r.ai.target===n.idx&&r.team!==n.team&&r.mode===Q.ground&&!r.knock&&this.t-r.lastShot<2.2&&(r.ai.lockAt<t.lockAt||r.ai.lockAt===t.lockAt&&r.idx<e.idx)&&i++;return 1+r.wild*Math.exp(-Math.max(0,this.t-t.lockAt)/r.calm)+(i>=r.gang?5:0)}unarmedArrival(e){if(e.guns[0]||e.guns[1]||e.guns[2])return!1;let t=this.opt.level===`easy`?30:this.opt.level===`normal`?16:5;return this.t-e.landAt<t}fallCheck(e){if(e.grounded||e.swim){let t=e.airY-e.y;t>5.2&&!e.swim&&(this.damage(e,(t-4.6)*9.5,-1,null,!1,e.x,e.z),e.legAt=Math.max(e.legAt,this.t+ex.leg*(this.field?.4:1))),e.airY=e.y}else e.airY=Math.max(e.airY,e.y)}act(e,t){if(t&&typeof t==`object`){if(t.t===`perk`)return this.horde?.take(e,t.i);if(t.t===`kit`){if(!(this.field||this.horde)||!eo[t.i])return;if(e.kit=t.i,this.horde){e.mode===Q.ground&&!e.knock&&this.horde.rest>0&&this.phase===`play`&&this.arm(e);return}e.mode===Q.ground&&this.phase===`play`&&pn(e.team,e.x)&&this.t-e.hurtAt>4&&this.arm(e)}else if(e.mode!==Q.dead){if(t.t===`beach`){if(this.phase!==`lobby`||this.field||this.horde||!this.world.landings[t.i])return;this.wish.set(e.team,t.i)}else{if(t.t===`ping`||t.t===`say`)return this.radio(e,t);if(e.mode===Q.ground&&(!this.field&&!this.horde||t.t!==`drop`&&t.t!==`detach`&&t.t!==`doff`&&t.t!==`enter`)){if(e.knock)t.t===`giveup`&&this.kill(e,e.knockBy,`zone`);else switch(e.reviving>=0&&t.t!==`revive`&&(e.reviving=-1),t.t){case`revive`:this.revive(e,t.id);break;case`fire`:Array.isArray(t.o)&&Array.isArray(t.d)&&t.o.length===3&&t.d.length>=3&&t.d.length<=36&&[...t.o,...t.d].every(e=>Number.isFinite(e))&&this.fire(e,t.o,t.d,t.at);break;case`reload`:this.reload(e);break;case`slot`:[0,1,2,3].includes(t.i)&&(t.i===3||e.guns[t.i])&&(e.cur=t.i,e.reloadAt=0,this.cancelUse(e));break;case`pick`:this.pick(e,t.id,t.i);break;case`order`:this.order(e);break;case`punch`:this.punch(e);break;case`doff`:this.doff(e,t.g);break;case`drop`:this.dropItem(e,t.item,t.n);break;case`use`:this.use(e,t.item);break;case`scope`:_i(t.item)?this.attach(e,t.item,!1,t.i):this.attachScope(e,t.item,!1,t.i);break;case`detach`:this.detach(e,t.i,t.a,t.out===1);break;case`cancel`:this.cancelUse(e);break;case`enter`:this.enter(e,t.id);break;case`exit`:this.exit(e);break;case`seat`:this.nextSeat(e);break;case`horn`:e.veh>=0&&e.seat===0&&this.events.push({k:`hn`,id:e.veh});break;case`throw`:{let n=ro[t.kind];if(!n||!(e.inv[n]>0)||!Array.isArray(t.v)||t.v.length!==3||!t.v.every(e=>Number.isFinite(e))||this.busySeat(e))return;let r=Math.hypot(...t.v),i=r>24?24/r:1;this.take(e,n,1),this.throwNade(e,t.kind,[t.v[0]*i,t.v[1]*i,t.v[2]*i])}}}}}}}enter(e,t){let n=this.vehicles[t];if(!n||n.dead||e.knock||e.veh>=0||e.mode!==Q.ground||e.swim&&!i3[n.type].boat||i6(n,e.x,e.z)>2.6||Math.abs(n.y-e.y)>2.2||n.seats.some(t=>t>=0&&this.players[t].team!==e.team))return;let r=n.seats.indexOf(-1);r<0||(n.seats[r]=e.idx,e.veh=t,e.seat=r,e.stance=1,e.ads=!1,e.reloadAt=0,this.cancelUse(e),this.place(e))}nextSeat(e){let t=e.veh>=0?this.vehicles[e.veh]:null;if(t)for(let n=1;n<t.seats.length;n++){let r=(e.seat+n)%t.seats.length;if(!(t.seats[r]>=0)){t.seats[e.seat]=-1,t.seats[r]=e.idx,e.seat=r,e.ads=!1,this.place(e);return}}}exit(e,t=!1){let n=e.veh>=0?this.vehicles[e.veh]:null;if(!n)return;let r=i3[n.type],i=this.world,a=r.seats[e.seat][0]>=0?1:-1,o=[[a*(r.W+.6),r.seats[e.seat][2]],[-a*(r.W+.6),r.seats[e.seat][2]],[0,r.L+.7],[0,-r.L-.7],[a*(r.W+.6),1.8],[-a*(r.W+.6),1.8]],s={x:0,y:0,z:0},c=!1;for(let[t,r]of o){m3(n,t,.9,r,s);let a=i.groundAt(s.x,s.z,n.y+1.1),o=i.clear(n.x,n.y+1.3,n.z,s.x,Math.max(s.y,a+.6),s.z);if(o&&i.forBoxes(s.x-.3,s.z-.3,s.x+.3,s.z+.3,e=>{let t=e*6;i.box[t]<s.x+.3&&i.box[t+3]>s.x-.3&&i.box[t+2]<s.z+.3&&i.box[t+5]>s.z-.3&&i.box[t+4]>a+.5&&i.box[t+1]<a+1.6&&(o=!1)}),o){e.x=s.x,e.z=s.z,e.y=Math.max(a,-1.35),c=!0;break}}c||(e.y=n.y+r.H),n.seats[e.seat]=-1,e.veh=-1,e.seat=0,e.stance=0,e.airY=e.y;let l=Math.hypot(n.vx,n.vz);e.vx=e.vz=e.vy=0,this.events.push({k:`fix`,to:e.idx,x:$(e.x),y:$(e.y),z:$(e.z)}),l>8&&!t&&this.damage(e,(l-7)*4.5,-1,null,!1,e.x,e.z)}busySeat(e){return e.veh>=0&&o3(this.vehicles[e.veh].type,e.seat)}place(e){let t=this.vehicles[e.veh],n=i3[t.type].seats[e.seat];m3(t,n[0],n[1],n[2],e),e.vx=t.vx,e.vz=t.vz,e.grounded=!0,e.swim=!1,e.stance=1,e.airY=e.y}driven(e,t,n){let r=this.vehicles[e.veh];if(t.length<13||r.dead)return;let[,,,,,,,i,a,o,s,c,l,u,d,f]=t,p=i3[r.type],m=Math.hypot(i-r.x,o-r.z),h=p.boat?0:this.world.groundAt(i,o,a+1);if(m>p.vmax*1.45*n+2.2||a-r.y>12*n+1.5||a>h+14||Math.abs(i)>1012||Math.abs(o)>1012){this.events.push({k:`vf`,to:e.idx,id:r.id,x:r.x,y:r.y,z:r.z,yaw:r.yaw});return}let g=Math.abs(r.v);r.x=i,r.y=Math.max(a,this.world.heightAt(i,o)-.3),r.z=o,r.yaw=s,r.pitch=I(c,-1.2,1.2),r.roll=I(l,-1.2,1.2),r.v=I(u,-12,p.vmax*1.4),r.steer=I(d,-1,1),r.slip=I(f||0,-20,20),r.vx=-Math.sin(s)*r.v,r.vz=-Math.cos(s)*r.v,r.lastY=r.y,r.still=0,this.crash(r,g-Math.abs(r.v))}crash(e,t){if(!(t<7)&&(this.hurtVehicle(e,(t-5)*(t-5)*2.2,-1),t>12))for(let n of e.seats.slice())n>=0&&this.damage(this.players[n],(t-11)*3.6,-1,null,!1,e.x,e.z)}hurtVehicle(e,t,n){e.dead||(e.hp-=t,e.still=0,n>=0&&(e.by=n),e.hp<=0&&this.explode(e))}explode(e){e.dead=!0,e.hp=0,this.events.push({k:`vx`,id:e.id,x:$(e.x),y:$(e.y),z:$(e.z)}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.by,r:420});let t=e.seats.filter(e=>e>=0);for(let n of t){let t=this.players[n];this.exit(t,!0),t.mode!==Q.dead&&this.damage(t,500,e.by,`boom`,!1,e.x,e.z)}for(let n of this.players){if(n.mode!==Q.ground||t.includes(n.idx))continue;let r=Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z);r<8&&this.world.clear(e.x,e.y+1.4,e.z,n.x,n.y+1,n.z)&&this.damage(n,140*(1-Math.max(0,r-3)/5.2),e.by,`boom`,!1,e.x,e.z)}for(let t of this.vehicles)t!==e&&!t.dead&&Math.hypot(t.x-e.x,t.z-e.z)<7&&this.hurtVehicle(t,420,e.by)}stepVehicles(e){for(let t of this.vehicles){if(t.y<-50||this.fleet.some(e=>e.v===t))continue;let n=t.seats[0]>=0?this.players[t.seats[0]]:null;if(t.dead&&Math.abs(t.v)<.1&&!t.air)continue;if((!n||n.bot)&&(Math.abs(t.v)>.05||t.air||Math.abs(t.slip)>.05||n)){let r=Math.abs(t.v);e6(this.world,t,n?.ai?n.ai.drive:null,this.vehicles,e),this.crash(t,r-Math.abs(t.v)),t.still=0}if(t.dead)continue;t.still+=e;let r=i3[t.type];if(t.hp<r.hp*.16&&this.hurtVehicle(t,r.hp*.032*e,-1),t.dead)continue;if(this.world.heightAt(t.x,t.z)<-1&&t.y<-.85&&(t.hp-=r.hp*.3*e,t.hp<=0)){t.dead=!0;for(let e of t.seats.slice())e>=0&&this.exit(this.players[e],!0);continue}for(let e of t.seats)e>=0&&this.players[e].mode!==Q.dead&&this.place(this.players[e]);let i=Math.hypot(t.vx,t.vz);if(n&&i>4&&this.t-t.noiseAt>.5&&(t.noiseAt=this.t,this.noise.push({x:t.x,z:t.z,t:this.t,p:n.idx,r:90})),i>4.5)for(let e of this.players)e.mode!==Q.ground||e.veh>=0||Math.abs(e.y-t.y)>1.6||Math.abs(e.x-t.x)>4||Math.abs(e.z-t.z)>4||i6(t,e.x,e.z)>.22||this.t-(e.hitCar||-9)<.8||n&&e.team===n.team&&e!==n||(e.hitCar=this.t,this.damage(e,(i-3)*9,n?n.idx:t.by,`car`,!1,t.x,t.z),e.bot&&e.mode===Q.ground&&(e.x+=t.vx*.12,e.z+=t.vz*.12))}}load(e){let t=0;for(let n in e.inv)t+=oa[n].w*(e.inv[n]||0);return t}give(e,t,n){let r=oa[t].w,i=r>0?Math.floor((ma[e.bag]-this.load(e))/r+1e-6):n,a=Math.min(n,Math.max(0,i));return a>0&&(e.inv[t]=(e.inv[t]||0)+a),a}take(e,t,n){let r=Math.min(n,e.inv[t]||0);return e.inv[t]=(e.inv[t]||0)-r,e.inv[t]||delete e.inv[t],r}pick(e,t,n){let r=this.loot.get(t);if(!r||e.veh>=0||Math.hypot(r.x-e.x,r.z-e.z)>3.4||Math.abs(r.y-e.y)>2.6)return!1;let i=r.item;if(ta(i)){let a={id:i,mag:r.mag??U[i].mag,scope:r.scope??0,att:r.att??0},o;o=U[i].slot===2?2:n===0||n===1?n:e.guns[0]?e.guns[1]?+(e.cur===1):1:0;let s=e.guns[o];e.guns[o]=a,this.removeLoot(t),s&&(this.moveParts(e,s,a),this.dropLoot(r.x,r.y,r.z,s.id,1,s.mag,s.scope,s.att));for(let t of ga)e.inv[t]>0&&this.attach(e,t,!0);for(let t of[`scope8`,`scope4`,`scope2`])!a.scope&&e.inv[t]>0&&this.attachScope(e,t,!0);return(e.cur===3||e.cur===o)&&(e.cur=o),e.reloadAt=0,!0}if(hi(i))return e.bot&&e.mel?!1:(this.removeLoot(t),e.mel&&this.dropLoot(r.x,r.y,r.z,e.mel,1),e.mel=i,!0);let a=/^(vest|helmet|bag)(\d)$/.exec(i);if(a){let n=Number(a[2]),i=a[1],o=e[i];if(o>=n&&e.bot||i===`bag`&&n<o&&this.load(e)>ma[n])return!1;let s=i===`vest`?mi[n]:i===`helmet`?io[n]:0;return e[i]=n,i===`vest`&&(e.vestDur=r.mag??s),i===`helmet`&&(e.helmetDur=r.mag??s),this.removeLoot(t),o&&this.dropLoot(r.x,r.y,r.z,`${i}${o}`,1),!0}let o=this.give(e,i,r.n);return o?(o>=r.n?this.removeLoot(t):(this.removeLoot(t),this.dropLoot(r.x,r.y,r.z,i,r.n-o)),i.startsWith(`scope`)&&this.attachScope(e,i,!0),_i(i)&&this.attach(e,i,!0),!0):(e.bot||this.events.push({k:`msg`,to:e.idx,m:`กระเป๋าเต็ม`}),!1)}moveParts(e,t,n){t.scope&&!n.scope&&U[n.id].scopeMax>=t.scope&&(n.scope=t.scope,t.scope=0);for(let r of ga)(t.att??0)&la[r]&&di(n.id,r)&&!((n.att??0)&la[r])&&!fi(r,n.att??0)&&(n.att=(n.att??0)|la[r],this.strip(e,t,r))}strip(e,t,n){t.att=(t.att??0)&~la[n];let r=t.mag-ao(t.id,t.att);if(r>0){t.mag-=r;let n=U[t.id].ammo;e.inv[n]=(e.inv[n]||0)+r}}attach(e,t,n=!1,r){if(e.inv[t]>0)for(let i of r===void 0?[e.cur,0,1,2]:[r]){let r=i<3?e.guns[i]:null;if(!r||!di(r.id,t)||(r.att??0)&la[t])continue;let a=fi(t,r.att??0);if(!(a&&n)){this.take(e,t,1),a&&(this.strip(e,r,a),e.inv[a]=(e.inv[a]||0)+1),r.att=(r.att??0)|la[t];return}}}order(e){e.reloadAt||([e.guns[0],e.guns[1]]=[e.guns[1],e.guns[0]],e.cur<2&&e.guns[1-e.cur]&&(e.cur=1-e.cur))}doff(e,t){if(![`vest`,`helmet`,`bag`].includes(t)||!e[t])return;if(t===`bag`&&this.load(e)>ma[0]){this.events.push({k:`msg`,to:e.idx,m:`ของในเป้มากเกินกว่าจะถอด`});return}let[n,r,i]=this.spot(e);this.dropLoot(n,r,i,`${t}${e[t]}`,1,t===`vest`?e.vestDur:t===`helmet`?e.helmetDur:void 0,void 0,void 0,this.hand(e)),e[t]=0}hand(e){return[$(e.x-Math.sin(e.yaw)*.35),$(e.y+V[e.stance]*.72),$(e.z-Math.cos(e.yaw)*.35)]}spot(e){let t=e.yaw+(this.rng()-.5)*.9,n=1.05+this.rng()*.75,r=e.y+.7;for(;n>.3&&!this.world.clear(e.x,r,e.z,e.x-Math.sin(t)*(n+.25),r,e.z-Math.cos(t)*(n+.25));)n-=.25;let i=e.x-Math.sin(t)*n,a=e.z-Math.cos(t)*n;return[$(i),$(this.world.groundAt(i,a,e.y+.6)),$(a)]}detach(e,t,n,r=!1){let i=[0,1,2].includes(t)?e.guns[t]:null,a;if(i&&!e.reloadAt){if(n===`scope`){if(!i.scope)return;a=`scope${i.scope}`,i.scope=0}else{if(!_i(n)||!((i.att??0)&la[n]))return;a=n,this.strip(e,i,n)}if(r){let[t,n,r]=this.spot(e);this.dropLoot(t,n,r,a,1,void 0,void 0,void 0,this.hand(e))}else this.give(e,a,1)||this.dropLoot(e.x,this.world.groundAt(e.x,e.z,e.y+.6),e.z,a,1)}}attachScope(e,t,n=!1,r){if(typeof t!=`string`||!t.startsWith(`scope`)||!(e.inv[t]>0))return;let i=Number(t.slice(5)),a=r===void 0?n?[0,1]:[e.cur,0,1]:[r];for(let r of a){let a=r<2?e.guns[r]:null;if(!a||U[a.id].scopeMax<i||a.scope===i||n&&a.scope>=i)continue;let o=a.scope;this.take(e,t,1),a.scope=i,o&&(e.inv[`scope${o}`]=(e.inv[`scope${o}`]||0)+1);return}}dropItem(e,t,n=1e9){let[r,i,a]=this.spot(e);if(t===3){e.mel&&this.dropLoot(r,i,a,e.mel,1,void 0,void 0,void 0,this.hand(e)),e.mel=null;return}if(typeof t==`number`){let n=e.guns[t];if(!n)return;e.guns[t]=null,e.cur===t&&(e.cur=e.guns[0]?0:e.guns[1]?1:e.guns[2]?2:3),this.dropLoot(r,i,a,n.id,1,n.mag,n.scope,n.att,this.hand(e));return}if(!(t in oa))return;let o=this.take(e,t,Math.max(1,Math.floor(Number(n)||1)));o&&this.dropLoot(r,i,a,t,o,void 0,void 0,void 0,this.hand(e))}reload(e){let t=e.cur<3?e.guns[e.cur]:null;!t||e.reloadAt||t.mag>=ao(t.id,t.att)||!(e.inv[U[t.id].ammo]>0)||(this.cancelUse(e),e.reloadAt=this.t+(t.id===`sg12`?na.first:U[t.id].reload/1e3*(t.mag>0?.85:1))*this.fumble(e))}fumble(e){return .75**(this.horde?.has(e.idx,`hands`)??0)*(e.armAt>this.t&&e.calm<this.t?1.18:1)}use(e,t){let n=oa[t];if(!n?.use||!(e.inv[t]>0)||e.useAt)return;let r=e.bleed>0||e.legAt>this.t||e.armAt>this.t;(t!==`gauze`&&t!==`firstaid`||!r)&&(t===`tape`?!(e.vest&&e.vestDur<mi[e.vest]||e.helmet&&e.helmetDur<io[e.helmet]):(n.heal||n.slow)&&t!==`coconut`&&e.hp+(n.heal?0:e.boost)>=100)?e.bot||this.events.push({k:`msg`,to:e.idx,m:t===`tape`?`ไม่มีเกราะหรือหมวกที่ต้องซ่อม`:`เลือดเต็มแล้ว`}):(e.reloadAt=0,e.useItem=t,e.useAt=this.t+n.use/1e3)}cancelUse(e){e.useAt=0,e.useItem=null}fire(e,t,n,r){let i=e.cur<3?e.guns[e.cur]:null;if(!i||e.useAt||this.busySeat(e))return;let a=U[i.id];if(i.mag<=0||(e.reloadAt&&i.id===`sg12`&&(e.reloadAt=0),e.reloadAt)||this.t-e.lastShot<a.delay/1e3*(e.bot?1:.8)-.012)return;let o=e.y+V[e.stance];Math.hypot(t[0]-e.x,t[1]-o,t[2]-e.z)>3.2&&(t=[e.x,o,e.z]),!e.bot&&!this.world.clear(e.x,o,e.z,t[0],t[1],t[2])&&(t=[e.x,o,e.z]),e.lastShot=this.t,e.safe=0;let s=((i.att??0)&la.supp)!==0;s||(e.lastLoud=this.t),i.mag--;let c=Math.min(a.pellets,Math.floor(n.length/3)),l=e.bot?0:typeof r==`number`&&Number.isFinite(r)?I(this.t-r,0,.45):I(e.rtt/2e3+.1,0,.35),u=[];for(let r=0;r<c;r++){let o=Math.hypot(n[r*3],n[r*3+1],n[r*3+2])||1,s=n[r*3]/o,c=n[r*3+1]/o,d=n[r*3+2]/o;u.push(Math.round(s*1e4)/1e4,Math.round(c*1e4)/1e4,Math.round(d*1e4)/1e4),this.bullets.push({o:e.idx,x:t[0],y:t[1],z:t[2],vx:s*a.vel,vy:c*a.vel,vz:d*a.vel,t:0,gun:i.id,rewind:l,ox:t[0],oy:t[1],oz:t[2],k:1,w:0})}this.events.push({k:`s`,p:e.idx,w:gi(i.id),o:[$(t[0]),$(t[1]),$(t[2])],d:u,...s?{q:1}:{}}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.idx,r:(i.id===`sm9`||i.id===`sl9`?130:i.id===`hm7`?420:330)*(s?.3:1)})}posAt(e,t){if(t<.02||e.histN<2)return e;let n=this.t-t;for(let t=1;t<Math.min(e.histN,m5);t++){let r=(e.histN-t)%m5*6,i=(e.histN-t-1+320)%m5*6,a=e.hist;if(a[i]<=n&&a[r]>=n){let e=(n-a[i])/Math.max(1e-6,a[r]-a[i]);return{x:y(a[i+1],a[r+1],e),y:y(a[i+2],a[r+2],e),z:y(a[i+3],a[r+3],e),stance:a[r+4],yaw:a[r+5]}}}return e}stepBullets(e){let t=[];for(let n of this.bullets){let r=n.x+n.vx*e,i=n.y+n.vy*e-4.9*e*e,a=n.z+n.vz*e,o=r-n.x,s=i-n.y,c=a-n.z,l=Math.hypot(o,s,c),u=o/l,d=s/l,f=c/l,p=this.world.raycast(n.x,n.y,n.z,u,d,f,l),m=p?p.t:l,h=null,g=!1,_,v=this.players[n.o];for(let e of this.players){if(e.idx===n.o||e.mode!==Q.ground||e.team===v.team)continue;let t=this.posAt(e,n.rewind),r=t.x-n.x,i=t.z-n.z,a=sa(e.zed),o=I(r*u+(t.y+.9*a-n.y)*d+i*f,0,m),s=Math.hypot(n.x+u*o-t.x,n.y+d*o-t.y-.9*a,n.z+f*o-t.z);if(e.ai&&s<2.6&&o>0&&!this.horde&&(e.ai.press=Math.min(1,e.ai.press+sx(s))),s>1.5*a)continue;let c=-Math.sin(t.yaw),l=-Math.cos(t.yaw),p;if(t.stance===2)p=this.testBody(n,u,d,f,m,t.x+c*.62,t.y+.3,t.z+l*.62,.17,t.x+c*.4,t.y+.2,t.z+l*.4,t.x-c*.8,t.y+.14,t.z-l*.8,.22,t.y-1);else{let r=A[t.stance]*a,i=(t.stance===1?.12:e.zed>=0?.2:.03)*a,o=-l*e.lean,s=c*e.lean;p=this.testBody(n,u,d,f,m,t.x+c*i+o*.4,t.y+r-.2*a-(e.zed>=0?.06*a:0),t.z+l*i+s*.4,.17*a,t.x,t.y+.12,t.z,t.x+o*.26+c*i*.5,t.y+r-.5*a,t.z+s*.26+l*i*.5,.27*a,t.y+r*.46)}p&&p.t<m&&(m=p.t,h=e,g=p.head,_=p.part)}let y=null,b=-1,x=m;for(let e of this.vehicles){if(e.id===v.veh)continue;let t=e.x-e.vx*n.rewind,r=e.z-e.vz*n.rewind;if(Math.abs(t-n.x)>l+4||Math.abs(r-n.z)>l+4)continue;let i=r6({x:t,y:e.y,z:r,yaw:e.yaw,type:e.type},n.x,n.y,n.z,u,d,f,x);i>=0&&i<x&&!(h&&h.veh===e.id&&n.y+d*m>e.y+1.02)&&(x=i,y=e,b=-1);let a=_3({x:t,y:e.y,z:r,yaw:e.yaw,type:e.type},n.x,n.y,n.z,u,d,f,Math.min(m,x+.3));a&&(x=Math.min(x,a.t),y=e,b=a.i)}if(y){let e=U[n.gun];b>=0&&!y.dead?(!(y.flat>>b&1)&&this.rng()<(e.pellets>1?.25:.7)&&(y.flat|=1<<b,y.still=0,this.events.push({k:`ty`,id:y.id,i:b,x:$(n.x+u*x),y:$(n.y+d*x),z:$(n.z+f*x)})),this.hurtVehicle(y,e.dmg*.25*n.k,n.o)):this.hurtVehicle(y,e.dmg*n.k*+!y.dead,n.o)}else if(h){let e=U[n.gun],t=Math.hypot(n.x+u*m-n.ox,n.z+f*m-n.oz),r=n.gun===`sg12`?I(1.1-t/55,.2,1):n.gun===`sn8`||n.gun===`dm7`?I(1.05-t/1600,.7,1):I(1.08-t/620,.5,1),i=v.bot&&!h.bot?Math.min(e.head,g5[this.opt.level].head):e.head,a=e.dmg*r*n.k*(g?i:_?h.zed>=0?.75:_8[_]:1),o=this.damage(h,a,n.o,n.gun,g,n.ox,n.oz,_),s=h.mode===Q.dead;this.events.push({k:`h`,to:n.o,dmg:Math.round(o),head:+!!g,kill:+!!s,x:$(n.x+u*m),y:$(n.y+d*m),z:$(n.z+f*m)})}else if(p){let e=n.w<2?h8(this.world,n.gun,p,u,d,f):null;if(!e)continue;n.x=e.x,n.y=e.y,n.z=e.z,n.k*=e.keep,n.w++,t.push(n)}else n.x=r,n.y=i,n.z=a,n.vy-=9.8*e,n.t+=e,n.t<1.8&&Math.abs(n.x)<1400&&Math.abs(n.z)<1400&&t.push(n)}this.bullets=t}testBody(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){let _=(a-e.x)*t+(o-e.y)*n+(s-e.z)*r;if(_>0&&_<i+.2){let i=Math.hypot(e.x+t*_-a,e.y+n*_-o,e.z+r*_-s);if(i<c)return{t:Math.max(0,_-Math.sqrt(c*c-i*i)),head:!0}}let v=f-l,y=p-u,b=m-d,x=e.x-l,S=e.y-u,C=e.z-d,w=t*v+n*y+r*b,T=v*v+y*y+b*b,E=t*x+n*S+r*C,D=v*x+y*S+b*C,O=T-w*w,k=O>1e-6?I((D-w*E)/O,0,1):0,A=I(k*w-E,0,i);k=I((A*w+D)/T,0,1),A=I(k*w-E,0,i);let j=Math.hypot(e.x+t*A-l-v*k,e.y+n*A-u-y*k,e.z+r*A-d-b*k);return j<h?{t:Math.max(0,A-Math.sqrt(h*h-j*j)),head:!1,part:e.y+n*A<g?`leg`:g>u&&k>.52&&j>h*.7?`arm`:void 0}:null}damage(e,t,n,r,i,a,o,s){if(e.mode===Q.dead||this.phase===`lobby`||this.phase===`end`||this.t<e.safe||this.phase===`sail`&&e.veh>=0)return 0;if(this.horde)return this.horde.hurt(e,t,n,r,i,a,o,s);if(this.field&&n>=0&&n!==e.idx&&this.players[n].team===e.team)return 0;if(e.hurtAt=this.t,e.bot&&n>=0&&this.players[n].bot?t*=this.botDuel():!e.bot&&n>=0&&this.players[n].bot&&r!==`car`&&(t*=g5[this.opt.level].cut),r&&r!==`car`&&r!==`boom`){if(i&&e.helmet){let n=fa(no[e.helmet],e.helmetDur);e.helmetDur-=t*.7,t*=1-n,e.helmetDur<=0&&(e.helmet=0)}else if(!i&&!s&&e.vest){let n=fa(ra[e.vest],e.vestDur);e.vestDur-=t*.7,t*=1-n,e.vestDur<=0&&(e.vest=0)}}if(this.wound(e,t,r,s),t=Math.min(t,e.hp),e.hp-=t,n>=0&&(e.lastHitBy=n,n!==e.idx&&(this.players[n].dmgDone+=t),e.ai&&n!==e.idx)){e.ai.alert=this.t;let t=this.players[n];(e.ai.target<0||this.rng()<.4)&&(e.ai.target=n,e.ai.lx=t.x,e.ai.ly=t.y,e.ai.lz=t.z,e.ai.seenAt=this.t,e.ai.sawAt=this.t+.25+(1-e.ai.skill)*.5+(t.bot?0:g5[this.opt.level].react),e.ai.lockAt=e.ai.sawAt)}return e.bot||this.events.push({k:`d`,to:e.idx,dx:$(a-e.x),dz:$(o-e.z),dmg:Math.round(t*10)/10}),e.hp<=.01&&(n>=0&&i&&this.players[n].headshots++,!this.field&&!e.knock&&this.standing(e).length?this.knockDown(e,n,r??`zone`):this.kill(e,e.knock&&e.knockBy>=0?e.knockBy:n,r??`zone`,i)),t}wound(e,t,n,r){let i=this.field?.4:1,a=this.t;n===`frag`&&t>22&&this.rng()<.6&&(r=this.rng()<.6?`leg`:`arm`),n===`car`&&t>12&&(r=`leg`),r&&t>=ex.sore&&(r===`leg`?e.legAt=Math.max(e.legAt,a+ex.leg*i):e.armAt=Math.max(e.armAt,a+ex.arm*i)),!this.field&&n&&n!==`fire`&&n!==`car`&&t>=ex.open&&e.bleed<ex.most&&(e.bleed||(e.clotAt=a+ex.clot),e.bleed++)}patch(e){e.bleed=0,e.legAt=e.armAt=0}standing(e){return this.players.filter(t=>t!==e&&t.team===e.team&&t.mode!==Q.dead&&!t.knock)}knockDown(e,t,n){e.knockHow=n,e.knock=!0,e.knocks++,e.knockBy=t===e.idx?-1:t,e.hp=100,e.boost=0,e.stance=2,e.lean=0,e.ads=!1,e.reloadAt=0,e.reviving=-1,this.cancelUse(e),e.veh>=0&&this.exit(e,!0),e.stance=2,this.events.push({k:`kn`,a:t,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:gi(n===`frag`?`frag`:n)}),this.wipe(e.team)}wipe(e){if(this.horde)return;let t=this.players.filter(t=>t.team===e&&t.mode!==Q.dead);if(!t.some(e=>!e.knock))for(let e of t)this.kill(e,e.knockBy,`zone`)}revive(e,t){let n=this.players[t];!n||n.team!==e.team||!n.knock||n.mode!==Q.ground||e.veh>=0||Math.hypot(n.x-e.x,n.z-e.z)>2.6||Math.abs(n.y-e.y)>1.8||this.players.some(n=>n!==e&&n.reviving===t)||(this.cancelUse(e),e.reloadAt=0,e.reviving=t,e.reviveAt=this.t+(this.horde?_a.revive/(this.horde.has(e.idx,`medic`)?2:1):7))}stepRevive(e){let t=this.players[e.reviving];!t||!t.knock||t.mode!==Q.ground||e.knock||Math.hypot(t.x-e.x,t.z-e.z)>2.9?e.reviving=-1:this.t<e.reviveAt||(e.reviving=-1,t.knock=!1,t.knockBy=-1,t.hp=this.horde?45:15,this.patch(t),this.horde&&(t.safe=this.t+1.5),t.stance=1,this.events.push({k:`rv`,a:e.idx,v:t.idx}))}leader(e){if((this.opt.squad??1)<2)return null;let t=null;for(let n of this.players)n.team===e.team&&n.mode!==Q.dead&&(!t||t.bot&&!n.bot)&&(t=n);return t===e?null:t}kill(e,t,n,r=!1){if(e.mode===Q.dead)return;e.knock&&t>=0&&n===`zone`&&(n=e.knockHow),e.hp=0,e.knock=!1,e.reviving=-1,e.veh>=0&&this.exit(e,!0),e.mode=Q.dead,e.diedAt=this.t,e.place=this.teams()+1;let i=t>=0?this.players[t]:null;if(i&&i!==e&&i.team!==e.team&&i.kills++,e.deaths++,this.events.push({k:`k`,a:i?i.idx:-1,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:gi(n===`frag`?`frag`:n),head:+!!r,dist:i?Math.round(Math.hypot(i.x-e.x,i.z-e.z)):0}),this.horde){e.guns=[null,null,null],e.inv={},e.cur=3,e.vest=e.helmet=0;return}if(this.field){i&&i.team!==e.team&&this.score[i.team]++,e.guns=[null,null,null],e.inv={},e.cur=3,e.vest=e.helmet=0,this.phase===`play`&&(e.backAt=this.t+ha.back);return}let a=[];for(let t of e.guns)t&&a.push([t.id,1,t.mag,t.scope,t.att]);for(let t in e.inv)a.push([t,e.inv[t]]);e.mel&&a.push([e.mel,1,void 0]),e.vest&&a.push([`vest${e.vest}`,1,Math.round(e.vestDur)]),e.helmet&&a.push([`helmet${e.helmet}`,1,Math.round(e.helmetDur)]),e.bag&&a.push([`bag${e.bag}`,1]),(this.world.heightAt(e.x,e.z)>-.8||e.y>0)&&a.forEach(([t,n,r,i,a],o)=>{let s=o*2.4,c=.35+.16*Math.sqrt(o)*1.6,l=e.x+Math.cos(s)*c,u=e.z+Math.sin(s)*c;this.dropLoot(l,this.world.groundAt(l,u,e.y+.6),u,t,n,r,i,a)}),e.inv={},e.guns=[null,null,null];let o=this.players.filter(t=>t.team===e.team);if(o.every(e=>e.mode===Q.dead))for(let t of o)t.bot||(t.place=e.place,this.result(t,!1));else this.wipe(e.team);this.checkEnd()}result(e,t){this.events.push({k:`r`,to:e.idx,place:t?1:e.place,kills:e.kills,dmg:Math.round(e.dmgDone),time:Math.round(this.t-this.startAt),hs:e.headshots,win:+!!t})}elapsed(){return this.t-this.startAt}checkEnd(){if(this.field||this.horde||this.phase===`end`||this.phase===`lobby`)return;let e=new Set;for(let t of this.players)t.mode!==Q.dead&&e.add(t.team);if(e.size<=1){this.phase=`end`,this.endAt=this.t;for(let t of this.players)!t.bot&&e.has(t.team)&&(t.place=1,this.result(t,!0))}}throwNade(e,t,n){let r={id:this.nadeId++,owner:e.idx,kind:t,x:e.x-Math.sin(e.yaw)*.4,y:e.y+V[e.stance]+.1,z:e.z-Math.cos(e.yaw)*.4,vx:n[0],vy:n[1],vz:n[2],at:this.t+[3.6,2.4,6,1.9][t]};this.nades.push(r),this.events.push({k:`g`,id:r.id,p:e.idx,t,o:[$(r.x),$(r.y),$(r.z)],v:[$(n[0]),$(n[1]),$(n[2])]})}stepNades(e){for(let t of this.nades)t7(this.world,t,e)&&t.kind===2&&(t.at=this.t);this.burn();let t=this.nades.filter(e=>this.t>=e.at);if(t.length){this.nades=this.nades.filter(e=>this.t<e.at);for(let e of t)if(this.events.push({k:`b`,id:e.id,t:e.kind,x:$(e.x),y:$(e.y),z:$(e.z)}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.owner,r:380}),e.kind===1)this.smokes.push({x:e.x,y:e.y,z:e.z,until:this.t+28});else if(e.kind===2){let t=this.world.groundAt(e.x,e.z,e.y+.6);t>-.3&&e.y>-.2&&this.fires.push({x:e.x,y:t,z:e.z,until:this.t+8,next:this.t+.2,owner:e.owner})}else if(e.kind===3)this.dazzle(e);else{for(let t of this.vehicles){let n=Math.max(0,Math.hypot(t.x-e.x,t.y+.6-e.y,t.z-e.z)-1.2);n<6&&this.hurtVehicle(t,620*(1-n/6.5),e.owner)}for(let t of this.players){if(t.mode!==Q.ground)continue;let n=t.y+A[t.stance]*.5,r=Math.hypot(t.x-e.x,n-e.y,t.z-e.z);if(r>9.5||t.team===this.players[e.owner].team&&t.idx!==e.owner||!this.world.clear(e.x,e.y+.35,e.z,t.x,n,t.z))continue;let i=r<3?130:130*(1-(r-3)/6.5),a=this.damage(t,i*(1-fa(ra[t.vest],t.vestDur)*.6),e.owner,`frag`,!1,e.x,e.z);t.idx!==e.owner&&this.events.push({k:`h`,to:e.owner,dmg:Math.round(a),head:0,kill:+(t.hp<=0),x:$(t.x),y:$(n),z:$(t.z)})}}}}burn(){if(this.fires.length){this.fires=this.fires.filter(e=>e.until>this.t);for(let e of this.fires)if(!(this.t<e.next)){e.next=this.t+.25;for(let t of this.vehicles)Math.hypot(t.x-e.x,t.z-e.z)<3.8000000000000003&&Math.abs(t.y-e.y)<1.6&&this.hurtVehicle(t,9,e.owner);for(let t of this.players){if(t.mode!==Q.ground||t.veh>=0||Math.hypot(t.x-e.x,t.z-e.z)>3.2||t.y-e.y>1.3||e.y-t.y>1.3||t.team===this.players[e.owner].team&&t.idx!==e.owner||!this.world.clear(e.x,e.y+.5,e.z,t.x,t.y+.5,t.z))continue;let n=this.damage(t,6,e.owner,`fire`,!1,e.x,e.z);t.idx!==e.owner&&this.events.push({k:`h`,to:e.owner,dmg:Math.round(n),head:0,kill:+(t.hp<=0),x:$(t.x),y:$(t.y+1),z:$(t.z)})}}}}dazzle(e){for(let t of this.players){if(t.mode!==Q.ground)continue;let n=t.y+V[t.stance],r=e.x-t.x,i=e.z-t.z,a=Math.hypot(r,e.y+.3-n,i);if(a>17||!this.world.clear(e.x,e.y+.3,e.z,t.x,n,t.z))continue;let o=a<1.5?1:(r*-Math.sin(t.yaw)+i*-Math.cos(t.yaw))/Math.max(.1,Math.hypot(r,i)),s=5*Math.min(1,1.25-a/17)*(o>.35?1:o>-.2?.55:.22);s<.4||(t.ai?(t.ai.blind=this.t+s,t.ai.target=-1):this.events.push({k:`fl`,to:t.idx,s:$(s)}))}}smokeBlocks(e,t,n,r,i,a){for(let o of this.smokes){let s=r-e,c=i-t,l=a-n,u=s*s+c*c+l*l||1,d=I(((o.x-e)*s+(o.y+1.5-t)*c+(o.z-n)*l)/u,0,1);if(Math.hypot(e+s*d-o.x,t+c*d-o.y-1.5,n+l*d-o.z)<4.2)return!0}return!1}tick(e){this.t+=e;let t=this.t;if(this.phase===`lobby`){this.players.some(e=>!e.bot&&e.connected)&&(this.countdown-=e);for(let e of this.players)this.record(e);this.countdown<=0&&this.start()}else if(this.phase===`end`)this.stepNades(e);else if(this.field&&this.stepField(),this.horde&&this.horde.step(e),this.out.step(.8),this.phase!==`end`){if((this.fleet.length||this.phase===`sail`)&&this.stepFleet(e),this.storm&&this.phase===`play`){let{soon:t,shut:n}=this.zone;this.storm.step(e),(t!==this.zone.soon||n!==this.zone.shut)&&this.events.push({k:`st`,soon:this.zone.soon,shut:this.zone.shut})}this.noise=this.noise.filter(e=>t-e.t<1.2),this.smokes=this.smokes.filter(e=>e.until>t),t>this.nextVan&&this.zone.phase<4&&(this.nextVan=t+120,this.park()),this.stepVehicles(e);for(let n of this.players)if(n.mode!==Q.dead){if(n.zed>=0)this.horde.move(n,e),this.record(n);else if(n.ai&&this.botStep(n,e),n.knock&&(this.players.some(e=>e.reviving===n.idx)||(n.hp-=100/90*e*(1+(n.knocks-1)*.6)),n.hp<=0))this.kill(n,n.knockBy,`zone`);else{if(n.reviving>=0&&this.stepRevive(n),n.mode===Q.ground&&t>n.veilAt&&(n.veilAt=t+.2,n.veil=ux(this.world,n.x,n.y,n.z,n.stance,Math.hypot(n.vx,n.vz))),n.bleed&&!n.knock&&(t>=n.clotAt?(n.bleed--,n.clotAt=t+ex.clot):n.hp>ex.floor&&(n.hp=Math.max(ex.floor,n.hp-e*ex.drip*n.bleed))),n.boost>0){let t=Math.min(n.boost,e*pi);n.boost-=t,n.hp=Math.min(100,n.hp+t)}if(n.mode===Q.ground&&this.phase===`play`&&o8(this.zone,n.x,n.z)){let t=!!this.storm&&this.roofed(n);n.wet=Math.min(30,n.wet+e*(t?.4:1));let r=this.zone.dps*e*(t?a8:1)*(this.storm?i8(n.wet):1);n.hp-=r,n.hp<=0&&(!n.knock&&(this.horde||this.standing(n).length)?this.knockDown(n,-1,`zone`):this.kill(n,n.knock?n.knockBy:-1,`zone`))}else n.wet>0&&(n.wet=Math.max(0,n.wet-e*.8));if(n.mode!==Q.dead){if(n.reloadAt&&t>=n.reloadAt){let e=n.cur<3?n.guns[n.cur]:null;if(n.reloadAt=0,e){let r=U[e.id],i=ao(e.id,e.att)+(e.mag>0&&pa(e.id)?1:0);e.mag+=this.take(n,r.ammo,I(i-e.mag,0,e.id===`sg12`?1:999)),e.id===`sg12`&&e.mag<i&&(n.inv[r.ammo]??0)>0&&(n.reloadAt=t+na.each*this.fumble(n))}}if(n.useAt&&t>=n.useAt&&n.useItem){let e=n.useItem;if(this.cancelUse(n),this.take(n,e,1)){let r=oa[e];n.hp=Math.min(100,n.hp+(r.heal??0)),r.heal&&this.patch(n),n.boost=Math.min(80,n.boost+(r.slow??0)),e===`inhaler`&&(n.calm=t+25),(e===`coconut`||e===`inhaler`)&&this.events.push({k:`fresh`,to:n.idx,air:e===`coconut`?1:.5}),e===`tape`&&(n.vest&&(!n.helmet||n.vestDur/mi[n.vest]<=n.helmetDur/io[n.helmet])?n.vestDur=Math.min(mi[n.vest],n.vestDur+90):n.helmet&&(n.helmetDur=Math.min(io[n.helmet],n.helmetDur+90)))}}this.record(n)}}}this.stepBullets(e),this.stepNades(e),this.checkEnd()}}record(e){let t=e.veh>=0?this.vehicles[e.veh].seats[0]:-1,n=(t>=0?this.players[t].at:e.at)||this.t;if(e.histN&&e.hist[(e.histN-1)%m5*6]>=n)return;let r=e.histN%m5*6;e.hist[r]=n,e.hist[r+1]=e.x,e.hist[r+2]=e.y,e.hist[r+3]=e.z,e.hist[r+4]=e.stance,e.hist[r+5]=e.yaw,e.histN++}roofed(e){if(this.t-this.roofAt[e.idx&255]>.5){this.roofAt[e.idx&255]=this.t;let t=e.y+A[e.stance]+.1;this.roofOn[e.idx&255]=+!this.world.clear(e.x,t,e.z,e.x,t+9,e.z)}return!!this.roofOn[e.idx&255]}punch(e){if(e.mode!==Q.ground||e.knock||e.veh>=0||e.swim||e.cur<3&&e.guns[e.cur]||this.t-e.lastShot<ea(e.mel).rate*.95)return;let t=ea(e.mel);e.lastShot=this.t,this.events.push({k:`pn`,p:e.idx});let n=null,r=.55;for(let i of this.players){if(i===e||i.team===e.team||i.mode!==Q.ground||Math.abs(i.y-e.y)>1.3)continue;let a=i.x-e.x,o=i.z-e.z,s=Math.hypot(a,o);if(s>t.reach)continue;let c=(a*-Math.sin(e.yaw)+o*-Math.cos(e.yaw))/Math.max(.2,s);c>r&&this.world.clear(e.x,e.y+1.2,e.z,i.x,i.y+1,i.z)&&(r=c,n=i)}if(!n)return;let i=this.damage(n,t.dmg,e.idx,null,!1,e.x,e.z);this.events.push({k:`h`,to:e.idx,dmg:Math.round(i),head:0,kill:+(n.mode===Q.dead),x:$(n.x),y:$(n.y+1.3),z:$(n.z)})}park(){let e=this.vehicles.find(e=>e.type===i3.length-1&&e.y<-50);if(!e||!this.storm)return;let t=this.world;for(let n=0;n<80;n++){let n=t.roads[Math.floor(this.rng()*t.roads.length)],r=n.pts.length/2,i=1+Math.floor(this.rng()*(r-3)),a=n.pts[i*2+2]-n.pts[i*2],o=n.pts[i*2+3]-n.pts[i*2+1],s=Math.hypot(a,o)||1,c=n.width/2-.6,l=n.pts[i*2]+o/s*c,u=n.pts[i*2+1]-a/s*c;if(this.storm.dry(l,u)<100||t.heightAt(l,u)<1.8||!t.clear(l,t.heightAt(l,u)+.7,u,l,t.heightAt(l,u)+6,u)||this.vehicles.some(t=>t!==e&&Math.hypot(t.x-l,t.z-u)<9)||this.players.some(e=>!e.bot&&e.mode===Q.ground&&Math.hypot(e.x-l,e.z-u)<90))continue;let d=!1;if(t.forBoxes(l-3,u-3,l+3,u+3,e=>{t.box[e*6+4]>t.heightAt(l,u)+.4&&t.box[e*6+1]<t.heightAt(l,u)+2.4&&(d=!0)}),d)continue;Object.assign(e,{x:l,z:u,y:t.heightAt(l,u),yaw:Math.atan2(-a/s,-o/s),still:0,vx:0,vz:0,v:0,flat:0}),d3(t,e),this.vans.push(e);let f=(n,r,i,a)=>{let o=e.x+Math.cos(e.yaw)*i+Math.sin(e.yaw)*a,s=e.z-Math.sin(e.yaw)*i+Math.cos(e.yaw)*a;this.dropLoot(o,t.groundAt(o,s,e.y+1.2),s,n,r,ta(n)?U[n].mag:void 0,ta(n)?4:void 0)};[[this.rng()<.5?`sn8`:this.rng()<.5?`dm7`:`hm7`,1],[`asn`,20],[this.rng()<.5?`vest3`:`helmet3`,1],[`firstaid`,2],[`coconut`,3],[`skewer`,4],[this.rng()<.5?`scope8`:`bag3`,1],[`a762`,60],[`supp`,1]].forEach(([e,t],n)=>f(e,t,n<5?-1.7:1.7,2.6-n%5*1.05)),this.events.push({k:`van`,id:e.id,x:$(l),z:$(u)});return}}botStep(e,t){let n=e.ai,r=this.world,i=this.t;if(e.mode!==Q.ground||this.phase===`sail`&&e.veh>=0)return;if(e.knock){e.stance=2;return}if(e.reviving>=0){e.stance=1,e.vx=e.vz=0;return}let a=this.leader(e);if(e.veh>=0)return e.seat===0?this.botDrive(e,n,t):this.botRide(e,n,a,t);n.think-=t,n.think<=0&&(n.think=.22+this.rng()*.16,this.horde?this.horde.mate(e,n):this.botThink(e,n));let o=n.target>=0?this.players[n.target]:null,s=0,c=0,l=re.run,u=e.yaw,d=0,f=e.cur<3?e.guns[e.cur]:null;n.press=cx(n.press,t),n.flee&&n.cover&&(n.cover=null);let p=!!o&&!!f&&i-n.seenAt<(n.cover&&n.cs>1&&o.mode===Q.ground?8:2.6)&&!(n.flee&&Math.hypot(n.lx-e.x,n.lz-e.z)>20);if(f&&f.mag===0&&!e.reloadAt&&this.reload(e),p&&o){let t=i-n.seenAt<.45,r=U[f.id],a=Math.hypot(n.lx-e.x,n.lz-e.z),p=a/r.vel,m=n.lx+(t?o.vx*p*n.skill:0)+n.errX*a,h=n.lz+(t?o.vz*p*n.skill:0)+n.errX*a*.4,g=n.ly+A[o.stance]*.62+n.errY*a+4.9*p*p,_=e.y+V[e.stance];u=Math.atan2(-(m-e.x),-(h-e.z)),d=Math.atan2(g-_,a);let v=this.dig(e,n,a,t,f);if(v){let r=n.cs===3&&!v.low,o=(r?v.px:v.x)-e.x,d=(r?v.pz:v.z)-e.z,f=Math.hypot(o,d);if(f>.12&&(s=o/f,c=d/f),n.cs===1){let r=f>3.5&&(!t||n.press>.45);l=r?re.sprint*.95:re.run*.9,e.stance=0,e.ads=!1,r&&(u=this.avoid(e,Math.atan2(-o,-d),f),s=-Math.sin(u),c=-Math.cos(u))}else l=Math.min(3.4,f*7),e.stance=n.cs===2&&v.low?1:0,e.lean=n.cs===3?v.side:0,e.ads=n.cs===3&&a>12,n.cs===3&&i-n.seenAt>1&&(u+=Math.sin(i*1.3+e.idx)*.22)}else{i>n.strafeAt&&(n.strafeAt=i+.6+this.rng()*1.2,n.strafe=this.rng()<(a>22?.5:.12)?0:this.rng()<.5?-1:1,e.stance=+(a>18&&!n.strafe&&this.rng()<.8),!this.field&&(a>70&&this.rng()<.5||a>35&&n.press>.6)&&(e.stance=2));let t=-Math.sin(u),o=-Math.cos(u),d=r.id===`sg12`?10:r.id===`sm9`||r.id===`sl9`?26:60,f=this.horde?a<9?-1:0:a>d?.55:a<6?-.5:0;s=-o*n.strafe+t*f,c=t*n.strafe+o*f,l=e.stance===2?re.prone:e.stance===1?re.crouch:re.ads*1.25,e.ads=a>12}e.hp<45&&!t&&!n.flee&&!n.cover&&this.botHeal(e);let y=Math.abs(P(u,e.yaw))<.09+.6/Math.max(4,a);if(t&&y&&n.cs!==2&&i>n.sawAt&&(!e.reloadAt||f.id===`sg12`&&f.mag>2)&&!e.useAt&&i>n.burstAt&&i-e.lastShot>=r.delay/1e3+(r.auto?0:.12+(1-n.skill)*.3)){let t=(.004+(1-n.skill)*.016)*(e.ads?1:1.7)*(1+n.burst*.09)*(Math.hypot(o.vx,o.vz)>3?1.35:1)*(Math.hypot(e.vx,e.vz)>2?1.3:1)*lx(n.press)*(e.armAt>i&&e.calm<i?1.35:1)*this.wild(e,n,o)+r.ads,s=[];for(let n=0;n<r.pellets;n++){let n=r.pellets>1?r.ads:0,i=e.yaw+(this.rng()+this.rng()-1)*(t+n),a=e.pitch+(this.rng()+this.rng()-1)*(t+n)*.8;s.push(-Math.sin(i)*Math.cos(a),Math.sin(a),-Math.cos(i)*Math.cos(a))}this.fire(e,[e.x-Math.sin(e.yaw)*.35,_,e.z-Math.cos(e.yaw)*.35],s);let c=!o.bot&&this.opt.level!==`hard`;++n.burst>(c?2:a<25?10:4)+this.rng()*4&&(n.burst=0,n.burstAt=i+(c?.55:.25)+this.rng()*(.9-n.skill*.5))}}else{e.ads=!1,e.lean=0,n.cover=null,n.cs=0,e.stance!==0&&(e.stance=0),(e.hp<60||e.bleed||e.legAt>i+6)&&i-n.alert>3&&!n.flee&&this.botHeal(e);let t=n.path[0]??n.goal,a=!1;if(t&&t===n.goal&&!this.field&&!this.horde){let o=Math.hypot(t.x-e.x,t.z-e.z);for(o>60&&(!n.bound||Math.hypot(n.bound.x-t.x,n.bound.z-t.z)>24||i-n.laid>45)&&(n.trail=n5(r,e.x,e.z,t.x,t.z),n.bound={x:t.x,z:t.z},n.laid=i),o<40&&(n.trail=[]);n.trail.length&&Math.hypot(n.trail[0].x-e.x,n.trail[0].z-e.z)<9;)n.trail.shift();n.trail.length&&n.bound&&Math.hypot(n.bound.x-t.x,n.bound.z-t.z)<=24&&(t=n.trail[0],a=!0)}if(t&&!(e.useAt&&e.useItem)){let r=t.x-e.x,o=t.z-e.z,d=Math.hypot(r,o);if(!a&&d<(n.path.length?n.exit||this.horde?.38:.7:2.2))n.path.length?n.path.shift():n.goal=null,this.field&&n.post&&!n.path.length&&(n.post.until=i+2+this.rng()*6);else{let t=Math.atan2(-r,-o);n.heading&&(n.stuck>.5||i<n.hold)?t+=n.heading:!this.field&&!this.horde&&(t=this.avoid(e,t,d)),s=-Math.sin(t),c=-Math.cos(t),u=t;let f=a||!!this.storm&&this.storm.dry(e.x,e.z)<25;l=this.field?d>5&&i-n.alert>2&&e.idx%3?re.sprint*.94:re.run:n.path.length?re.run:f||d>40?re.sprint*.93:re.run,n.exit&&n.path.length&&(l=Math.min(l,3.9))}}this.field&&n.post&&!n.path.length&&i<n.post.until&&(u=Math.atan2(-(n.post.x-e.x),-(n.post.z-e.z))+Math.sin(i*.7+e.idx)*.45,e.stance=e.idx%2?1:0),n.hush&&n.target<0?i>n.hush.until||n.flee?n.hush=null:(s=c=0,e.stance=1,u=Math.atan2(-(n.hush.x-e.x),-(n.hush.z-e.z))+Math.sin(i*1.1+e.idx)*.35):i-n.alert<4&&n.target<0&&(u+=Math.sin(i*2+e.idx)*.8)}e.useAt&&(l=Math.min(l,1.6)),e.legAt>i&&(l=Math.min(l,ex.limp));let m=(p?5+n.skill*7:6)*t;e.yaw+=I(P(u,e.yaw),-m,m),e.pitch+=I(d-e.pitch,-m,m);let h=e.x,g=e.z;if(n.blind>i){let t=e.idx*2.1+Math.floor(i*1.4)*2.4;s=Math.cos(t)*.6,c=Math.sin(t)*.6,l=1.6}for(let t of this.fires){let n=Math.hypot(e.x-t.x,e.z-t.z);n>4.4||Math.abs(e.y-t.y)>2||(s=(e.x-t.x)/(n||1)||1,c=(e.z-t.z)/(n||1),l=re.sprint)}let _=Math.hypot(s,c)>.1,v=_&&n.stuck>.25&&n.stuck<.6&&this.rng()<.12;ce(r,e,+s,+c,l,v,t),s6(this.vehicles,e),e.y<-20&&(e.y=r.heightAt(e.x,e.z)),this.fallCheck(e);let y=Math.hypot(e.x-h,e.z-g)/t;_&&y<l*.3?(n.stuck+=t,n.stuck>.5&&(n.heading===0||n.stuck>1.5&&i-n.jamAt>1&&!n.path.length)&&(n.tries=i-n.jamAt<14&&!n.path.length?Math.min(n.tries+1,6):0,n.side=n.tries?-n.side:this.rng()<.5?-1:1,n.jamAt=i,n.heading=n.side*(n.path.length?.9+this.rng()*1.2:Math.min(3,1.25+n.tries*.34+this.rng()*.4)),n.hold=n.path.length?0:i+.7+n.tries*1.2),n.stuck>4.5&&(n.path=[],n.goal=null,n.lootGoal=0,n.stuck=0,n.heading=0,n.bound=null,n.wander=i+3)):(n.stuck=Math.max(0,n.stuck-t*.8),n.stuck<.05&&i>n.hold&&(n.heading=0))}dig(e,t,n,r,i){if(this.horde)return null;let a=this.t,o=this.world,s={x:t.lx,y:t.ly,z:t.lz},c=e=>{t.cover=null,t.cs=0,t.coverAt=a+e};if(t.cover){if(n<6.5&&r)c(2);else if(a>t.coverOk){t.coverOk=a+.6;let e=ax(o,t.cover.x,t.cover.y,t.cover.z,s);e?t.cover=e:c(0)}}if(!t.cover&&a>t.coverAt&&n>8){t.coverAt=a+1.1+this.rng()*1.3;let r=[s];for(let n of this.players)r.length<3&&n.ai!==t&&n.team!==e.team&&n.idx!==t.target&&n.mode===Q.ground&&!n.knock&&a-n.lastLoud<4&&Math.hypot(n.x-e.x,n.z-e.z)<90&&r.push({x:n.x,y:n.y,z:n.z});let i=e.hp<45||t.press>.7,c=this.storm;t.cover=ox(o,e,r,I(n*.36,4.5,this.field?11:19)*(i?1.25:1),i?-5:t.nerve*9-1.5,this.rng,(e,t)=>(c&&!this.field?c.dry(e,t)<15:!1)||this.field&&(Math.abs(e-ii.x)>ii.hw-.6||Math.abs(t-ii.z)>ii.hd-.6)),t.cover&&(t.cs=1,t.cu=a+4,t.cyc=0,t.coverOk=a+.6)}let l=t.cover;if(!l)return null;let u=i.mag<U[i.id].mag*.45&&(e.inv[U[i.id].ammo]??0)>0,d=this.field?.55:1,f=e=>{t.cs=2,t.cu=a+(e+t.press*1.7)*d};if(t.cs===1){if(Math.hypot(l.x-e.x,l.z-e.z)<.45)f(e.hp<60||u?.9:.2+this.rng()*.6);else if(a>t.cu)return c(1.5),null}else if(t.cs===2){if(!e.reloadAt&&!e.useAt&&(u?this.reload(e):(e.hp<72||e.bleed)&&this.botHeal(e)),a>t.cu&&!e.reloadAt&&!e.useAt){if(t.cyc++,this.field&&t.cyc>1+t.nerve*2&&e.hp>40)return t.seenAt=Math.min(t.seenAt,a-2.7),t.target=-1,t.post=null,t.path=[],t.coverAt=a+3+this.rng()*2,t.cover=null,t.cs=0,null;let r=this.players.some(n=>n!==e&&n.team===e.team&&n.ai&&n.ai.target===t.target&&n.ai.cs>1);if(n<110&&t.cyc>(r&&t.nerve>.35?2:4)&&a-t.seenAt>(r?1.5:3)&&t.nerve>.25&&e.hp>55&&t.press<.5){let r=this.rng()<.5?-1:1,i=Math.atan2(e.x-t.lx,e.z-t.lz)+r*(.9+this.rng()*.6),o=I(n*.75,9,45);return t.round={...this.dry(t.lx+Math.sin(i)*o,t.lz+Math.cos(i)*o),until:a+14},t.seenAt=Math.min(t.seenAt,a-2.7),c(1),null}t.cs=3,t.cu=a+1.2+this.rng()*1.5+t.nerve*.7,t.burst=0,t.sawAt=Math.max(t.sawAt,a+.2+(1-t.skill)*.3)}}else i.mag===0||a-e.hurtAt<.12||t.press>.72+t.nerve*.25?f(.7+this.rng()*.8+ +(e.hp<50)):a>t.cu&&f(.5+this.rng()*(1.5-t.nerve*.7));return l}avoid(e,t,n){let r=this.world,i=e.y+.75,a=Math.min(n,3.4),o=n=>{let o=r.raycast(e.x,i,e.z,-Math.sin(t+n),0,-Math.cos(t+n),a,void 0,!0),s=e.x-Math.sin(t+n)*a,c=e.z-Math.cos(t+n)*a;return(o?o.t:a)*(r.heightAt(s,c)<-.7?.3:1)},s=o(0);if(s>a*.96)return t;let c=s+.3,l=0;for(let t of[.45,-.45,.95,-.95,1.5,-1.5]){let n=o(t)-Math.abs(t)*.35+(Math.sign(t)===(e.idx%2?1:-1)?.08:0);n>c&&(c=n,l=t)}return t+l}botHeal(e){if(!e.useAt){if(e.hp>=50&&(e.bleed||e.legAt>this.t+6)&&e.inv.gauze)return this.use(e,`gauze`);e.hp<50&&e.inv.firstaid?this.use(e,`firstaid`):e.hp<78&&e.inv.gauze?this.use(e,`gauze`):e.hp<88&&e.boost<5&&e.inv.skewer?this.use(e,`skewer`):e.hp<92&&e.boost<5&&e.inv.coconut?this.use(e,`coconut`):e.inv.tape&&e.vest&&e.vestDur<mi[e.vest]-90&&this.use(e,`tape`)}}refuge(e,t,n){let r=this.storm,i={x:e,z:t},a=1e9;for(let o of n?[2]:[2,2,1,1]){let n=this.dry(...e7(r.haven(e,t,o,this.rng))),s=Math.hypot(n.x-e,n.z-t),c=s/400+(o===1?.6:0);for(let i=40;i<s;i+=40)r.dry(e+(n.x-e)*i/s,t+(n.z-t)*i/s)<i/5&&(c+=1);c<a&&(a=c,i=n)}return i}leaving(e,t){if(t.exit&&t.path.length)return;t.exit&&(t.outAt=this.t+9),t.exit=!1;let n=t.goal;if(!n||this.t<t.outAt||!this.world.raycast(e.x,e.y+1.7,e.z,0,1,0,9,void 0,!0))return;let r=this.out.inside(e.x,e.y,e.z);if(!r||Math.abs(n.x-r.x)<r.hw+1&&Math.abs(n.z-r.z)<r.hd+1)return;let i=this.out.path(r,e.x,e.y,e.z,n);i?.length&&(t.path=i,t.exit=!0)}botThink(e,t){let n=this.world,r=this.t;if(t.blind>r){t.target=-1;return}let i=this.zone,a=this.storm,o=a&&!this.field?a.dry(e.x,e.z):1e6,s=i.phase>=e8.length;if(o<120&&!s&&r>t.needAt){t.needAt=r+4+this.rng()*2;let n=this.refuge(e.x,e.z,s);t.need=Math.hypot(n.x-e.x,n.z-e.z)/5.6+7}t.flee=o<(s?9:I(t.need,22,80));let c=t=>t?t.mag>0||(e.inv[U[t.id].ammo]||0)>0?U[t.id].tier*10+(U[t.id].slot===2?-15:5):0:-1,l=3,u=0;for(let t=0;t<3;t++){let n=c(e.guns[t]);n>u&&(u=n,l=t)}l!==e.cur&&!e.reloadAt&&(e.cur=l);let d=e.cur<3,f=e.y+V[e.stance],p=0,m=-1,h=this.field?1:I((r-this.startAt-75)/240,0,1),g=y(38,130+t.skill*170,h)*this.sight,_=.72*(.3+.7*Math.min(1,this.botDuel()/.17));for(let i of this.players){if(i.idx===e.idx||i.team===e.team||i.mode!==Q.ground||!i.bot&&e.lastHitBy!==i.idx&&this.unarmedArrival(i))continue;let a=i.x-e.x,o=i.z-e.z,s=Math.hypot(a,o),c=i.veil+(t.target===i.idx&&r-t.seenAt<4?(1-i.veil)*.35:0);if(s>Math.max(7,g*c*(i.bot?_:1))&&r-i.lastShot>.8)continue;let l=Math.abs(P(Math.atan2(-a,-o),e.yaw)),u=r-i.lastLoud<1.5||r-i.lastShot<1.5&&s<45||s<14&&Math.hypot(i.vx,i.vz)>3.6;if(l>1.05&&!u&&!(t.target===i.idx&&r-t.seenAt<3)&&s>4||t.target!==i.idx&&!u&&s>9&&this.rng()>(.3+t.skill*.6)*(1.3-1.15*Math.min(1,s/Math.max(20,g*c)))+Math.max(0,.5-s/60)+Math.min(.2,Math.hypot(i.vx,i.vz)*.03))continue;let d=i.y+A[i.stance]*.8;if(!n.clear(e.x,f,e.z,i.x,d,i.z)||this.smokeBlocks(e.x,f,e.z,i.x,d,i.z))continue;let h=1/(s+12)*(i.knock?.12:1)*(t.target===i.idx?1.6:1)*(e.lastHitBy===i.idx?1.5:1);h>p&&(p=h,m=i.idx)}if(m>=0){let n=this.players[m];if(t.target!==m||r-t.seenAt>2){let i=Math.hypot(n.x-e.x,n.z-e.z);t.sawAt=r+.28+(1-t.skill)*.75+i/500+(n.bot?0:g5[this.opt.level].react),t.burst=0,t.lockAt=t.sawAt}t.target=m,t.seenAt=r,t.lx=n.x,t.ly=n.y,t.lz=n.z;let i=(1-t.skill)*.012+.0025;if(t.errX=(this.rng()-.5)*2*i,t.errY=(this.rng()-.5)*1.4*i,d&&(e.inv.frag||e.inv.fire)&&this.rng()<.02+t.skill*.03){let t=Math.hypot(n.x-e.x,n.z-e.z);t>12&&t<34&&this.botNade(e,n.x,n.y,n.z,t)}!d&&Math.hypot(n.x-e.x,n.z-e.z)<60&&(t.target=-1)}else if(t.target>=0&&r-t.seenAt>2.6){let n=this.players[t.target];if(t.round&&(r>t.round.until||Math.hypot(t.round.x-e.x,t.round.z-e.z)<3||t.flee)&&(t.round=null),t.cover&&t.cs>1&&n.mode===Q.ground&&r-t.seenAt<8)return;if(d&&!t.flee&&n.mode!==Q.dead&&(r-t.seenAt<9||t.round)&&e.hp>40){let e=t.round??{x:t.lx,z:t.lz};(!t.goal||Math.hypot(t.goal.x-e.x,t.goal.z-e.z)>6)&&(t.path=[],t.goal={x:e.x,z:e.z})}else t.target=-1}if(t.target<0)for(let n of this.noise){if(n.p===e.idx)continue;let i=Math.hypot(n.x-e.x,n.z-e.z);i<n.r*(.3+.7*h)&&r-n.t<.6&&(t.alert=r,d&&!t.flee&&!t.hush&&!t.path.length&&i<95&&r>t.hushAt&&o>60&&e.veh<0&&this.rng()<.3&&(t.hushAt=r+20+this.rng()*25,t.hush={x:n.x,z:n.z,until:r+1.6+this.rng()*3}),d&&!t.flee&&i<150&&h>.6&&this.rng()<.05+t.skill*.1&&!t.path.length&&(t.goal={x:n.x+(this.rng()-.5)*24,z:n.z+(this.rng()-.5)*24}))}if(this.field){(t.target<0||r-t.seenAt>2.6)&&this.fieldThink(e,t);return}let v=!1;if(this.lootNear(e.x,e.z,2.6,n=>{!v&&Math.abs(n.y-e.y)<1.6&&this.wants(e,n.item)&&(v=this.pick(e,n.id),t.looted++)}),v&&!t.flee||!t.flee&&t.target>=0&&r-t.seenAt<2.6)return;let b=t.flee&&o>0&&this.players.some(t=>t!==e&&t.team===e.team&&t.knock&&t.mode===Q.ground&&Math.hypot(t.x-e.x,t.z-e.z)<9);if((!t.flee||b)&&this.squadThink(e,t))return;let x=this.leader(e),S=!!x&&x.mode===Q.ground&&Math.hypot(x.x-e.x,x.z-e.z)<60;if(o<(s?34:84+e.idx%5*9)&&!(S&&x&&!x.bot)){if(t.goal&&a.dry(t.goal.x,t.goal.z)>(s?o+8:100)){this.leaving(e,t);return}let n=this.refuge(e.x,e.z,s);if(!s&&t.car<0&&!x&&r>t.noCar&&Math.hypot(n.x-e.x,n.z-e.z)>220&&this.findCar(e,t,90))return;if(t.car<0){t.exit||(t.path=t.path.length>2?[]:t.path),t.goal=n,t.lootGoal=0,this.leaving(e,t);return}}if(t.car>=0){let o=this.vehicles[t.car];if(o.dead||o.seats[0]>=0||r>t.noCar)this.leaveCar(t);else if(i6(o,e.x,e.z)<2.4){if(this.enter(e,o.id),e.veh>=0){let r=a?a.haven(o.x,o.z,2,this.rng):{x:e.x,z:e.z};if(i.phase===0&&!i.soon&&i.t>40){let e=n.pois.filter(e=>!e.isle&&e.id!==`mangrove`&&Math.hypot(e.x-o.x,e.z-o.z)>260&&(!a||a.dry(e.x,e.z)>200)),t=e[Math.floor(this.rng()*e.length)];t&&(r={x:t.x,z:t.z})}t.route=hb(n,o.x,o.z,r.x,r.z),t.path=[],t.goal=null,t.jams=0,t.jam=0,t.rev=0,t.drive={gas:0,steer:0,brake:!1}}else this.leaveCar(t);return}else t.goal||={x:o.x+Math.cos(o.yaw)*1.4,z:o.z-Math.sin(o.yaw)*1.4}}if(t.goal&&!t.path.length&&this.leaving(e,t),t.goal||t.path.length||t.noCar===0&&!x&&this.findCar(e,t,190))return;let C=!e.guns[0]||!e.guns[1]||e.vest<2||(e.inv[U[(e.guns[0]??{id:`ac5`}).id].ammo]||0)<60;if(e.idx%4==0&&!x&&d&&i.phase<3&&o<240&&r>t.noCar&&this.rng()<.25&&this.findCar(e,t,170))return;if(C&&r>t.wander){let i=1e9,o=null;if(this.lootNear(e.x,e.z,16,r=>{if(Math.abs(r.y-e.y)>1.2||!this.wants(e,r.item))return;let a=Math.hypot(r.x-e.x,r.z-e.z)*(ta(r.item)&&!d?.3:1);a<i&&r.id!==t.lootGoal&&n.clear(e.x,e.y+.7,e.z,r.x,r.y+.7,r.z)&&(i=a,o=r)}),o){let e=o;t.path=[{x:e.x,z:e.z}],t.lootGoal=e.id;return}let s=null;for(let t=0;t<n.doors.length;t++){let r=n.doors[t],i=Math.hypot(r.ox-e.x,r.oz-e.z);if(i>170||x&&Math.hypot(r.ox-x.x,r.oz-x.z)>48||a&&a.dry(r.ox,r.oz)<40||!r.spots.some(e=>{let t=n.lootSpots[e],r=!1;return this.lootNear(t.x,t.z,1.2,()=>r=!0),r}))continue;let o=i*(.7+this.rng()*.8);(!s||o<s.d)&&(s={d:o,i:t})}if(s){let i=n.doors[s.i],a=i.spots.map(e=>n.lootSpots[e]).sort((e,t)=>Math.hypot(e.x-i.ix,e.z-i.iz)-Math.hypot(t.x-i.ix,t.z-i.iz)).slice(0,3);this.scavenge(e),t.path=[{x:i.ox,z:i.oz},{x:i.ix,z:i.iz},...a.map(e=>({x:e.x,z:e.z})),{x:i.ix,z:i.iz},{x:i.ox,z:i.oz}],!d&&++t.wander&&r-this.startAt>75&&(e.guns[0]={id:this.rng()<.5?`ac7`:this.rng()<.5?`sm9`:`ac5`,mag:30,scope:0},e.inv[U[e.guns[0].id].ammo]=60,e.cur=0);return}}if(S&&x){this.rng()<.2&&(t.goal=this.dry(x.x+(this.rng()-.5)*16,x.z+(this.rng()-.5)*16));return}if(o<300&&!s&&r>t.noCar&&d&&this.findCar(e,t,e.idx%4==0?190:100))return;if(s){let n=a.haven(e.x,e.z,1,this.rng);t.goal=this.dry(n.x,n.z);return}if(i.phase>0&&o<170&&this.rng()<.5){t.goal=this.dry(...e7(a.haven(e.x,e.z,3,this.rng)));return}let w=this.rng()*6.28,T=this.dry(e.x+Math.cos(w)*(40+this.rng()*60),e.z+Math.sin(w)*(40+this.rng()*60));t.goal=a&&a.dry(T.x,T.z)<40?this.dry(...e7(a.haven(e.x,e.z,2,this.rng))):T}scavenge(e){let t=(this.t-this.startAt)/60;if(t<.7)return;let n=e=>Math.min(e,1+ +(this.rng()<t*.13)+ +(t>5&&this.rng()<.12)),r=t=>{let r=n(3);this.rng()>.42||e[t]>=r||(e[t]=r,t===`vest`&&(e.vestDur=mi[r]),t===`helmet`&&(e.helmetDur=io[r]))};r(`vest`),r(`helmet`),r(`bag`),this.rng()<.5&&(e.inv.gauze=Math.min(8,(e.inv.gauze||0)+2)),this.rng()<.16&&(e.inv.frag=Math.min(2,(e.inv.frag||0)+1)),this.rng()<.2&&(e.inv.skewer=Math.min(3,(e.inv.skewer||0)+1));for(let t of e.guns)if(t){e.inv[U[t.id].ammo]=Math.min(150,(e.inv[U[t.id].ammo]||0)+30),!t.scope&&U[t.id].scopeMax>=2&&this.rng()<.18&&(t.scope=U[t.id].scopeMax>=4&&this.rng()<.4?4:2);for(let e of ga)di(t.id,e)&&!fi(e,t.att??0)&&this.rng()<(e===`supp`?.03:.08)&&(t.att=(t.att??0)|la[e])}}squadThink(e,t){let n=this.leader(e);if((this.opt.squad??1)<2)return!1;let r=null,i=70;for(let t of this.players)if(t!==e&&t.team===e.team&&t.knock&&t.mode===Q.ground&&!this.players.some(n=>n!==e&&n.reviving===t.idx)){let n=Math.hypot(t.x-e.x,t.z-e.z);n<i&&(i=n,r=t)}if(r&&this.t-t.seenAt>1.6)return i<1.9?(this.revive(e,r.idx),t.path=[],t.goal=null):(t.path=[],t.goal={x:r.x,z:r.z},i<3&&(t.path=[{x:r.x,z:r.z}])),!0;if(t.order){if(this.t>t.order.until)t.order=null;else if(this.t-t.seenAt>2)return Math.hypot(t.order.x-e.x,t.order.z-e.z)>2.2?(t.path=[],t.goal={x:t.order.x,z:t.order.z},t.lootGoal=0,!0):(t.order.until=Math.min(t.order.until,this.t+14),!1)}if(!n||n.mode!==Q.ground)return!1;let a=Math.hypot(n.x-e.x,n.z-e.z);if(n.veh>=0){let r=this.vehicles[n.veh];if(i6(r,e.x,e.z)<2.4&&Math.abs(r.v)<3?this.enter(e,r.id):a<90&&(t.path=[],t.goal={x:r.x+Math.cos(r.yaw)*1.5,z:r.z-Math.sin(r.yaw)*1.5}),a<90||e.veh>=0)return!0}if(a>(this.t<t.close?7:t.path.length?46:20)){let r=e.idx*2.4+Math.floor(this.t/9),i=3.5+e.idx%3*2;return t.path=[],t.goal=this.dry(n.x+Math.cos(r)*i,n.z+Math.sin(r)*i),t.lootGoal=0,!0}return!1}botRide(e,t,n,r){let i=this.vehicles[e.veh];if(!n||n.veh!==e.veh||i.hp<i3[i.type].hp*.18){Math.abs(i.v)<7&&this.exit(e);return}t.think-=r,t.think<=0&&(t.think=.25+this.rng()*.15,this.botThink(e,t));let a=e.cur<3?e.guns[e.cur]:null;a&&a.mag===0&&!e.reloadAt&&this.reload(e);let o=t.target>=0?this.players[t.target]:null;this.busySeat(e)||!a||!o||this.t-t.seenAt>1.2?(e.yaw+=I(P(i.yaw+(e.seat%2?.7:-.7),e.yaw),-3*r,3*r),e.pitch*=.9):this.aimAndFire(e,t,o,a,r)}aimAndFire(e,t,n,r,i){let a=U[r.id],o=e.y+V[e.stance],s=Math.hypot(t.lx-e.x,t.lz-e.z),c=Math.atan2(-(t.lx-e.x),-(t.lz-e.z)),l=Math.atan2(t.ly+A[n.stance]*.62-o,s),u=(5+t.skill*7)*i;if(e.yaw+=I(P(c,e.yaw),-u,u),e.pitch+=I(l-e.pitch,-u,u),Math.abs(P(c,e.yaw))>.12||this.t<t.sawAt||e.reloadAt||e.useAt||this.t<t.burstAt||this.t-e.lastShot<a.delay/1e3+(a.auto?0:.2))return;let d=(.012+(1-t.skill)*.025)*this.wild(e,t,n)+a.ads,f=[];for(let t=0;t<a.pellets;t++){let t=e.yaw+(this.rng()+this.rng()-1)*d,n=e.pitch+(this.rng()+this.rng()-1)*d*.8;f.push(-Math.sin(t)*Math.cos(n),Math.sin(n),-Math.cos(t)*Math.cos(n))}this.fire(e,[e.x,o,e.z],f),++t.burst>5&&(t.burst=0,t.burstAt=this.t+.5+this.rng()*.7)}leaveCar(e){e.car=-1,e.goal=null,e.path=[],e.route=[],e.drive=null,e.noCar=this.t+50}findCar(e,t,n){let r=null,i=n;for(let t of this.vehicles){if(t.dead||i3[t.type].boat||t.seats[0]>=0||Math.abs(t.v)>1||t.hp<300||t.flat)continue;let n=Math.hypot(t.x-e.x,t.z-e.z);n<i&&(i=n,r=t)}return r?(t.car=r.id,t.noCar=this.t+45,t.path=[],t.goal={x:r.x+Math.cos(r.yaw)*1.4,z:r.z-Math.sin(r.yaw)*1.4},!0):(t.noCar=this.t+15,!1)}botDrive(e,t,n){let r=this.vehicles[e.veh],i=t.drive??={gas:0,steer:0,brake:!1},a=Math.abs(r.v);for(;t.route.length&&Math.hypot(t.route[0].x-r.x,t.route[0].z-r.z)<6+a*.38;)t.route.shift();let o=t.route[0],s=!o||r.hp<i3[r.type].hp*.24||!!(r.flat&r.flat-1)||t.jams>3||e.seat!==0;if(e.yaw=r.yaw,e.pitch=0,s){i.gas=0,i.steer=0,i.brake=!0,a<2.5&&(this.exit(e),this.leaveCar(t));return}i.brake=!1;let c=Math.atan2(-(o.x-r.x),-(o.z-r.z)),l=P(c,r.yaw),u=t.route[2]??o,d=Math.abs(P(Math.atan2(-(u.x-r.x),-(u.z-r.z)),r.yaw));if(this.t<t.rev){i.gas=-.8,i.steer=I(l*2,-1,1);return}let f=6+a*.75,p=e=>{let t=r.yaw+e,n=this.world.raycast(r.x-Math.sin(r.yaw)*1.6,r.y+.75,r.z-Math.cos(r.yaw)*1.6,-Math.sin(t),Math.sin(r.pitch),-Math.cos(t),f,void 0,!0);return n?n.t:f},m=Math.min(p(l*.5),p(.09),p(-.09));if(m<f*.95){let e=Math.min(p(.3),p(.42)),t=Math.min(p(-.3),p(-.42));l+=(e>t?.55:-.55)*I(1.3-m/f,.3,1)}let h=Math.min(19+t.skill*5,6+15*Math.max(0,1-Math.max(Math.abs(l),d)/.9)+m/f*4);i.steer=I(-l*2.3,-1,1),i.gas=I((h-r.v)/3,-.9,1),a<.8?t.jam+=n:t.jam=Math.max(0,t.jam-n),t.jam>1.4&&(t.jam=0,t.jams++,t.rev=this.t+1.5)}dry(e,t){let n=this.world;for(let r=0;r<60;r++){let i=r*2.4,a=Math.sqrt(r)*9,o=I(e+Math.cos(i)*a,-1e3,1e3),s=I(t+Math.sin(i)*a,-1e3,1e3);if(n.heightAt(o,s)>1.1)return{x:o,z:s}}let r=mt[oi(e,t)];return{x:r.x,z:r.z}}botNade(e,t,n,r,i){let a=I(i/14,.8,1.9),o=(n-e.y-1.2+4.9*a*a)/a,s=e.inv.fire&&(!e.inv.frag||this.rng()<.5)?2:0;this.take(e,ro[s],1),this.throwNade(e,s,[(t-e.x)/a,I(o,2,13),(r-e.z)/a])}wants(e,t){if(ta(t))return U[t].slot===2?!e.guns[2]&&!e.guns[0]:!e.guns[0]||!e.guns[1]?e.guns[0]?.id!==t:U[t].tier>U[e.guns[+(e.cur===1)].id].tier;if(hi(t))return!e.mel;let n=/^(vest|helmet|bag)(\d)$/.exec(t);return n?e[n[1]]<Number(n[2]):ma[e.bag]-this.load(e)<oa[t].w?!1:/^a(\d|sn)/.test(t)?e.guns.some(e=>e&&U[e.id].ammo===t)&&(e.inv[t]||0)<150:t.startsWith(`scope`)?e.guns.some(e=>e&&e.scope<Number(t.slice(5))&&U[e.id].scopeMax>=Number(t.slice(5))):_i(t)?e.guns.some(e=>e&&di(e.id,t)&&!((e.att??0)&la[t])&&!fi(t,e.att??0)):(e.inv[t]||0)<(t===`gauze`?9:3)}me(e){return{hp:Math.round(e.hp*10)/10,boost:Math.round(e.boost),ml:e.mel?gi(e.mel):-1,cm:Math.max(0,Math.round((e.calm-this.t)*10)/10),vest:e.vest,vd:Math.round(e.vestDur),helmet:e.helmet,hd:Math.round(e.helmetDur),bag:e.bag,cur:e.cur,guns:e.guns.map(e=>e?[gi(e.id),e.mag,e.scope,e.att??0]:null),inv:Object.keys(e.inv).map(t=>[gi(t),e.inv[t]]),rl:e.reloadAt?Math.max(0,e.reloadAt-this.t):0,use:e.reviving>=0?Math.max(.01,e.reviveAt-this.t):e.useAt?Math.max(0,e.useAt-this.t):0,useItem:e.reviving>=0?-2:e.useItem?gi(e.useItem):-1,kills:e.kills,mode:e.mode,load:Math.round(this.load(e)),dmg:Math.round(e.dmgDone),veh:e.veh,seat:e.seat,bl:e.knock?0:e.bleed,lg:Math.max(0,Math.round((e.legAt-this.t)*10)/10),ar:Math.max(0,Math.round((e.armAt-this.t)*10)/10),kn:+!!e.knock,rv:this.revivedIn(e)}}revivedIn(e){if(!e.knock)return 0;for(let t of this.players)if(t.reviving===e.idx)return Math.max(.01,t.reviveAt-this.t);return 0}snapshot(e,t,n=650){let r=[];for(let i of this.players){if(e&&i.idx===e.idx||i.mode===Q.dead&&this.t-i.diedAt>1.5||t&&!(e&&i.team===e.team)&&Math.hypot(i.x-t.x,i.z-t.z)>n||t&&e&&i.team!==e.team&&e.snaps+i.idx&1&&Math.hypot(i.x-t.x,i.z-t.z)>260)continue;let a=u5(i,this.t);for(let e=0;e<12;e++)r.push(a[e])}let i=[],a=e?e.snaps++:0;for(let e of this.vehicles)e.y<-50||t&&Math.hypot(e.x-t.x,e.z-t.z)>n+60||e.still>1.2&&a>2&&(a+e.id)%16||i.push(...a6(e,e.seats[0]>=0?this.players[e.seats[0]].at:0,this.t));let o=this.zone;return{t:Math.round(this.t*1e3)/1e3,ph:this.phase,al:this.alive(),tm:this.teams(),z:{...o,t:Math.round(o.t*10)/10,k:Math.round(o.k*1e3)/1e3},...e&&this.phase===`lobby`?{ln:this.wish.get(e.team)??-1}:{},p:r,v:i,me:e?this.me(e):null,...this.horde?{zm:this.horde.state(e)}:this.field?{td:[this.score[0],this.score[1],Math.ceil(this.timeLeft()),e?.backAt?Math.max(0,Math.round((e.backAt-this.t)*10)/10):0,e?.kit??0,e?.deaths??0]}:{},cd:this.phase===`sail`?this.landIn(e):Math.max(0,Math.ceil(this.countdown))}}},e7=e=>[e.x,e.z],$=e=>Math.round(e*100)/100;function t7(e,t,n){let r=Math.hypot(t.vx,t.vy,t.vz);if(r<.05)return!0;let i=e.raycast(t.x,t.y,t.z,t.vx/r,t.vy/r,t.vz/r,r*n+.06),a=!!i&&i.t<=r*n+.06;if(i&&a){let e=t.vx*i.nx+t.vy*i.ny+t.vz*i.nz;t.x=i.x+i.nx*.07,t.y=i.y+i.ny*.07,t.z=i.z+i.nz*.07,t.vx=(t.vx-1.45*e*i.nx)*.62,t.vy=(t.vy-1.45*e*i.ny)*.62,t.vz=(t.vz-1.45*e*i.nz)*.62,i.ny>.6&&Math.abs(t.vy)<1&&(t.vy=0)}else t.x+=t.vx*n,t.y+=t.vy*n,t.z+=t.vz*n;return t.vy-=13*n,a}export{hg as $,oy as A,t0 as B,e6 as C,t3 as D,a3 as E,i0 as F,gh as G,mg as H,u0 as I,gg as J,ig as K,d0 as L,ey as M,f0 as N,r3 as O,a0 as P,dg as Q,o0 as R,s3 as S,m3 as T,pg as U,d_ as V,eg as W,rg as X,sg as Y,og as Z,l3 as _,d5 as a,o6 as b,g8 as c,gb as d,hh as et,fb as f,c3 as g,o3 as h,c5 as i,iy as j,a4 as k,h8 as l,i3 as m,h5 as n,W as nt,t7 as o,eb as p,fg as q,Q as r,lh as rt,ex as s,_5 as t,ls as tt,o8 as u,s6 as v,i6 as w,u3 as x,r6 as y,p0 as z};