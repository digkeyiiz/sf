const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/stage-D1c9OYW5.js","assets/materials-CP57_1Gp.js","assets/loader-Bpfpg4ky.js","assets/index-BGAwtEyR.js","assets/index-D6pe2V7B.css","assets/vehicles-CLQZXLOn.js"])))=>i.map(i=>d[i]);
import{A as e,C as t,G as n,H as r,M as i,S as a,St as o,T as s,V as c,_ as l,b as u,d,f,g as p,i as m,j as h,m as g,n as _,nt as v,p as y,pt as b,r as x,s as S,t as C,tt as w,v as T,w as E,wt as D}from"./index-BGAwtEyR.js";import{$ as O,$r as k,$t as A,Ar as j,B as M,Br as N,C as ee,Cn as te,Cr as P,Ct as ne,D as re,Dr as ie,E as ae,Er as oe,Et as se,Fr as ce,Gr as le,Gt as ue,H as de,Hr as fe,Ht as pe,I as me,Ir as he,It as ge,J as _e,Jr as ve,K as ye,Kr as be,Kt as xe,Lr as Se,M as Ce,Mr as we,Mt as Te,N as Ee,Ot as et,Pr as tt,Q as nt,Qr as rt,Qt as F,R as it,Rr as I,Rt as at,Sr as ot,St as L,T as st,Tr as ct,Tt as lt,Ur as R,Ut as ut,V as dt,Vr as ft,W as z,Wr as pt,Wt as mt,X as ht,Xr as gt,Xt as B,Yr as _t,Yt as vt,Z as yt,Zr as bt,Zt as xt,_t as St,an as Ct,ar as wt,at as Tt,b as Et,br as en,cn as tn,ct as nn,dn as rn,dt as an,ei as on,en as sn,er as cn,f as ln,fn as un,fr as dn,ft as fn,g as pn,gn as mn,gr as hn,gt as gn,h as _n,hn as vn,hr as yn,ht as bn,i as xn,in as Sn,ir as Cn,it as wn,jt as Tn,k as En,kr as er,kt as tr,ln as nr,lt as rr,mn as ir,mr as ar,mt as or,n as sr,nn as cr,nr as lr,on as ur,or as dr,ot as fr,p as pr,pn as mr,pr as hr,pt as gr,q as _r,qr as vr,rn as yr,s as br,sn as xr,t as Sr,ti as Cr,tn as wr,tr as Tr,un as Er,ut as ei,v as ti,vn as ni,vr as ri,vt as ii,w as ai,wn as oi,wt as si,xt as ci,y as li,yr as ui,yt as di,z as V,zr as H,zt as fi}from"./loader-Bpfpg4ky.js";import{l as pi}from"./parts-BSUqbmcS.js";import{t as mi}from"./cover-COO0ZlCX.js";function hi(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function gi(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var U={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},W={common:{diffuse:{value:new Tt(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new B}},envmap:{envMap:{value:null},envMapRotation:{value:new B},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new B}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new B}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new B},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new B},normalScale:{value:new I(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new B},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new B}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new B}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new B}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Tt(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Tt(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0},uvTransform:{value:new B}},sprite:{diffuse:{value:new Tt(0xffffff)},opacity:{value:1},center:{value:new I(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}}},_i={basic:{uniforms:rt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:U.meshbasic_vert,fragmentShader:U.meshbasic_frag},lambert:{uniforms:rt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new Tt(0)},envMapIntensity:{value:1}}]),vertexShader:U.meshlambert_vert,fragmentShader:U.meshlambert_frag},phong:{uniforms:rt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new Tt(0)},specular:{value:new Tt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:U.meshphong_vert,fragmentShader:U.meshphong_frag},standard:{uniforms:rt([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new Tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:U.meshphysical_vert,fragmentShader:U.meshphysical_frag},toon:{uniforms:rt([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new Tt(0)}}]),vertexShader:U.meshtoon_vert,fragmentShader:U.meshtoon_frag},matcap:{uniforms:rt([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:U.meshmatcap_vert,fragmentShader:U.meshmatcap_frag},points:{uniforms:rt([W.points,W.fog]),vertexShader:U.points_vert,fragmentShader:U.points_frag},dashed:{uniforms:rt([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:U.linedashed_vert,fragmentShader:U.linedashed_frag},depth:{uniforms:rt([W.common,W.displacementmap]),vertexShader:U.depth_vert,fragmentShader:U.depth_frag},normal:{uniforms:rt([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:U.meshnormal_vert,fragmentShader:U.meshnormal_frag},sprite:{uniforms:rt([W.sprite,W.fog]),vertexShader:U.sprite_vert,fragmentShader:U.sprite_frag},background:{uniforms:{uvTransform:{value:new B},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:U.background_vert,fragmentShader:U.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new B}},vertexShader:U.backgroundCube_vert,fragmentShader:U.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:U.cube_vert,fragmentShader:U.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:U.equirect_vert,fragmentShader:U.equirect_frag},distance:{uniforms:rt([W.common,W.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:U.distance_vert,fragmentShader:U.distance_frag},shadow:{uniforms:rt([W.lights,W.fog,{color:{value:new Tt(0)},opacity:{value:1}}]),vertexShader:U.shadow_vert,fragmentShader:U.shadow_frag}};_i.physical={uniforms:rt([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new B},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new B},clearcoatNormalScale:{value:new I(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new B},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new B},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new B},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new B},sheen:{value:0},sheenColor:{value:new Tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new B},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new B},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new B},transmissionSamplerSize:{value:new I},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new B},attenuationDistance:{value:0},attenuationColor:{value:new Tt(0)},specularColor:{value:new Tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new B},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new B},anisotropyVector:{value:new I},anisotropyMap:{value:null},anisotropyMapTransform:{value:new B}}]),vertexShader:U.meshphysical_vert,fragmentShader:U.meshphysical_frag};var vi={r:0,b:0,g:0},yi=new xt,bi=new B;bi.set(-1,0,0,0,1,0,0,0,1);function xi(e,t,n,r,i,a){let o=new Tt(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(vi,gt(e)),n.buffers.color.setClear(vi.r,vi.g,vi.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new F(new yt(1,1,1),new yn({name:`BackgroundCubeMaterial`,uniforms:pt(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(yi.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(bi),l.material.toneMapped=fr.getTransfer(i.colorSpace)!==hr,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new F(new mr(2,2),new yn({name:`BackgroundMaterial`,uniforms:pt(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=fr.getTransfer(i.colorSpace)!==hr,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function Si(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function Ci(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function wi(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(on(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&on(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&on(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Ti(e){let t=this,n=null,r=0,i=!1,a=!1,o=new un,s=new B,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ei=class extends fe{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ei(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new yt(5,5,5),i=new yn({name:`CubemapFromEquirect`,uniforms:pt(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new F(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=pe),new nn(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ea=256,ta=3,na=20,ra=256,ia=16,aa=3,oa=new H,sa=new Tt,ca=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new nn(1,10,null),this._boxMesh=new F(new yt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=oa}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(sa));let h=new nn(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ha(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ma(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ea,ve(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?ea:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=la(e,!1,!1),n=Math.log2(e)-ta;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=la(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ha()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ma()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=da(),this._integrationMaterial=fa());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/ia);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-aa)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(ra*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=pa());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function la(e,t,n){return new Ei(e,{minFilter:ut,generateMipmaps:t,type:Te,colorSpace:ue,depthBuffer:n})}function ua(e,t,n){return new yn({name:e,uniforms:t,vertexShader:U.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function da(){return ua(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ra}u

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
	`)}function fa(){return ua(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ia}},`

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
	`)}function pa(){return ua(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${na}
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
	`)}function ma(){return ua(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function ha(){return ua(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ga(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Ei(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new ca(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new ca(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function _a(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Cr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function va(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?oe:ct)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function ya(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function ba(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:vr(`WebGLInfo: Unknown draw mode:`,r)}}}}function xa(e,t,n){let r=new WeakMap,i=new N;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new gr(h,p,m,u);g.type=se,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new I(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function Sa(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var Ca={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function wa(e,t,n,r,i,a){let o=new fe(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new O;u.setAttribute(`position`,new lt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new lt([0,2,0,0,2,0],2));let d=new lr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new F(u,d),p=new nr(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new fe(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}),c=new fe(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ii(t,n),a===!0&&(l.format=St,l.type=we)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},fr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Ca[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Ta=new ot,Ea=new ii(1,1),eo=new rr(1),to=new gr,no=new fn,ro=new ei,io=[],ao=[],oo=new Float32Array(16),so=new Float32Array(9),co=new Float32Array(4);function lo(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=io[i];if(a===void 0&&(a=new Float32Array(i),io[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function uo(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function fo(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function po(e,t){let n=ao[t];n===void 0&&(n=new Int32Array(t),ao[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function mo(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function ho(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(uo(n,t))return;e.uniform2fv(this.addr,t),fo(n,t)}}function go(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(uo(n,t))return;e.uniform3fv(this.addr,t),fo(n,t)}}function _o(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(uo(n,t))return;e.uniform4fv(this.addr,t),fo(n,t)}}function vo(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(uo(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),fo(n,t)}else{if(uo(n,r))return;co.set(r),e.uniformMatrix2fv(this.addr,!1,co),fo(n,r)}}function yo(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(uo(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),fo(n,t)}else{if(uo(n,r))return;so.set(r),e.uniformMatrix3fv(this.addr,!1,so),fo(n,r)}}function bo(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(uo(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),fo(n,t)}else{if(uo(n,r))return;oo.set(r),e.uniformMatrix4fv(this.addr,!1,oo),fo(n,r)}}function xo(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function So(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(uo(n,t))return;e.uniform2iv(this.addr,t),fo(n,t)}}function Co(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(uo(n,t))return;e.uniform3iv(this.addr,t),fo(n,t)}}function wo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(uo(n,t))return;e.uniform4iv(this.addr,t),fo(n,t)}}function To(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Eo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(uo(n,t))return;e.uniform2uiv(this.addr,t),fo(n,t)}}function es(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(uo(n,t))return;e.uniform3uiv(this.addr,t),fo(n,t)}}function ts(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(uo(n,t))return;e.uniform4uiv(this.addr,t),fo(n,t)}}function ns(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function rs(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?ns(Ea):Ta,n.setTexture2D(t||a,i)}function is(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||no,i)}function as(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?ns(eo):ro,n.setTextureCube(t||a,i)}function os(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||to,i)}function ss(e){switch(e){case 5126:return mo;case 35664:return ho;case 35665:return go;case 35666:return _o;case 35674:return vo;case 35675:return yo;case 35676:return bo;case 5124:case 35670:return xo;case 35667:case 35671:return So;case 35668:case 35672:return Co;case 35669:case 35673:return wo;case 5125:return To;case 36294:return Eo;case 36295:return es;case 36296:return ts;case 35678:case 36198:case 36298:case 36306:case 35682:return rs;case 35679:case 36299:case 36307:return is;case 35680:case 36300:case 36308:case 36293:return as;case 36289:case 36303:case 36311:case 36292:return os}}function cs(e,t){e.uniform1fv(this.addr,t)}function ls(e,t){let n=lo(t,this.size,2);e.uniform2fv(this.addr,n)}function us(e,t){let n=lo(t,this.size,3);e.uniform3fv(this.addr,n)}function ds(e,t){let n=lo(t,this.size,4);e.uniform4fv(this.addr,n)}function fs(e,t){let n=lo(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ps(e,t){let n=lo(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ms(e,t){let n=lo(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hs(e,t){e.uniform1iv(this.addr,t)}function gs(e,t){e.uniform2iv(this.addr,t)}function _s(e,t){e.uniform3iv(this.addr,t)}function vs(e,t){e.uniform4iv(this.addr,t)}function ys(e,t){e.uniform1uiv(this.addr,t)}function bs(e,t){e.uniform2uiv(this.addr,t)}function xs(e,t){e.uniform3uiv(this.addr,t)}function Ss(e,t){e.uniform4uiv(this.addr,t)}function Cs(e,t,n){let r=this.cache,i=t.length,a=po(n,i),o;uo(r,a)||(e.uniform1iv(this.addr,a),fo(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?ns(Ea):Ta;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function ws(e,t,n){let r=this.cache,i=t.length,a=po(n,i);uo(r,a)||(e.uniform1iv(this.addr,a),fo(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||no,a[e])}function Ts(e,t,n){let r=this.cache,i=t.length,a=po(n,i),o;uo(r,a)||(e.uniform1iv(this.addr,a),fo(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?ns(eo):ro;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Es(e,t,n){let r=this.cache,i=t.length,a=po(n,i);uo(r,a)||(e.uniform1iv(this.addr,a),fo(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||to,a[e])}function ec(e){switch(e){case 5126:return cs;case 35664:return ls;case 35665:return us;case 35666:return ds;case 35674:return fs;case 35675:return ps;case 35676:return ms;case 5124:case 35670:return hs;case 35667:case 35671:return gs;case 35668:case 35672:return _s;case 35669:case 35673:return vs;case 5125:return ys;case 36294:return bs;case 36295:return xs;case 36296:return Ss;case 35678:case 36198:case 36298:case 36306:case 35682:return Cs;case 35679:case 36299:case 36307:return ws;case 35680:case 36300:case 36308:case 36293:return Ts;case 36289:case 36303:case 36311:case 36292:return Es}}var tc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ss(t.type)}},nc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ec(t.type)}},rc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ic=/(\w+)(\])?(\[|\.)?/g;function ac(e,t){e.seq.push(t),e.map[t.id]=t}function oc(e,t,n){let r=e.name,i=r.length;for(ic.lastIndex=0;;){let a=ic.exec(r),o=ic.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ac(n,l===void 0?new tc(s,e,t):new nc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new rc(s),ac(n,e)),n=e}}}var sc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);oc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function cc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var lc=37297,uc=0;function dc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var fc=new B;function pc(e){fr._getMatrix(fc,fr.workingColorSpace,e);let t=`mat3( ${fc.elements.map(e=>e.toFixed(4))} )`;switch(fr.getTransfer(e)){case xe:return[t,`LinearTransferOETF`];case hr:return[t,`sRGBTransferOETF`];default:return on(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function mc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+dc(e.getShaderSource(t),r)}return i}var hc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},gc=new H;function _c(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function vc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function yc(e){return e!==``}function bc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function xc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cc(e){return e.replace(Sc,wc)}function wc(e,t){let n=U[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Cc(n)}var Tc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ec(e){return e.replace(Tc,el)}function el(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function tl(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var nl={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},rl={302:`ENVMAP_MODE_REFRACTION`},il={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function al(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return nl[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:rl[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:il[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(yc).join(`
`),p=_c(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(yc).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(yc).join(`
`)).length>0&&(g+=`
`)):(h=[tl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(yc).join(`
`),g=[tl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:U.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=hc[t];return n===void 0?(on(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,U.colorspace_pars_fragment,function(e,t){let n=pc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(fr.getLuminanceCoefficients(gc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${gc.x.toFixed(4)}, ${gc.y.toFixed(4)}, ${gc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(yc).join(`
`)),o=Cc(o),o=bc(o,n),o=xc(o,n),s=Cc(s),s=bc(s,n),s=xc(s,n),o=Ec(o),s=Ec(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=cc(i,i.VERTEX_SHADER,v),x=cc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=mc(i,b,`vertex`),n=mc(i,x,`fragment`);vr(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):on(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new sc(i,m),w=vc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,lc)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=uc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var ol=0,sl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new cl(e),t.set(e,n)),n}},cl=class{constructor(e){this.id=ol++,this.code=e,this.usedTimes=0}};function ll(e,t,n,r,i,a){let o=new fi,s=new sl,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&on(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=_i[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,te=!!i.map,P=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,ce=!!i.displacementMap,le=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,et=ve&&!!i.sheenColorMap,tt=ve&&!!i.sheenRoughnessMap,nt=!!i.specularMap,rt=!!i.specularColorMap,F=!!i.specularIntensityMap,it=ye&&!!i.transmissionMap,I=ye&&!!i.thicknessMap,at=!!i.gradientMap,ot=!!i.alphaMap,L=i.alphaTest>0,st=!!i.alphaHash,ct=!!i.extensions,lt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(lt=e.toneMapping);let R=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ut={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:fr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?R.length-1:null,envMapSize:re?R[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:ce,emissiveMap:le,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:et,sheenRoughnessMap:tt,specularMap:nt,specularColorMap:rt,specularIntensityMap:F,transmission:ye,transmissionMap:it,thicknessMap:I,gradientMap:at,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ot,alphaTest:L,alphaHash:st,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:ce&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:ue&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:et&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:tt&&p(i.sheenRoughnessMap.channel),specularMapUv:nt&&p(i.specularMap.channel),specularColorMapUv:rt&&p(i.specularColorMap.channel),specularIntensityMapUv:F&&p(i.specularIntensityMap.channel),transmissionMapUv:it&&p(i.transmissionMap.channel),thicknessMapUv:I&&p(i.thicknessMap.channel),alphaMapUv:ot&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||ot),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:lt,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&fr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&fr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ct&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ct&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=_i[t];n=er.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new al(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function ul(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function dl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function fl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function pl(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||dl),r.length>1&&r.sort(t||fl),i.length>1&&i.sort(t||fl)}}}function ml(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new pl,e.set(t,[i])):n>=r.length?(i=new pl,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function hl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new Tt};break;case`SpotLight`:n={position:new H,direction:new H,color:new Tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new Tt,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new Tt,groundColor:new Tt};break;case`RectAreaLight`:n={color:new Tt,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function gl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new I};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new I,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var _l=0;function vl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function yl(e){let t=new hl,n=gl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new H);let i=new H,a=new xt,o=new xt;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(vl);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=_l++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function bl(e){let t=new yl(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function xl(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new bl(e),t.set(n,[a])):r>=i.length?(a=new bl(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var Sl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Cl=`uniform sampler2D shadow_pass;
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
}`,wl=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],Tl=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],El=new xt,eu=new H,tu=new H;function nu(e,t,n){let r=new et,i=new I,a=new I,o=new N,s=new sn,c=new wr,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new I},radius:{value:4}},vertexShader:Sl,fragmentShader:Cl}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new O;m.setAttribute(`position`,new nt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new F(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(on(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){on(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){on(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new fe(i.x,i.y,{format:cn,type:Te,minFilter:pe,magFilter:pe,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ii(i.x,i.y,se),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=gn,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ct,d.map.depthTexture.magFilter=Ct}else l.isPointLight?(d.map=new Ei(i.x),d.map.depthTexture=new rr(i.x,tt)):(d.map=new fe(i.x,i.y),d.map.depthTexture=new ii(i.x,i.y,tt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=gn,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=pe,d.map.depthTexture.magFilter=pe):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ct,d.map.depthTexture.magFilter=Ct);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),eu.setFromMatrixPosition(l.matrixWorld),e.position.copy(eu),tu.copy(e.position),tu.add(wl[t]),e.up.copy(Tl[t]),e.lookAt(tu),e.updateMatrixWorld(),n.makeTranslation(-eu.x,-eu.y,-eu.z),El.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(El,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new fe(i.x,i.y,{format:cn,type:Te}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ru(e,t){let n=new function(){let t=!1,n=new N,r=null,i=new N(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=dr[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Tt(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let ee=null,te={},P=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new N().fromArray(P),ie=new N().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),se(e.DEPTH_TEST),r.setFunc(3),fe(!1),pe(1),se(e.CULL_FACE),de(0);function se(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ce(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ce(e.BLEND),p=!1);else if(p===!1&&(se(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:vr(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:vr(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:vr(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:vr(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function fe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function pe(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function me(t,n,i){t?(se(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ce(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:se,disable:ce,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:de,setMaterial:function(t,a){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let o=t.side===1;a&&(o=!o),fe(o),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:fe,setCullFace:pe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:me,setScissorTest:function(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),ee!==t&&(e.activeTexture(t),ee=t)},bindTexture:function(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+k-1:ee);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=te[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){vr(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){vr(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){vr(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){vr(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){vr(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){vr(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){vr(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){vr(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){vr(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){vr(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},ee=null,te={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Tt(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function iu(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new I,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):be(`canvas`)}function v(e,t,n){let r=1,i=Ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),on(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&on(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];on(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||on(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?xe:fr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,on(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let ee=0;function te(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function P(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)on(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)on(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ue(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ne(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?de(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let re={[wt]:e.REPEAT,[wn]:e.CLAMP_TO_EDGE,[Sn]:e.MIRRORED_REPEAT},ie={[Ct]:e.NEAREST,[xr]:e.NEAREST_MIPMAP_NEAREST,[ur]:e.NEAREST_MIPMAP_LINEAR,[pe]:e.LINEAR,[mt]:e.LINEAR_MIPMAP_NEAREST,[ut]:e.LINEAR_MIPMAP_LINEAR},ae={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function oe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&on(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,re[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,re[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,re[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ae[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=te(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ce(e,t,n){return Math.floor(Math.floor(e/n)/t)}function le(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ce(n.start,r.width,4),c=ce(t.start,r.width,4);n.start<=i+1&&a===c&&ce(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ue(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=se(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=fr.getPrimaries(fr.workingColorSpace),r=o.colorSpace===``?null:fr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=Se(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);oe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===St,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&le(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=_t(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else on(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?on(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=_t(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=Ce(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=Ce(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function de(t,o,s){if(o.image.length!==6)return;let c=se(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=fr.getPrimaries(fr.workingColorSpace),r=o.colorSpace===``?null:fr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Se(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(oe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===St,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?on(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=Ce(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function fe(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ye(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ve(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function me(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ye(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);ye(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function he(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ne(i.depthTexture,0):P(i.depthTexture,0);let u=c.__webglTexture,d=ve(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ye(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ye(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ge(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)he(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?he(i.__webglFramebuffer[0],t,0):he(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),me(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),me(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let _e=[];function ve(e){return Math.min(i.maxSamples,e.samples)}function ye(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(fr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&on(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):vr(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ee;return e>=i.maxTextures&&on(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ee+=1,e},this.resetTextureUnits=function(){ee=0},this.getTextureUnits=function(){return ee},this.setTextureUnits=function(e){ee=e},this.setTexture2D=P,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ue(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ue(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ne,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&fe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ge(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ye(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ve(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),me(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),oe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)fe(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else fe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),oe(c,a),fe(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),oe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)fe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else fe(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ge(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ye(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(_e.length=0,_e.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_e.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,_e))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ge,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=ye,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function au(e,t){return{convert:function(n,r=``){let i,a=fr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var ou=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,su=`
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

}`,cu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ne(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new yn({vertexShader:ou,fragmentShader:su,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new F(new mr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lu=class extends L{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new cu,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new I,C=null,w=null,T=new rn;T.viewport=new N;let E=new rn;E.viewport=new N;let D=[T,E],O=new _e,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new R,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new R,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new R,b[e]=t),t.getHandSpace()};function M(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,P);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&on(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&on(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,P),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?St:gn,a=_.stencil?we:tt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new fe(d.textureWidth,d.textureHeight,{format:te,type:j,depthTexture:new ii(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new fe(f.framebufferWidth,f.framebufferHeight,{format:te,type:j,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),oe.setContext(r),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function P(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function re(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;re(O,i);for(let e=0;e<a.length;e++)re(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),ie(e,O,i)};function ie(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ni*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ae=null,oe=new hi;oe.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new rn,o.layers.enable(n),o.viewport=new N,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new ne,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ae&&ae(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ae=e},this.dispose=function(){}}},uu=new xt,du=new B;du.set(-1,0,0,0,1,0,0,0,1);function fu(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(uu.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(du),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,gt(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function pu(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?on(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):on(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var mu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),hu=null;function gu(){return hu===null&&(hu=new or(mu,16,16,cn,Te),hu.name=`DFG_LUT`,hu.minFilter=pe,hu.magFilter=pe,hu.wrapS=wn,hu.wrapT=wn,hu.generateMipmaps=!1,hu.needsUpdate=!0),hu}var _u=class{constructor(e={}){let{canvas:t=le(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=j}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([oi,Tr,Cn]),g=new Set([j,tt,Se,we,ce,he]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,A=null,M=null;this._outputColorSpace=dn;let ee=0,te=0,P=null,ne=-1,re=null,ie=new N,ae=new N,oe=null,se=new Tt(0),ue=0,de=t.width,pe=t.height,me=1,ge=null,_e=null,ve=new N(0,0,de,pe),ye=new N(0,0,de,pe),be=!1,xe=new et,Ce=new tr,Ee=!1,nt=!1,rt=new xt,F=new H,it=new N,I={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},at=!1;function ot(){return P===null?me:1}let L=n;function st(e,n){return t.getContext(e,n)}let ct,lt,R,dt,z,pt,mt,ht,gt,B,_t,vt,yt,St,Ct,wt,Et,en,tn,nn,rn,an,sn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,un,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),L===null){let t=`webgl2`;if((L=st(t,e))===null)throw st(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}cn()}catch(e){throw t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),vr(`WebGLRenderer: `+e.message),e}function cn(){ct=new _a(L),ct.init(),rn=new au(L,ct),lt=new wi(L,ct,e,rn),R=new ru(L,ct),lt.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),O=L.createFramebuffer(),A=L.createFramebuffer(),M=L.createFramebuffer(),dt=new ba(L),z=new ul,pt=new iu(L,ct,R,z,lt,rn,dt),mt=new ga(T),ht=new gi(L),an=new Si(L,ht),gt=new va(L,ht,dt,an),B=new Sa(L,gt,ht,an,dt),en=new xa(L,lt,pt),Ct=new Ti(z),_t=new ll(T,mt,ct,lt,an,Ct),vt=new fu(T,z),yt=new ml,St=new xl(ct),Et=new xi(T,mt,R,B,p,s),wt=new nu(T,B,lt),sn=new pu(L,dt,lt,R),tn=new Ci(L,ct,dt),nn=new ya(L,ct,dt),dt.programs=_t.programs,T.capabilities=lt,T.extensions=ct,T.properties=z,T.renderLists=yt,T.shadowMap=wt,T.state=R,T.info=dt}m!==1009&&(w=new wa(m,t.width,t.height,o,r,i));let ln=new lu(T,L);this.xr=ln,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(e){e!==void 0&&(me=e,this.setSize(de,pe,!1))},this.getSize=function(e){return e.set(de,pe)},this.setSize=function(e,n,r=!0){ln.isPresenting?on(`WebGLRenderer: Can't change size while VR device is presenting.`):(de=e,pe=n,t.width=Math.floor(e*me),t.height=Math.floor(n*me),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(de*me,pe*me).floor()},this.setDrawingBufferSize=function(e,n,r){de=e,pe=n,me=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)vr(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){on(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ie)},this.getViewport=function(e){return e.copy(ve)},this.setViewport=function(e,t,n,r){e.isVector4?ve.set(e.x,e.y,e.z,e.w):ve.set(e,t,n,r),R.viewport(ie.copy(ve).multiplyScalar(ot()).round())},this.getScissor=function(e){return e.copy(ye)},this.setScissor=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),R.scissor(ae.copy(ye).multiplyScalar(ot()).round())},this.getScissorTest=function(){return be},this.setScissorTest=function(e){R.setScissorTest(be=e)},this.setOpaqueSort=function(e){ge=e},this.setTransparentSort=function(e){_e=e},this.getClearColor=function(e){return e.copy(Et.getClearColor())},this.setClearColor=function(){Et.setClearColor(...arguments)},this.getClearAlpha=function(){return Et.getClearAlpha()},this.setClearAlpha=function(){Et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(P!==null){let t=P.texture.format;e=h.has(t)}if(e){let e=P.texture.type,t=g.has(e),n=Et.getClearColor(),r=Et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,L.clearBufferuiv(L.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferiv(L.COLOR,0,v))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),Et.dispose(),yt.dispose(),St.dispose(),pt.dispose(),z.dispose(),mt.dispose(),B.dispose(),gt.dispose(),an.dispose(),sn.dispose(),_t.dispose(),ln.dispose(),ln.removeEventListener(`sessionstart`,_n),ln.removeEventListener(`sessionend`,vn),yn.stop()};function un(e){e.preventDefault(),bt(`WebGLRenderer: Context Lost.`),E=!0}function fn(){bt(`WebGLRenderer: Context Restored.`),E=!1;let e=dt.autoReset,t=wt.enabled,n=wt.autoUpdate,r=wt.needsUpdate,i=wt.type;cn(),dt.autoReset=e,wt.enabled=t,wt.autoUpdate=n,wt.needsUpdate=r,wt.type=i}function pn(e){vr(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){_t.releaseProgram(e)}),e.isShaderMaterial&&_t.releaseShaderCache(e))})(e),z.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=I);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ar(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=gt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;an.setup(i,r,s,n,c);let h,g=tn;if(c!==null&&(h=ht.get(c),(g=nn).setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*ot()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*ot()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(ct.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ht.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function hn(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),Ee===!0&&Ct.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,er(e,t,r),e.side=0,e.needsUpdate=!0,er(e,t,r),e.side=2):er(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=St.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),nt=this.localClippingEnabled,(Ee=Ct.init(this.clippingPlanes,nt))===!0&&Ct.setGlobalState(this.clippingPlanes,t),D!==null&&wt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hn(o,n,t,e),r.add(o)}else hn(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=z.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ct.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let gn=null;function _n(){yn.stop()}function vn(){yn.start()}let yn=new hi;yn.setAnimationLoop(function(e){gn&&gn(e)}),typeof self<`u`&&yn.setContext(self),this.setAnimationLoop=function(e){gn=e,ln.setAnimationLoop(e),e===null?yn.stop():yn.start()},ln.addEventListener(`sessionstart`,_n),ln.addEventListener(`sessionend`,vn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){vr(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=ln.enabled===!0&&ln.isPresenting===!0,r=w!==null&&(P===null||n)&&w.begin(T,P);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ln.enabled===!0&&ln.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(ln.cameraAutoUpdate===!0&&ln.updateCamera(t),t=ln.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,P),x=St.get(e,C.length),x.init(t),x.state.textureUnits=pt.getTextureUnits(),C.push(x),rt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ce.setFromArrayCamera(t):xe.setFromProjectionMatrix(rt,ft,t.reversedDepth),nt=this.localClippingEnabled,Ee=Ct.init(this.clippingPlanes,nt),b=yt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,ln.enabled===!0&&ln.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&bn(e,t,-1/0,T.sortObjects)}bn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ge,_e),(at=ln.enabled===!1||ln.isPresenting===!1||ln.hasDepthSensing()===!1)&&Et.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),Ee===!0&&Ct.beginShadows();let i=x.state.shadowsArray;if(wt.render(i,e,t),Ee===!0&&Ct.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Sn(n,r,e,i[t]);at&&Et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];xn(b,e,n,n.viewport)}}else r.length>0&&Sn(n,r,e,t),at&&Et.render(e),xn(b,e,t)}P!==null&&te===0&&(pt.updateMultisampleRenderTarget(P),pt.updateRenderTargetMipmap(P)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),an.resetDefaultState(),ne=-1,re=null,C.pop(),C.length>0?(x=C[C.length-1],pt.setTextureUnits(x.state.textureUnits),Ee===!0&&Ct.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function bn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ce:xe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&it.setFromMatrixPosition(e.matrixWorld).applyMatrix4(rt);let i=B.update(e),a=e.material;a.visible&&b.push(e,i,a,n,it.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ce:xe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=B.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),it.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),it.copy(e.boundingSphere.center)),it.applyMatrix4(e.matrixWorld).applyMatrix4(rt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,it.z,s,t)}}else a.visible&&b.push(e,i,a,n,it.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)bn(i[e],t,n,r)}function xn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),Ee===!0&&Ct.setGlobalState(T.clippingPlanes,n),r&&R.viewport(ie.copy(r)),i.length>0&&wn(i,t,n),a.length>0&&wn(a,t,n),o.length>0&&wn(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function Sn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=ct.has(`EXT_color_buffer_half_float`)||ct.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new fe(1,1,{generateMipmaps:!0,type:e?Te:j,minFilter:ut,samples:Math.max(4,lt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:fr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ie;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(se),(ue=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),at&&Et.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),Ee===!0&&Ct.setGlobalState(T.clippingPlanes,r),wn(e,n,r),pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a),ct.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(se,ue),d!==void 0&&(r.viewport=d),T.toneMapping=u}function wn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tn(o,t,n,s,l,c)}}function Tn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function En(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function er(e,t,n){t.isScene!==!0&&(t=I);let r=z.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=_t.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=_t.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=mt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ir(e,s),d}else s.uniforms=_t.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=_t.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ct.uniform),ir(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=En(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function nr(e,t,n,r,i){let a=z.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=er(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function rr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=sc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ir(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ar(e,t,n,r,i){t.isScene!==!0&&(t=I),pt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=P===null?T.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:fr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=mt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),b=x.state.lights;if(Ee===!0&&(nt===!0||e!==re)){let t=e===re&&r.id===ne;Ct.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ct.numPlanes||v.numIntersection!==Ct.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===En(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?nr(r,t,i,s,h):er(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(R.useProgram(w.program)&&(k=O=E=!0),r.id!==ne&&(ne=r.id,O=!0),E||re!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(L,`projectionMatrix`,e.projectionMatrix),A.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(L,F.setFromMatrixPosition(e.matrixWorld)),lt.logarithmicDepthBuffer&&A.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),re!==e&&(re=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(L,`sunShadowMap`,b.state.sunShadowMap,pt),b.state.directionalShadowMap.length>0&&A.setValue(L,`directionalShadowMap`,b.state.directionalShadowMap,pt),b.state.spotShadowMap.length>0&&A.setValue(L,`spotShadowMap`,b.state.spotShadowMap,pt),b.state.pointShadowMap.length>0&&A.setValue(L,`pointShadowMap`,b.state.pointShadowMap,pt)),i.isSkinnedMesh){A.setOptional(L,i,`bindMatrix`),A.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(L,`boneTexture`,e.boneTexture,pt))}i.isBatchedMesh&&(A.setOptional(L,i,`batchingTexture`),A.setValue(L,`batchingTexture`,i._matricesTexture,pt),A.setOptional(L,i,`batchingIdTexture`),A.setValue(L,`batchingIdTexture`,i._indirectTexture,pt),A.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(L,`batchingColorTexture`,i._colorsTexture,pt));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&en.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=gu()),O){if(A.setValue(L,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&or(j,k),a&&r.fog===!0&&vt.refreshFogUniforms(j,a),vt.refreshMaterialUniforms(j,r,me,pe,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}sc.upload(L,rr(v),j,pt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(sc.upload(L,rr(v),j,pt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(L,`center`,i.center),A.setValue(L,`modelViewMatrix`,i.modelViewMatrix),A.setValue(L,`normalMatrix`,i.normalMatrix),A.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];sn.update(n,w),sn.bind(n,w)}}return w}function or(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ee},this.getActiveMipmapLevel=function(){return te},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){P=e,ee=t,te=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),ie.copy(e.viewport),ae.copy(e.scissor),oe=e.scissorTest,R.viewport(ie),R.scissor(ae),R.setScissorTest(oe),ne=-1;return}if(o.__webglFramebuffer===void 0)pt.setupRenderTarget(e);else if(o.__hasExternalTextures)pt.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);pt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&pt.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ie.copy(e.viewport),ae.copy(e.scissor),oe=e.scissorTest}else ie.copy(ve).multiplyScalar(me).floor(),ae.copy(ye).multiplyScalar(me).floor(),oe=be;if(n!==0&&(r=O),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(ie),R.scissor(ae),R.setScissorTest(oe),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}ne=-1};function sr(e){let t=z.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=lt.textureFormatReadable(e.format),t.__typeReadable=lt.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){vr(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=sr(o);if(u.__formatReadable===!1){vr(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){vr(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,rn.convert(c),rn.convert(l),a)}finally{let e=P===null?null:z.get(P).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=sr(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,rn.convert(l),rn.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=P===null?null:z.get(P).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await k(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;pt.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rn.convert(t.format),_=rn.convert(t.type),v;t.isData3DTexture?(pt.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(pt.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(pt.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,A),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,M);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&pt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?pt.setTextureCube(e,0):e.isData3DTexture?pt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?pt.setTexture2DArray(e,0):pt.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){ee=0,te=0,P=null,R.reset(),an.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ft}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=fr._getDrawingBufferColorSpace(e),t.unpackColorSpace=fr._getUnpackColorSpace()}},vu=D(o(),1),yu=[`Hips`,`Spine2`,`Head`,`LeftArm`,`LeftForeArm`,`LeftHand`,`RightArm`,`RightForeArm`,`RightHand`,`LeftUpLeg`,`LeftLeg`,`LeftFoot`,`RightUpLeg`,`RightLeg`,`RightFoot`],bu=[.13,.15,.12,.1,.06,.05,.1,.06,.05,.11,.075,.06,.11,.075,.06],xu=[[0,1,1],[0,9,1],[0,12,1],[9,12,1],[1,3,1],[1,6,1],[3,6,1],[1,2,1],[0,3,.7],[0,6,.7],[1,9,.7],[1,12,.7],[3,9,.35],[6,12,.35],[3,12,.35],[6,9,.35],[2,3,.25],[2,6,.25],[2,0,.12],[3,4,1],[4,5,1],[6,7,1],[7,8,1],[9,10,1],[10,11,1],[12,13,1],[13,14,1]],Su=[[3,5,.24],[6,8,.24],[9,11,.36],[12,14,.36],[10,13,.15],[11,14,.13],[5,0,.18],[8,0,.18],[5,1,.2],[8,1,.2],[2,5,.16],[2,8,.16],[2,10,.4],[2,13,.4],[0,2,.52]],Cu=new H,wu=new H,Tu=new H,Eu=new xt,ed=new mn,td=new mn,nd=class{constructor(e,t,n,r){this.B=e,this.ground=t,this.p=[],this.o=[],this.rest=new Map,this.pelvis0=new mn,this.chest0=new mn,this.acc=0,this.t=0,this.asleep=!1,yu.forEach((t,i)=>{let a=e[t].getWorldPosition(new H);t===`Head`&&(a.y+=.08),this.p.push(a);let o=i<=8?1:i>=10?.12:.4,s=a.clone().addScaledVector(n,-.016666666666666666).addScaledVector(r,-.016666666666666666*o);s.x+=(Math.random()-.5)*.012,s.z+=(Math.random()-.5)*.012,this.o.push(s)}),this.len=xu.map(([e,t])=>this.p[e].distanceTo(this.p[t]));for(let t in e)this.rest.set(t,e[t].getWorldQuaternion(new mn));this.frame(9,12,this.pelvis0),this.frame(3,6,this.chest0)}frame(e,t,n){let r=this.p;return Cu.subVectors(r[t],r[e]).normalize(),wu.subVectors(r[1],r[0]),Tu.crossVectors(Cu,wu).normalize(),wu.crossVectors(Tu,Cu),n.setFromRotationMatrix(Eu.makeBasis(Cu,wu,Tu))}step(e){if(this.asleep)return;let t=1/60;this.acc=Math.min(this.acc+e,.12);let n=0;for(;this.acc>=t;){this.acc-=t,this.t+=t,n=0;let e=Math.max(0,Math.min(1,(this.t-.85)/1.15)),r=.99-e*e*(3-2*e)*.055;this.p.forEach((e,i)=>{let a=this.o[i],o=(e.x-a.x)*r,s=(e.y-a.y)*r,c=(e.z-a.z)*r;n=Math.max(n,Math.abs(o)+Math.abs(s)+Math.abs(c)),a.copy(e),e.set(e.x+o,e.y+s-9.8*t*t,e.z+c)});for(let e=0;e<7;e++){xu.forEach(([e,t,n],r)=>this.solve(e,t,this.len[r],n));for(let[e,t,n]of Su)this.p[e].distanceToSquared(this.p[t])<n*n&&this.solve(e,t,n,.72)}this.p.forEach((e,t)=>{let n=this.ground(e.x,e.z,e.y)+bu[t];if(e.y>=n)return;e.y=n;let r=this.o[t],i=t===5||t===8||t===11||t===14?.72:.58;r.x+=(e.x-r.x)*i,r.z+=(e.z-r.z)*i,r.y=e.y})}(this.t>7||this.t>1.2&&n>0&&n<.0011)&&(this.asleep=!0)}solve(e,t,n,r){let i=this.p[e],a=this.p[t],o=a.x-i.x,s=a.y-i.y,c=a.z-i.z,l=Math.sqrt(o*o+s*s+c*c)||1e-6,u=(l-n)/l*.5*r;i.x+=o*u,i.y+=s*u,i.z+=c*u,a.x-=o*u,a.y-=s*u,a.z-=c*u}set(e,t){let n=this.B[e];n&&(n.parent.getWorldQuaternion(td).invert(),n.quaternion.copy(td.multiply(t)),n.updateMatrixWorld(!0))}apply(e){let t=this.B,n=this.p,r=(e,t,n)=>this.frame(e,t,new mn).multiply(ed.copy(n).invert()),i=r(9,12,this.pelvis0),a=r(3,6,this.chest0),o=new mn;Cu.copy(n[0]),t.Hips.parent.worldToLocal(Cu),t.Hips.position.copy(Cu),this.set(`Hips`,o.copy(i).multiply(this.rest.get(`Hips`))),[`Spine`,`Spine1`,`Spine2`].forEach((e,t)=>this.set(e,o.copy(i).slerp(a,(t+1)/3).multiply(this.rest.get(e))));for(let e of[`Neck`,`LeftShoulder`,`RightShoulder`,`LeftArm`,`RightArm`])t[e]&&this.set(e,o.copy(a).multiply(this.rest.get(e)));let s=Tu.copy(n[1]),c=t.Neck.getWorldPosition(new H),l=wu.subVectors(n[2],c).normalize(),u=s.set(0,1,0).applyQuaternion(a);this.set(`Head`,o.setFromUnitVectors(u,l).slerp(ed.identity(),.55).multiply(a).multiply(this.rest.get(`Head`)));for(let r of[`Left`,`Right`]){let a=r===`Left`?0:3;e(t[r+`Arm`],t[r+`ForeArm`],n[4+a]),e(t[r+`ForeArm`],t[r+`Hand`],n[5+a]),this.set(r+`UpLeg`,o.copy(i).multiply(this.rest.get(r+`UpLeg`))),e(t[r+`UpLeg`],t[r+`Leg`],n[10+a]),e(t[r+`Leg`],t[r+`Foot`],n[11+a])}}},rd=new WeakMap;function id(e,t){let n=rd.get(e)?.get(t);if(n)return n;let r=e.attributes.position,i=r.count,a=new Map,o=new Uint32Array(i),s=[],c=[],l=new Uint32Array(i);for(let e=0;e<i;e++){let n=r.getX(e),i=r.getY(e),o=r.getZ(e),u=`${Math.floor(n/t)},${Math.floor(i/t)},${Math.floor(o/t)}`,d=a.get(u);d===void 0&&(d=c.length,a.set(u,d),c.push(0),s.push(0,0,0)),l[e]=d,c[d]++,s[d*3]+=n,s[d*3+1]+=i,s[d*3+2]+=o}let u=new Float32Array(c.length).fill(1e9),d=new Uint32Array(c.length);for(let e=0;e<i;e++){let t=l[e],n=(r.getX(e)-s[t*3]/c[t])**2+(r.getY(e)-s[t*3+1]/c[t])**2+(r.getZ(e)-s[t*3+2]/c[t])**2;n<u[t]&&(u[t]=n,d[t]=e)}for(let e=0;e<i;e++)o[e]=d[l[e]];let f=e.index,p=f?f.count:i,m=[],h=new Set;for(let e=0;e<p;e+=3){let t=f?f.getX(e):e,n=f?f.getX(e+1):e+1,r=f?f.getX(e+2):e+2,i=l[t],a=l[n],s=l[r];if(i===a||a===s||i===s)continue;let c=Math.min(i,a,s),u=i===c?`${i},${a},${s}`:a===c?`${a},${s},${i}`:`${s},${i},${a}`;h.has(u)||(h.add(u),m.push(o[t],o[n],o[r]))}let g=new O;for(let t in e.attributes)g.setAttribute(t,e.attributes[t]);return g.setIndex(i>65535?new oe(m,1):new ct(m,1)),g.boundingSphere=e.boundingSphere?.clone()??null,g.boundingBox=e.boundingBox?.clone()??null,rd.has(e)||rd.set(e,new Map),rd.get(e).set(t,g),g}var ad=new WeakMap;function od(e,t){let n=ad.get(e);if(n)return n;let r=id(e,t).index,i=e.index?e.index.count:e.attributes.position.count,a=new Uint32Array(i+r.count);for(let t=0;t<i;t++)a[t]=e.index?e.index.getX(t):t;for(let e=0;e<r.count;e++)a[i+e]=r.getX(e);let o=new O;for(let t in e.attributes)o.setAttribute(t,e.attributes[t]);return o.setIndex(new nt(e.attributes.position.count>65535?a:new Uint16Array(a),1)),o.setDrawRange(0,i),o.userData.lit=i,o.userData.cast=r.count,o.boundingSphere=e.boundingSphere?.clone()??null,o.boundingBox=e.boundingBox?.clone()??null,ad.set(e,o),o}function sd(e){e.onBeforeShadow=(e,t,n,r,i)=>{i.userData.cast&&i.setDrawRange(i.userData.lit,i.userData.cast)},e.onAfterShadow=(e,t,n,r,i)=>{i.userData.cast&&i.setDrawRange(0,i.userData.lit)}}var cd=(e,t,n,r)=>({id:e,name:t,cls:n,slot:0,dmg:40,pellets:1,head:2.3,delay:90,auto:!0,mag:30,ammo:`a556`,vel:820,hip:.034,ads:.0022,kickV:.0105,kickH:.0042,reload:2100,scopeMax:4,stockZoom:1.35,tier:2,...r}),G={ac5:cd(`ac5`,`ปืนเล็กกล 5.56`,`ปืนเล็กกล`,{dmg:36,delay:82}),ac7:cd(`ac7`,`ปืนเล็กกล 7.62`,`ปืนเล็กกล`,{dmg:45,delay:108,ammo:`a762`,vel:700,kickV:.0148,kickH:.0062,reload:2350,tier:1}),rf5:cd(`rf5`,`ปืนเล็กยาว 5.56`,`ปืนเล็กยาว`,{dmg:51,delay:168,auto:!1,mag:20,vel:905,hip:.044,ads:.0013,kickV:.0165,kickH:.0048,reload:2150,scopeMax:8}),dm7:cd(`dm7`,`ปืนซุ่มยิงกึ่งอัตโนมัติ`,`ปืนซุ่มยิง`,{dmg:66,delay:235,auto:!1,mag:10,ammo:`a762`,vel:850,hip:.07,ads:8e-4,kickV:.027,kickH:.008,reload:2750,scopeMax:8,tier:3}),sn8:cd(`sn8`,`ปืนซุ่มยิงลูกเลื่อน`,`ปืนซุ่มยิง`,{dmg:108,delay:1380,auto:!1,mag:5,ammo:`asn`,vel:920,hip:.09,ads:3e-4,kickV:.048,kickH:.01,reload:3500,scopeMax:8,tier:4}),sm9:cd(`sm9`,`ปืนกลมือ 9 มม.`,`ปืนกลมือ`,{dmg:31,delay:76,ammo:`a9`,vel:410,hip:.024,ads:.0038,kickV:.0068,kickH:.0036,reload:1850,scopeMax:2,tier:1}),sl9:cd(`sl9`,`ปืนกลมือซองยาว`,`ปืนกลมือ`,{dmg:28,delay:62,mag:45,ammo:`a9`,vel:460,hip:.025,ads:.0041,kickV:.0062,kickH:.0042,reload:2500,scopeMax:2,tier:2}),sg12:cd(`sg12`,`ลูกซองปั๊ม`,`ลูกซอง`,{dmg:19,pellets:10,head:1.5,delay:790,auto:!1,mag:6,ammo:`a12`,vel:370,hip:.056,ads:.043,kickV:.034,kickH:.01,reload:3400,scopeMax:0,tier:1}),pt9:cd(`pt9`,`ปืนพก 9 มม.`,`ปืนพก`,{slot:2,dmg:37,delay:155,auto:!1,mag:15,ammo:`a9`,vel:370,hip:.032,ads:.0055,kickV:.0165,kickH:.007,reload:1600,scopeMax:0,tier:1}),lm5:cd(`lm5`,`ปืนกลเบา 5.56`,`ปืนกลเบา`,{dmg:35,delay:86,mag:75,vel:830,hip:.052,ads:.0031,kickV:.0118,kickH:.0066,reload:4700,tier:3}),hm7:cd(`hm7`,`ปืนกลหนัก 7.62`,`ปืนกลหนัก`,{dmg:54,delay:118,mag:100,ammo:`a762`,vel:810,hip:.085,ads:.0042,kickV:.0172,kickH:.0094,reload:6600,scopeMax:2,tier:3})},ld=Object.keys(G),ud=e=>e in G,dd={lm5:[1.4,.94],hm7:[2.1,.86]},fd={pt9:[.15,.1],sm9:[.18,.13],sl9:[.2,.14],ac5:[.24,.18],ac7:[.26,.2],rf5:[.27,.2],sg12:[.25,.18],dm7:[.34,.26],sn8:[.38,.3],lm5:[.42,.32],hm7:[.56,.42]},pd=(e,t=0,n=0)=>fd[e][0]*(n&xd.grip?.92:1)+(t>=8?.06:t>=4?.03:0),md=e=>e!==`sg12`&&e!==`lm5`&&e!==`hm7`,hd={first:.8,each:.55},gd={parang:{name:`มีดพร้า`,dmg:46,reach:1.95,rate:.62,sound:`metal`},axe:{name:`ขวานผ่าฟืน`,dmg:60,reach:1.9,rate:.98,sound:`metal`},hoe:{name:`จอบ`,dmg:50,reach:2.35,rate:1,sound:`metal`},bamboo:{name:`ลำไม้ไผ่`,dmg:32,reach:2.6,rate:.6,sound:`wood`},wrench:{name:`ประแจคอม้า`,dmg:40,reach:1.7,rate:.56,sound:`metal`},pestle:{name:`สากกะเบือ`,dmg:38,reach:1.6,rate:.5,sound:`wood`}},_d=Object.keys(gd),vd=e=>typeof e==`string`&&Object.hasOwn(gd,e),yd={name:`มือเปล่า`,dmg:22,reach:1.85,rate:.55,sound:`wood`},bd=e=>e?gd[e]:yd,xd={supp:1,comp:2,emag:4,grip:8},Sd=Object.keys(xd),Cd=e=>typeof e==`string`&&Object.hasOwn(xd,e),wd=xd.supp|xd.comp,Td={ac5:15,ac7:7,rf5:15,dm7:5,sn8:1,sm9:13,sl9:1,sg12:0,pt9:5,lm5:10,hm7:2},Ed=(e,t)=>(Td[e]&xd[t])!==0,ef=(e,t)=>xd[e]&wd&&t&wd&~xd[e]?e===`supp`?`comp`:`supp`:null,tf=(e,t=0)=>t&xd.emag?Math.round(G[e].mag*1.35/5)*5:G[e].mag,nf=(e=0)=>(e&xd.comp?.74:1)*(e&xd.grip?.84:1),rf=(e=0)=>e&xd.grip?.82:1,af=(e,t)=>({name:gd[e].name,w:0,stack:1,color:t}),of={parang:af(`parang`,9409946),axe:af(`axe`,8084020),hoe:af(`hoe`,8084020),bamboo:af(`bamboo`,0xa79a4e),wrench:af(`wrench`,7370362),pestle:af(`pestle`,0x9a7046),a556:{name:`กระสุน 5.56`,w:.5,stack:30,color:6262606},a762:{name:`กระสุน 7.62`,w:.7,stack:30,color:0xb07a3c},a9:{name:`กระสุน 9 มม.`,w:.35,stack:30,color:0xc9b04a},a12:{name:`กระสุนลูกซอง`,w:1.2,stack:10,color:0xb23b34},asn:{name:`กระสุนซุ่มยิง`,w:2.2,stack:5,color:4153226},gauze:{name:`ผ้าก๊อซ`,w:2,stack:3,color:0xe8e2d2,use:2600,heal:22,note:`ฟื้นเลือด 22 ห้ามเลือด พันแขนขาที่เจ็บ`},firstaid:{name:`กล่องยาสามัญ`,w:10,stack:1,color:3112819,use:5e3,heal:65,note:`ฟื้นเลือด 65 รักษาแผลทุกอย่าง`},coconut:{name:`น้ำมะพร้าว`,w:5,stack:1,color:8365648,use:2800,slow:18,note:`หายเหนื่อยทันที เลือดค่อยๆ ฟื้น 18`},inhaler:{name:`ยาดม`,w:1,stack:1,color:5223821,use:900,note:`ตาสว่าง มือนิ่ง 25 วินาที`},skewer:{name:`ข้าวเหนียวหมูปิ้ง`,w:3,stack:1,color:0xa65a2a,use:2200,slow:38,note:`เลือดค่อยๆ ฟื้น 38`},tape:{name:`เทปผ้า`,w:2,stack:1,color:9278360,use:2400,note:`ซ่อมเกราะหรือหมวก 90`},vest1:{name:`เสื้อกั๊กช่าง`,w:0,stack:1,color:0xc07a34},vest2:{name:`เกราะไม้ไผ่อัด`,w:0,stack:1,color:0xa79a4e},vest3:{name:`เกราะเหล็กแหนบ`,w:0,stack:1,color:4936535},helmet1:{name:`หมวกกันน็อก`,w:0,stack:1,color:0xb5402f},helmet2:{name:`หมวกช่างก่อสร้าง`,w:0,stack:1,color:0xd9a21b},helmet3:{name:`หมวกเหล็กเชื่อมเอง`,w:0,stack:1,color:4936535},bag1:{name:`ถุงผ้าสะพาย`,w:0,stack:1,color:0x9a8258},bag2:{name:`เป้ผ้าใบ`,w:0,stack:1,color:3108735},bag3:{name:`ตะกร้าหวายสะพายหลัง`,w:0,stack:1,color:0xa9763a},scope2:{name:`ศูนย์จุดแดง`,w:3,stack:1,color:3159098},scope4:{name:`กล้อง 4 เท่า`,w:4,stack:1,color:3159098},scope8:{name:`กล้อง 8 เท่า`,w:5,stack:1,color:3159098},frag:{name:`ระเบิดขว้าง`,w:8,stack:1,color:5595962},smoke:{name:`ระเบิดควัน`,w:7,stack:1,color:0x9aa3a8},supp:{name:`ปลอกเก็บเสียง`,w:3,stack:1,color:2369580},comp:{name:`ปลอกลดแรงดีด`,w:3,stack:1,color:3817542},emag:{name:`ซองกระสุนยาว`,w:3,stack:1,color:2895924},grip:{name:`ด้ามจับหน้า`,w:3,stack:1,color:3356732},fire:{name:`ขวดเพลิง`,w:8,stack:1,color:9062940},flash:{name:`ประทัดยักษ์`,w:5,stack:1,color:0xb5281f}},sf=[`frag`,`smoke`,`fire`,`flash`],cf=e=>ud(e)?G[e].name:of[e].name,lf=[85,145,205,275],uf=[{cut:0,dur:0,pace:1},{cut:.2,dur:95,pace:1},{cut:.33,dur:160,pace:.985},{cut:.47,dur:285,pace:.95}],df=[{cut:0,dur:0,pace:1},{cut:.22,dur:55,pace:1},{cut:.36,dur:105,pace:1},{cut:.5,dur:190,pace:.985}],ff=.55,pf=(e,t)=>e.cut*(ff+.44999999999999996*Math.max(0,Math.min(1,t/Math.max(1,e.dur)))),mf=uf.map(e=>e.dur),hf=df.map(e=>e.dur),gf=1.5,_f=[...ld,..._d,...Object.keys(of).filter(e=>!vd(e))],vf=e=>_f.indexOf(e),yf=(e,t)=>{let n=0;for(let[,e]of t)n+=e;let r=e()*n;for(let[e,n]of t)if((r-=n)<=0)return e;return t[0][0]},bf={1:[[`ac7`,5],[`sm9`,6],[`sg12`,6],[`pt9`,6],[`sl9`,2],[`ac5`,3],[`rf5`,3]],2:[[`ac5`,7],[`ac7`,6],[`rf5`,6],[`sl9`,4],[`sm9`,3],[`dm7`,2],[`lm5`,1.4],[`pt9`,1]],3:[[`ac5`,6],[`rf5`,6],[`dm7`,6],[`ac7`,4],[`sl9`,2],[`lm5`,4],[`hm7`,2]]},xf={1:[[`vest1`,8],[`helmet1`,9],[`bag1`,8],[`vest2`,2],[`helmet2`,3],[`bag2`,2],[`scope2`,5],[`scope4`,1],[`emag`,3],[`grip`,3],[`comp`,3],[`parang`,2.4],[`hoe`,1.6],[`bamboo`,1.8],[`wrench`,1.6],[`axe`,1.4],[`pestle`,.9]],2:[[`vest2`,7],[`helmet2`,7],[`bag2`,6],[`vest1`,3],[`helmet1`,3],[`scope2`,5],[`scope4`,3],[`bag3`,1],[`emag`,5],[`grip`,5],[`comp`,4],[`supp`,2.5],[`axe`,1],[`wrench`,1],[`parang`,1]],3:[[`vest2`,6],[`helmet2`,6],[`vest3`,2.4],[`helmet3`,1.6],[`bag3`,3],[`scope4`,6],[`scope8`,3],[`emag`,5],[`grip`,5],[`comp`,4],[`supp`,5]]},Sf=[[`gauze`,9],[`firstaid`,2.6],[`coconut`,3.6],[`inhaler`,2.6],[`skewer`,3.6],[`tape`,3],[`frag`,3],[`smoke`,2.6],[`fire`,1.9],[`flash`,1.9],[`a556`,6],[`a762`,6],[`a9`,4],[`a12`,2]];function Cf(e,t){let n=dt(t^65653),r=[],i=1;for(let t of e.lootSpots){let a=Math.max(1,Math.min(3,t.tier)),o=n(),s=(a,o,s)=>{let c=s*2.2+n(),l=s?.45+n()*.2:0;l&&Math.abs(e.groundAt(t.x+Math.cos(c)*l,t.z+Math.sin(c)*l,t.y+1.2,.05)-t.y)>.2&&(l=.14);let u=t.x+Math.cos(c)*l,d=t.z+Math.sin(c)*l,f=e.heightAt(u,d);r.push({id:i++,x:u,y:f>t.y&&f-t.y<.4?f:t.y,z:d,item:a,n:o,...ud(a)?{mag:G[a].mag,scope:0}:{}})};if(o<.5){let e=yf(n,bf[a]);s(e,1,0);let t=G[e].ammo;s(t,of[t].stack,1),n()<.65&&s(t,of[t].stack,2)}else if(o<.83)s(yf(n,xf[a]),1,0);else if(o<.97){let e=yf(n,Sf);s(e,e in of?of[e].stack:1,0)}if(n()<.45){let e=yf(n,Sf);s(e,of[e].stack,3)}}let a=dt(t^344142),o=[`parang`,`pestle`,`bamboo`,`wrench`];for(let t of e.landings){let n=0,s=0,c=0,l=!1,u=60;for(let r of e.lootSpots){if(r.tier>2||r.y>4.5)continue;let e=Math.hypot(r.x-t.x,r.z-t.z);e<u&&e>8&&(u=e,n=r.x,s=r.z,c=r.y,l=!0)}if(!l){let r=t.x-t.sx,i=t.z-t.sz,a=Math.hypot(r,i)||1;for(let o of[14,18,22]){let u=t.x+r/a*o,d=t.z+i/a*o,f=e.heightAt(u,d);if(f>=.6&&f<=5){n=u,s=d,c=e.groundAt(u,d,f+.8,.08),l=!0;break}}}if(!l)continue;let d=(t,o,l)=>{let u=l*2.15+a()*.4,d=.55+l*.12;Math.abs(e.groundAt(n+Math.cos(u)*d,s+Math.sin(u)*d,c+1,.05)-c)>.25&&(d=.22);let f=n+Math.cos(u)*d,p=s+Math.sin(u)*d,m=e.heightAt(f,p);r.push({id:i++,x:f,y:m>c&&m-c<.35?m:c,z:p,item:t,n:o,...ud(t)?{mag:G[t].mag,scope:0}:{}})};d(o[Math.floor(a()*o.length)],1,0),a()<.55?(d(`pt9`,1,1),d(`a9`,15,2)):d(`gauze`,1,1)}return r}var K={c:[.03,.031,.034],r:.46,m:.8},wf={c:[.036,.037,.04],r:.58,m:.5},Tf={c:[.01,.01,.011],r:.8,m:.3},Ef={c:[.022,.023,.025],r:.74,m:.1},ep={c:[.013,.013,.014],r:.92,m:.1},tp={c:[.066,.078,.044],r:.7,m:.1},np={c:[.046,.06,.055],r:.55,m:.35},rp={c:[.205,.098,.038],r:.42,m:.05},ip={c:[.3,.305,.32],r:.32,m:.95},ap={c:[.06,.045,.026],r:.2,m:.12},op={c:[.46,.28,.085],r:.32,m:.92},sp={c:[.01,.02,.026],r:.06,m:.6},cp={c:[.6,.6,.55],r:.6,m:.1},lp=.125,up=e=>-(e/1e3+lp),q=class{constructor(){this.parts=[]}put(e,t){let n=e.index?e.toNonIndexed():e,r=n.attributes.position.count,i=new O;i.setAttribute(`position`,n.attributes.position),i.setAttribute(`normal`,n.attributes.normal);let a=new Float32Array(r*3),o=new Float32Array(r*2);for(let e=0;e<r;e++)a.set(t.c,e*3),o[e*2]=t.r,o[e*2+1]=t.m;return i.setAttribute(`color`,new nt(a,3)),i.setAttribute(`aPbr`,new nt(o,2)),this.parts.push(i),this}path(e,t,n){let r=t.length;t.forEach((i,a)=>{let o=t[(a+r-1)%r],s=t[(a+1)%r],c=Math.hypot(o[0]-i[0],o[1]-i[1]),l=Math.hypot(s[0]-i[0],s[1]-i[1]),u=Math.min(i[2]??n,c*.48,l*.48),d=[i[0]+(o[0]-i[0])/c*u,i[1]+(o[1]-i[1])/c*u],f=[i[0]+(s[0]-i[0])/l*u,i[1]+(s[1]-i[1])/l*u];a?e.lineTo(d[0]/1e3,d[1]/1e3):e.moveTo(d[0]/1e3,d[1]/1e3),e.quadraticCurveTo(i[0]/1e3,i[1]/1e3,f[0]/1e3,f[1]/1e3)}),e.closePath()}side(e,t,n,r={}){let i=new hn;this.path(i,t,r.r??2);for(let e of r.holes??[]){let t=new Er;this.path(t,e,5),i.holes.push(t)}let a=Math.min(r.b??2,n*.45)/1e3,o=new si(i,{depth:n/1e3-2*a,bevelEnabled:a>0,bevelSize:a,bevelThickness:a,bevelOffset:-a,bevelSegments:r.seg??(a>.004?3:1),curveSegments:3});return o.translate(0,0,a-n/2e3),o.rotateY(Math.PI/2),o.translate((r.x??0)/1e3,0,-.125),this.put(o,e)}box(e,t,n,r,i,a,o=0,s=.8){if(s<=.6){let s=new yt(a/1e3,(i-r)/1e3,(n-t)/1e3);return s.translate(o/1e3,(r+i)/2e3,up((t+n)/2)),this.put(s,e)}return this.side(e,[[t,r],[n,r],[n,i],[t,i]],a,{x:o,b:s,r:.6})}front(e,t,n,r,i=[],a=1){let o=new hn;this.path(o,t,2);for(let e of i){let t=new Er;this.path(t,e,3),o.holes.push(t)}let s=a/1e3,c=new si(o,{depth:(r-n)/1e3-2*s,bevelEnabled:a>0,bevelSize:s,bevelThickness:s,bevelOffset:-s,bevelSegments:1,curveSegments:3});return c.translate(0,0,up(r)+s),this.put(c,e)}turn(e,t,n=0,r=0,i=18){let a=new at(t.map(([e,t])=>new I(t/1e3,e/1e3)),i);return a.rotateX(-Math.PI/2),a.translate(r/1e3,n/1e3,-.125),this.put(a,e)}tube(e,t,n,r,i=0,a=0,o=18){return this.turn(e,[[t,.01],[t,r-.6],[t+.6,r],[n-.6,r],[n,r-.6],[n,.01]],i,a,o)}pin(e,t,n,r,i,a=0,o=12){let s=new an(r/1e3,r/1e3,i/1e3,o);return s.rotateZ(Math.PI/2),s.translate(a/1e3,n/1e3,up(t)),this.put(s,e)}post(e,t,n,r,i,a,o=12){let s=new an(a/1e3,a/1e3,(i-r)/1e3,o);return s.translate(n/1e3,(r+i)/2e3,up(t)),this.put(s,e)}ball(e,t,n,r,i){let a=new en(i/1e3,12,8);return a.translate(n/1e3,r/1e3,up(t)),this.put(a,e)}rail(e,t,n,r,i=1){let a=i===-1||i===3?-1:1,o=i>1,s=(t,n,i,s,c)=>o?this.box(e,t,n,-c/2,c/2,s-i,a*(r+(i+s)/2),.5):this.box(e,t,n,Math.min(r+a*i,r+a*s),Math.max(r+a*i,r+a*s),c,0,.5);s(t,n,0,3.4,15.6);for(let e=t+3;e+5.2<=n;e+=10)s(e,e+5.2,3,6.4,21);return this}trigger(e,t,n=-16,r=36,i=26){return this.side(e,[[n,t],[r,t],[r-2,t-i+6],[r-12,t-i,8],[n+14,t-i,10],[n+2,t-i*.5,8]],9,{b:1.2,holes:[[[n+5,t-1.2],[r-4,t-1.2],[r-6,t-i+8],[r-14,t-i+3.4],[n+16,t-i+3.4],[n+6,t-i*.5]]]}),this.side(K,[[2,t+2],[10,t+2],[7,t-7,4],[9,t-17],[5,t-18],[1,t-8,4]],6,{b:1})}grip(e,t,n=0,r=27){this.side(e,[[-58+n,t],[-16+n,t],[-20+n,t-14,8],[-31+n,t-34,8],[-46+n,t-90,5],[-86+n,t-82,7],[-73+n,t-40,14],[-66+n,t-14,6]],r,{b:7.5});for(let e of[-1,1])for(let i=0;i<6;i++)this.side(ep,[[-70+n-i*1.9,t-30-i*8],[-38+n-i*2.8,t-32-i*8],[-38.6+n-i*2.8,t-35-i*8],[-70.6+n-i*1.9,t-33-i*8]],1.4,{b:.3,x:e*(r/2-.2),r:.3});return this}holo(e,t){this.box(wf,e-34,e+36,t,t+9,25,0,1.5),this.side(wf,[[e-34,t+8],[e+6,t+8],[e+6,t+15],[e-8,t+19],[e-34,t+17]],27,{b:2}),this.front(wf,[[-19,t+8],[19,t+8],[19,t+42,7],[-19,t+42,7]],e+4,e+34,[[[-14.5,t+14],[14.5,t+14],[14.5,t+38],[-14.5,t+38]]],.8),this.pin(K,e-18,t+5,5,31);for(let n of[-6,6])this.pin(ep,e-34,t+13,2.6,4,n);return this}tele(e,t,n,r,i){let a=e-n/2,o=e+n/2;this.turn(wf,[[a,17],[a,20.5],[a+8,21.5],[a+n*.16,21],[a+n*.22,15.2],[o-n*.34,15.2],[o-n*.2,r],[o-2,r],[o,r-1],[o,r-3]],t,0,28),this.turn(ep,[[a-14,17.5],[a-14,19.5],[a+7,22.2],[a+7,19]],t,0,28),this.turn(sp,[[a+1,17.2],[a+2,.01]],t,0,24).turn(sp,[[o-7,.01],[o-5,r-2.4]],t,0,24);let s=a+n*.42;this.turn(wf,[[s-15,15],[s-13,18.5],[s+13,18.5],[s+15,15]],t,0,24),this.post(wf,s,0,t+14,t+33,10.5,20).post(K,s,0,t+33,t+35,9,20),this.pin(wf,s,t,10.5,19,24,20);for(let e of[a+n*.27,o-n*.4])this.turn(K,[[e-9,15],[e-9,18.6],[e+9,18.6],[e+9,15]],t,0,24),this.box(K,e-9,e+9,i,t-12,18,0,1),this.pin(ip,e,i+6,3.4,27);return this}hider(e,t,n,r=0,i=5){this.turn(K,[[e,.01],[e,n*.86],[e+6,n],[t-2,n],[t,n-1.4],[t,n*.55],[t-8,n*.5],[t-8,.01]],r);for(let a=0;a<i;a++){let o=a/i*Math.PI*2+.3,s=new yt(.0028,.0012,(t-e)*.52/1e3);s.translate(0,n/1e3,0),s.rotateZ(o),s.translate(0,r/1e3,up(e+(t-e)*.6)),this.put(s,Tf)}return this}done(){let e=de(this.parts,!1),t=e.attributes.normal;for(let e=0;e<t.count;e++)Math.hypot(t.getX(e),t.getY(e),t.getZ(e))>.01||t.setXYZ(e,0,1,0);return e.computeBoundingSphere(),e}},dp=(e,t,n,r=[])=>{let i=new q().side(e,t,n,{b:3});for(let t of r)i.side(e,t,n+1.6,{b:.7,r:1});return i},fp=(e,t,n,r,i,a,o,s=9,c=1.2)=>e.front(t,[[-o/2+s,i,1],[o/2-s,i,1],[o/2,i+s,1],[o/2,a-s,1],[o/2-s,a,1],[-o/2+s,a,1],[-o/2,a-s,1],[-o/2,i+s,1]],n,r,[],c);function pp(e,t,n,r,i,a,o,s=21){e.box(Tf,n+4,r-4,i+5,a-5,o-12),e.side(t,[[n,i,4],[r,i,6],[r,i+8],[n,i+8]],o-4,{b:3}).side(t,[[n,a-7],[r,a-7],[r,a,5],[n,a,3]],o-6,{b:3}),e.box(t,n,n+7,i,a,o).box(t,r-7,r,i,a,o-2);let c=(a-i)*.34;for(let l=n+9;l+12+c<r-3;l+=s)e.side(t,[[l,i+5],[l+12,i+5],[l+12+c,a-5],[l+c,a-5]],o,{b:2.4});return e}var mp=(e,t,n,r,i=0)=>{e.tube(K,t,t+n*11+6,r*.62,i);for(let a=0;a<n;a++)e.turn(K,[[t+3+a*11,r*.5],[t+3+a*11,r-1],[t+4+a*11,r],[t+8+a*11,r],[t+9+a*11,r-1],[t+9+a*11,r*.5]],i);return e},hp=(e,t,n,r,i)=>e.side(ep,[[t,r,4],[t-13,r-5,6],[t-13,n+6,6],[t,n,4]],i,{b:5}),gp=(e,t,n,r,i,a)=>e.side(Tf,[[t,r],[n,r],[n+5,i],[t+5,i]],1.4,{x:a,b:.3}).side(ip,[[t+3,r+2],[n-1,r+2],[n+3,i-2],[t+7,i-2]],1.6,{x:a+.3,b:.4}),_p={ac5(){let e=new q;fp(e,np,-72,130,-31,26,33),gp(e,40,88,-8,9,16.6),e.side(np,[[26,-28],[94,-28],[107,-64,3],[42,-64,3]],28,{b:3}).trigger(np,-30,-18,30,27).grip(Ef,-29,-2,27);for(let[t,n]of[[-56,-16],[4,-18],[112,-14],[112,12]])e.pin(K,t,n,3.4,34.5);e.side(K,[[-44,-14],[-26,-18],[-26,-23],[-44,-20]],38,{b:.8}).rail(wf,-62,122,25),pp(e,Ef,132,322,-25,23,41),e.turn(K,[[128,12],[140,12],[140,9],[400,8.6],[400,7.6],[432,7.6]]).side(K,[[330,-10],[352,-10],[346,12],[336,12]],17,{b:2.4}),mp(e,424,5,12.5),e.side(wf,[[300,24],[316,24],[312,40,2],[305,40,2]],5,{b:1}).box(cp,304.4,305.4,36,39.4,2.4,0,.2),e.side(wf,[[-70,22,5],[-70,-14,4],[-104,-22,8],[-262,-90,8],[-280,-88,5],[-280,18,6],[-262,24,6]],25,{b:5,holes:[[[-116,6],[-256,8],[-256,-66],[-126,-10]]]}),e.side(Ef,[[-112,25],[-244,27],[-244,33,4],[-120,31,4]],24,{b:3}),hp(e,-278,-92,22,33);let t=dp(np,[[44,-50],[92,-50],[134,-178,4],[86,-188,4]],21,[[[62,-98],[110,-98],[112,-104],[64,-104]],[[72,-130],[120,-130],[122,-136],[74,-136]]]);return t.side(ep,[[82,-184],[136,-173],[139,-182],[84,-195]],26,{b:2}),{body:e,mag:t,bolt:new q().side(K,[[70,13],[86,13],[90,20],[74,20]],12,{x:-21,b:1.6}).ball(ep,80,-29,16.5,5.4),throw:.05,dot:new q().holo(32,31.4),scope:new q().tele(32,63,190,22,31.4),muzzle:[486,0],eject:[64,2,18],sight:57,lens:[56,57],l:[228,-30]}},ac7(){let e=new q;e.side(K,[[-84,10,6],[-84,-34,3],[138,-34,3],[138,12,3],[112,26,10],[-52,26,12]],34,{b:5}),e.side(K,[[-60,22],[104,22],[98,30,4],[-50,30,4]],15,{b:3}),gp(e,34,92,-4,12,17);for(let t of[-1,1])e.side(K,[[-74,-12],[22,-12],[16,-20],[-74,-20]],2.4,{x:t*17,b:1});for(let[t,n]of[[-66,-27],[-8,-26],[16,-26],[124,-26],[124,4]])e.pin(ip,t,n,2.8,35.4);e.side(K,[[-44,-2],[-26,-6],[-22,-16],[-40,-12]],39,{b:1}).trigger(K,-33,-18,36,27).side(rp,[[-60,-32,4],[-18,-32,4],[-26,-62,14],[-48,-118,8],[-88,-108,10],[-74,-62,16]],30,{b:9}),e.turn(K,[[136,11],[150,11],[150,9.4],[430,9.4],[430,8.2],[476,8.2]]).tube(K,138,356,9.4,-24),e.side(rp,[[142,12,5],[142,-34,8],[168,-44,10],[192,-36,10],[214,-46,10],[240,-37,10],[262,-46,10],[290,-38,8],[312,-34,8],[318,8,6]],43,{b:12}),e.side(rp,[[146,12,4],[306,11,4],[298,27,8],[156,29,8]],32,{b:9});for(let t=172;t<292;t+=20)e.side(Tf,[[t,15],[t+11,15],[t+15,22],[t+4,22]],33,{b:.5});e.box(K,316,326,-36,14,36,0,1.5).side(K,[[346,-33],[366,-33],[372,10],[350,12]],19,{b:3}),e.side(K,[[420,6],[440,6],[436,24],[424,24]],13,{b:2}).turn(K,[[424,9],[424,11],[436,11],[436,9],[424,9]],34).post(K,430,0,25,34,1.3),e.side(K,[[-44,28],[-18,28],[-22,44,3],[-40,44,3]],21,{b:2,holes:[[[-34,34],[-27,34],[-28,40],[-33,40]]]}),e.turn(K,[[470,9],[474,12],[520,15.5],[530,15.5],[532,14],[532,7],[522,6],[522,.01]]);for(let t=0;t<6;t++){let n=t/6*6.283;e.box(Tf,484,520,Math.sin(n)*13-1.8,Math.sin(n)*13+1.8,3.6,Math.cos(n)*13,.3)}e.side(rp,[[-82,8,6],[-82,-33,5],[-118,-40,14],[-150,-76,16],[-190,-88,12],[-300,-100,8],[-304,10,8],[-240,16,10],[-120,6,20]],37,{b:10,holes:[[[-128,-20],[-196,-26],[-210,-52],[-196,-66],[-166,-60],[-138,-38]]]}),hp(e,-300,-104,12,36);let t=dp(K,[[36,-28],[98,-28],[104,-110,3],[112,-110,3],[118,-194,4],[54,-198,4],[48,-112,3],[40,-112,3]],26,[[[42,-60],[102,-60],[102,-66],[42,-66]],[[52,-140],[114,-140],[115,-146],[52,-146]],[[54,-168],[116,-168],[117,-174],[54,-174]]]);return t.side(K,[[52,-194],[121,-190],[122,-199],[52,-205]],30,{b:1.6}),{body:e,mag:t,bolt:new q().side(K,[[72,13],[86,13],[88,20],[74,20]],16,{x:23,b:1.5}).ball(K,80,34,16.5,6),throw:.07,dot:new q().box(K,-10,66,28,34,20).holo(30,33),scope:new q().box(K,-10,66,28,34,20).tele(24,63,190,21,33),muzzle:[532,0],eject:[66,6,18],sight:59,lens:[54,59],l:[236,-44],r:[-50,-72]}},rf5(){let e=new q;e.side(rp,[[-86,2,6],[-60,-4,8],[150,-8],[420,-8,4],[424,-26,6],[300,-38,14],[150,-44,10],[34,-44,6],[-24,-44,8],[-62,-56,18],[-120,-74,24],[-352,-118,8],[-358,2,8],[-330,12,8],[-190,2,30]],40,{b:12}),fp(e,K,-78,150,-12,25,31),gp(e,40,88,-2,14,15.6),e.rail(K,-40,96,24).box(K,28,100,-56,-40,27,0,2).trigger(K,-42,-18,38,27),e.turn(K,[[148,13],[166,13],[176,10],[560,8.6],[560,7.6],[600,7.6]]),e.side(rp,[[158,0,4],[398,0,4],[392,18,7],[164,22,8]],32,{b:9});for(let t=186;t<380;t+=26)e.side(Tf,[[t,6],[t+14,6],[t+18,14],[t+4,14]],33,{b:.5});for(let t of[398,256])e.side(K,[[t,-36+(t>300?9:-6)],[t+13,-36+(t>300?9:-6)],[t+13,20],[t,20]],42,{b:6});e.side(K,[[528,6],[552,6],[546,30,2],[536,30,2]],7,{b:1.4}).box(cp,535.4,536.4,25,29,2.4,0,.2),e.turn(K,[[592,8],[594,11],[640,11],[642,10],[642,6],[634,5.4],[634,.01]]);for(let t of[-1,1])for(let n of[602,618])e.side(Tf,[[n,-5],[n+9,-5],[n+9,5],[n,5]],2,{x:t*10.4,b:.4,r:3});hp(e,-354,-122,4,36);for(let t of[-1,1])e.pin(ip,-30,-30,4,2,t*20).pin(ip,128,-26,4,2,t*20).pin(ip,-290,-56,5,2,t*18);return{body:e,mag:dp(K,[[34,-48],[94,-48],[98,-118,4],[40,-122,4]],22,[[[44,-66],[88,-66],[90,-108],[48,-110]]]),bolt:new q().pin(K,74,12,4.4,18,22).ball(K,74,32,12,6.4),throw:.055,dot:new q().holo(28,30.4),scope:new q().tele(30,63,210,23,30.4),muzzle:[642,0],eject:[64,6,17],sight:56,lens:[52,56],l:[250,-38],r:[-56,-52]}},dm7(){let e=new q;fp(e,np,-120,176,-34,27,37,10),gp(e,44,104,-6,13,18.6),e.side(np,[[28,-32],[112,-32],[116,-52,3],[30,-52,3]],32,{b:3}).trigger(np,-33,-18,32,27).grip(rp,-32,-4,30),pp(e,np,178,452,-30,25,46,25),e.turn(K,[[176,14],[470,13],[640,11.4],[640,10]],0,0,22),e.box(K,632,698,-13,13,34,0,3);for(let t of[642,660,678])e.box(Tf,t,t+10,-8,8,35.4,0,.4);e.turn(Tf,[[698.6,6.4],[698.8,.01]],0,0,14),e.box(wf,-196,-118,-18,14,24,0,4).side(np,[[-168,26,8],[-168,-40,8],[-196,-70,14],[-316,-98,8],[-330,-96,5],[-330,24,6]],38,{b:8,holes:[[[-206,-6],[-300,-4],[-300,-66],[-224,-46]]]}),e.side(rp,[[-182,30,6],[-310,30,6],[-300,46,8],[-190,46,8]],34,{b:7});for(let t of[-206,-286])e.post(K,t,0,22,34,4.4);hp(e,-328,-100,28,38),e.tele(36,72,320,27,27).side(K,[[-30,26],[104,26],[96,35],[-22,35]],23,{b:2});let t=dp(K,[[36,-44],[106,-44],[111,-122,4],[44,-126,4]],27,[[[46,-60],[98,-60],[102,-112],[54,-114]]]);return t.side(ep,[[42,-122],[114,-118],[115,-128],[42,-133]],31,{b:2}),{body:e,mag:t,bolt:new q().side(K,[[118,14],[134,14],[138,21],[122,21]],12,{x:-23,b:1.6}).ball(ep,128,-31,17.5,6),throw:.05,muzzle:[700,0],eject:[78,4,20],sight:72,l:[316,-34],r:[-54,-80]}},sn8(){let e=new q;e.side(rp,[[392,-4,5],[390,-30,10],[330,-40,14],[150,-52,12],[44,-52,6],[-20,-50,8],[-34,-66,10],[-58,-120,10],[-92,-122,10],[-104,-92,16],[-160,-84,24],[-346,-116,8],[-352,10,10],[-318,18,10],[-196,14,20],[-120,-8,14],[-84,-10,5]],46,{b:12,holes:[[[-84,-28],[-150,-30],[-172,-48],[-152,-62],[-108,-60],[-84,-48]]]}),hp(e,-348,-122,12,42),e.side(rp,[[-196,20],[-322,24],[-316,40,9],[-204,36,9]],32,{b:8}),e.turn(K,[[-92,.01],[-92,14],[-86,18],[196,18],[200,15]],2).side(K,[[-84,-8],[196,-8],[196,5],[-84,5]],33,{b:2}),e.side(Tf,[[58,-2],[140,-2],[146,14],[64,14]],11,{x:13,b:2}).side(K,[[-56,18],[176,18],[168,26],[-46,26]],22,{b:2}),e.turn(K,[[198,16],[250,14.4],[770,10.4],[770,9]],2,0,22),e.turn(K,[[762,10],[764,17],[774,17],[776,12.5],[808,12.5],[810,17],[822,17],[824,15],[824,7.4],[816,6.6],[816,.01]],2,0,22);for(let t of[782,795])for(let n of[-1,1])e.side(Tf,[[t,-4],[t+7,-4],[t+7,8],[t,8]],2,{x:n*11.8,b:.4,r:3});for(let t=176;t<350;t+=29)for(let n of[-1,1])e.side(Tf,[[t,-26],[t+13,-26],[t+19,-15],[t+6,-15]],1.4,{x:n*22.6,b:.3,r:3});e.trigger(K,-49,-14,40,28).tele(44,68,350,29,25),e.side(K,[[330,-38],[366,-32],[366,-44],[330,-50]],32,{b:2});for(let t of[-15,15])e.tube(wf,176,346,4.8,-56,t,12).ball(ep,172,t,-56,8);return{body:e,mag:dp(K,[[62,-48],[150,-48],[152,-88,5],[68,-92,5]],28,[[[72,-60],[142,-60],[143,-66],[72,-66]]]),bolt:new q().turn(ip,[[-132,.01],[-132,9],[-124,12.5],[-94,12.5],[-94,.01]],2).pin(K,-64,-4,5,28,25).pin(K,-70,-16,4.4,14,42).ball(rp,-72,52,-22,10.5),throw:.085,muzzle:[824,2],eject:[102,8,20],sight:68,l:[270,-36],r:[-58,-84]}},sm9(){let e=new q;e.turn(np,[[-104,.01],[-104,17],[-98,20],[150,20],[152,17]],2,0,20).turn(K,[[-112,.01],[-112,14],[-104,14],[-104,17]],2,0,20),e.side(np,[[-92,-8],[118,-8],[112,-32,4],[40,-34],[-84,-34,5]],29,{b:4}),gp(e,44,90,-2,14,19.4),e.trigger(np,-32,-18,32,26).grip(Ef,-31,-4,26),e.turn(K,[[150,15.5],[152,17],[312,17],[316,14],[316,6]],2,0,20).turn(K,[[312,7.2],[346,7.2],[348,6],[342,5],[342,.01]],2);for(let t=0;t<6;t++){let n=t/6*6.283+.26;for(let t=166;t<300;t+=28)e.box(Tf,t,t+17,2+Math.sin(n)*16-2.6,2+Math.sin(n)*16+2.6,5.2,Math.cos(n)*16,.4)}e.side(rp,[[206,-12,4],[246,-12,4],[244,-40,10],[238,-92,12],[212,-92,12],[208,-40,10]],27,{b:11}),e.side(K,[[296,18],[312,18],[308,36,2],[301,36,2]],6,{b:1.2}).side(K,[[-78,21],[-52,21],[-56,34,3],[-74,34,3]],18,{b:2}).rail(K,-34,60,20.6);for(let t of[6,-26])for(let n of[-12])e.tube(K,-286,-100,3.8,t,n,10).tube(K,-286,-100,3.8,t,-n,10);e.side(K,[[-280,12,4],[-292,10,4],[-292,-60,6],[-280,-62,4]],34,{b:3.5});let t=dp(K,[[62,-26],[100,-26],[106,-186,3],[68,-190,3]],20,[[[70,-52],[94,-52],[98,-170],[76,-172]]]);return t.side(K,[[66,-186],[109,-182],[110,-190],[66,-196]],24,{b:1.4}),{body:e,mag:t,bolt:new q().pin(K,118,16,4,20,-20).ball(ep,118,-31,16,5.6),throw:.05,dot:new q().holo(14,27),scope:new q().tele(14,58,170,20,27),muzzle:[348,2],eject:[70,6,20],sight:53,lens:[38,53],l:[226,-60]}},sl9(){let e=new q;e.side(Ef,[[-262,28,8],[-268,-46,10],[-240,-64,10],[-170,-56,8],[-110,-48,8],[-84,-40,8],[100,-34,8],[150,-22,8],[156,18,6],[130,30,8]],43,{b:9});for(let t of[-1,1]){e.side(Tf,[[-250,-14,4],[-196,-14,4],[-186,6,4],[-250,6,4]],1.6,{x:t*21,b:.5});for(let n=24;n<130;n+=21)e.side(np,[[n,-16],[n+11,-16],[n+19,8],[n+8,8]],1.8,{x:t*21.2,b:.6})}e.side(Tf,[[-150,0],[-98,0],[-92,15],[-146,15]],1.6,{x:21.2,b:.4}),e.trigger(Ef,-36,-20,34,28).grip(Ef,-36,0,28),e.side(Ef,[[88,-32,6],[128,-28,6],[112,-76,12],[84,-80,12]],30,{b:11}),e.side(np,[[-92,27],[-72,27],[-52,52],[66,52],[86,27],[106,27],[78,64,8],[-66,64,8]],20,{b:3}).rail(wf,-48,60,63),e.turn(K,[[154,10],[186,10],[186,7.6],[204,7.6]]),mp(e,196,3,12),hp(e,-262,-62,26,42);let t=dp(ap,[[-150,-40],[-108,-40],[-114,-214,4],[-158,-210,4]],24,[[[-152,-74],[-110,-74],[-110,-79],[-152,-79]],[[-154,-120],[-112,-120],[-112,-125],[-154,-125]],[[-156,-166],[-113,-166],[-113,-171],[-156,-171]]]);return t.side(ep,[[-162,-206],[-110,-211],[-110,-221],[-162,-216]],28,{b:2}),{body:e,mag:t,bolt:new q().side(K,[[100,26],[114,26],[112,36,3],[102,36,3]],15,{b:2}),throw:.045,dot:new q().holo(4,69.4),scope:new q().tele(4,100,160,20,69.4),muzzle:[235,0],eject:[-122,6,22],sight:95,lens:[28,95],l:[102,-52]}},sg12(){let e=new q;e.side(K,[[-70,14,10],[-70,-30,5],[60,-33],[140,-33,4],[146,22,5],[-36,27,12]],34,{b:7}),gp(e,46,122,-10,13,16.6);for(let[t,n]of[[-36,-22],[40,-24]])e.pin(ip,t,n,3,35);e.turn(K,[[142,15],[160,14],[560,11.6],[560,13],[572,13],[574,11],[574,9.2],[568,9],[568,.01]],8,0,22),e.turn(K,[[142,13],[470,13],[470,15.4],[500,15.4],[506,12],[506,.01]],-21,0,22),e.side(K,[[462,-38],[480,-38],[484,22],[466,22]],15,{b:3}).side(K,[[548,18],[562,18],[558,31,2],[552,31,2]],5,{b:1}).ball(op,555,0,32,3),e.side(K,[[-30,27],[130,24],[130,29],[-30,32]],11,{b:1}).box(K,-28,-14,30,38,17).box(Tf,-29,-13,33,39,5),e.trigger(K,-32,-20,40,30),e.side(rp,[[-66,10,6],[-68,-28,6],[-108,-48,16],[-134,-72,14],[-176,-72,20],[-330,-108,8],[-338,2,10],[-316,10,8],[-160,0,30]],40,{b:12}),hp(e,-334,-112,4,37);let t=new q().turn(rp,[[222,13],[222,20],[232,26],[256,26],[262,22],[276,22],[282,26],[306,26],[312,22],[326,22],[332,26],[352,26],[362,20],[362,13]],-21,0,22);for(let e of[-11,11])t.side(ip,[[112,-22],[226,-22],[226,-16],[112,-16]],2.4,{x:e,b:.5});return{body:e,pump:t,muzzle:[574,8],eject:[84,4,20],sight:35,l:[292,-42],r:[-84,-40]}},pt9(){let e=new q;e.side(np,[[-88,-14,5],[118,-14,2],[112,-30,4],[58,-33,6],[42,-34],[37,-58,8],[26,-64,6],[-4,-64,10],[-14,-44,6],[-22,-48,6],[-40,-124,5],[-88,-118,6],[-74,-56,16],[-98,-30,8]],27,{b:5,holes:[[[-8,-36],[35,-36],[31,-56],[23,-59.6],[-1,-59.6],[-8,-48]]]});for(let t of[-1,1])e.side(rp,[[-78,-44,6],[-30,-46,5],[-46,-116,4],[-82,-112,4],[-70,-66,12]],5,{x:t*13.4,b:2}).pin(op,-58,-80,3,2,t*16.2);e.side(K,[[2,-34],[10,-34],[6,-44,4],[9,-55],[4,-55],[0,-44,4]],7,{b:1}).side(K,[[-98,-12],[-86,-12],[-90,10,3],[-104,14,3],[-106,6,2]],8,{b:1.5}),e.tube(K,40,128,6.4,0).turn(Tf,[[124,.01],[128.6,4.6]],0,0,14);let t=new q().side(K,[[-92,-13],[122,-13,2],[116,13,4],[-86,13,4]],27,{b:4});for(let e of[-1,1]){for(let n=-80;n<-44;n+=7)t.side(Tf,[[n,-9],[n+3,-9],[n+9,8],[n+6,8]],1.2,{x:e*13.4,b:.2,r:.3});for(let n=62;n<104;n+=13)t.side(Tf,[[n,-6],[n+5,-6],[n+9,5],[n+4,5]],1.2,{x:e*13.4,b:.2,r:1})}return t.side(Tf,[[-2,-1],[36,-1],[40,11],[2,11]],9,{x:9.6,b:1.5}).side(K,[[-80,12],[-66,12],[-68,21],[-78,21]],18,{b:1}).box(Tf,-81,-65,17,22,4).side(K,[[100,12],[108,12],[106,20],[102,20]],4,{b:.8}).box(cp,99.4,100.6,16,19,2.2,0,.2),{body:e,mag:new q().side(K,[[-82,-56],[-36,-56],[-46,-122],[-86,-116]],18,{b:2}).side(ep,[[-40,-122],[-90,-116],[-92,-126],[-42,-133]],26,{b:2.5}),bolt:t,throw:.036,muzzle:[129,0],eject:[18,10,12],sight:22,l:[-28,-70],r:[-48,-72]}},lm5(){let e=new q;fp(e,np,-96,176,-36,30,40,10),gp(e,50,104,-8,10,20),e.side(np,[[24,-34],[102,-34],[106,-58,3],[28,-58,3]],36,{b:3}).trigger(np,-35,-18,28,27).grip(Ef,-34,-4,29);for(let[t,n]of[[-78,-20],[-78,14],[150,-22],[150,16]])e.pin(K,t,n,4,41.4);e.rail(wf,-84,60,29),e.turn(K,[[174,17],[190,17],[190,13.4],[520,12.4],[520,10.6],[566,10.6]],0,0,22),pp(e,np,178,380,-30,18,48,24),e.tube(K,380,470,7,-21).side(K,[[456,-28],[484,-28],[478,14],[462,14]],22,{b:3}),mp(e,556,5,15),e.side(K,[[430,10],[446,10],[442,34,2],[433,34,2]],6,{b:1.2}),e.pin(K,146,30,4,34,-14).tube(rp,96,176,9.4,38,-34,14).side(K,[[140,20],[152,20],[152,42],[140,42]],5,{x:-27,b:1.4});for(let t of[-13,13])e.tube(wf,250,452,5,-42,t,12).side(ep,[[236,-36,4],[256,-36,4],[256,-52,5],[236,-52,5]],13,{x:t,b:4});e.box(K,440,462,-50,-28,38,0,3),e.side(np,[[-94,26,6],[-94,-34,5],[-126,-46,12],[-276,-94,8],[-298,-92,5],[-298,24,6]],36,{b:7,holes:[[[-140,2],[-272,4],[-272,-62],[-150,-28]]]}),hp(e,-296,-98,28,40);let t=new q().pin(np,66,-114,62,58,0,28).pin(K,66,-114,50,61,0,28).pin(np,66,-114,40,63,0,28).pin(K,66,-114,9,66,0,14).side(np,[[38,-46],[94,-46],[98,-74],[34,-74]],27,{b:2});for(let e=0;e<8;e++)t.pin(Tf,66+Math.cos(e*.785)*28,-114+Math.sin(e*.785)*28,4.6,64.4,0,8);return{body:e,mag:t,bolt:new q().side(K,[[108,-4],[124,-4],[128,5],[112,5]],13,{x:26,b:1.6}).ball(ep,118,35,.5,6.4),throw:.06,dot:new q().holo(-12,35.4),scope:new q().tele(-10,67,190,22,35.4),muzzle:[617,0],eject:[76,0,22],sight:61,lens:[12,61],l:[286,-40]}},hm7(){let e=new q;e.side(np,[[-110,36,6],[-110,-40,6],[150,-40,4],[190,-30,6],[190,36,6]],54,{b:5}),e.side(K,[[-60,34],[150,34],[140,50,6],[-50,50,6]],44,{b:5});for(let[t,n]of[[-94,-26],[-94,22],[170,-16],[170,24],[40,-30]])e.pin(ip,t,n,4.6,56);e.side(Tf,[[36,-6],[112,-6],[116,14],[40,14]],1.6,{x:27,b:.4}).trigger(K,-39,-20,34,30).grip(rp,-38,-2,32),e.turn(K,[[188,22],[196,25],[470,25],[476,21],[476,13]],0,0,24);for(let t=0;t<8;t++){let n=t/8*6.283;for(let r=214;r<456;r+=34)e.pin(Tf,r+t%2*17,Math.sin(n)*24,6,6,Math.cos(n)*24,10)}e.turn(K,[[470,13],[610,12],[610,17],[618,21],[660,25],[666,23],[666,9],[656,8],[656,.01]],0,0,22),e.side(K,[[440,24],[458,24],[454,48,2],[444,48,2]],8,{b:1.4}).side(K,[[-44,50],[-22,50],[-26,68,3],[-40,68,3]],26,{b:2,holes:[[[-37,56],[-28,56],[-29,63],[-36,63]]]}),e.tube(rp,60,150,11,50,-44,14);for(let t of[66,138])e.box(K,t,t+9,43,51,30,-30,1.4);for(let t of[-1,1])e.tube(wf,236,470,7,-48,t*19,12).side(ep,[[218,-38,5],[246,-38,5],[246,-60,6],[218,-60,6]],18,{x:t*19,b:5});e.box(K,452,480,-58,-20,52,0,4),e.box(K,-196,-108,-16,18,28,0,4).side(rp,[[-190,24,8],[-190,-40,10],[-226,-70,14],[-312,-92,8],[-316,22,8]],42,{b:11}),hp(e,-312,-96,26,44);let t=new q().box(tp,0,132,-140,-44,78,-42,3).box(tp,-3,135,-56,-46,82,-42,2).side(K,[[56,-140],[76,-140],[76,-40],[56,-40]],3,{x:-83,b:.6});for(let e=0;e<7;e++)t.tube(op,30,92,5.4,-40+e*5.2,-46+e*3.4-e*e*.3,8).turn(K,[[92,4],[104,2.6],[112,.4]],-40+e*5.2,-46+e*3.4-e*e*.3,8);return{body:e,mag:t,bolt:new q().pin(K,128,4,5.4,26,36).ball(ep,128,52,4,8),throw:.08,dot:new q().holo(16,50),scope:new q().tele(16,82,190,23,50),muzzle:[668,0],eject:[78,2,28],sight:76,lens:[40,76],l:[330,-44],r:[-54,-86]}}},vp=new Map;function yp(e){let t=vp.get(e);if(t)return t;let n=_p[e](),r=(e,t,n=0)=>new H(n/1e3,t/1e3,up(e)),i=(e,t)=>[t,e[1]/1e3,up(e[0])],a={body:n.body.done(),mag:n.mag?.done()??null,bolt:n.bolt?.done()??null,pump:n.pump?.done()??null,dot:n.dot?.done()??null,scope:n.scope?.done()??null,boltThrow:n.throw??.04,muzzle:r(n.muzzle[0],n.muzzle[1]),eject:r(n.eject[0],n.eject[1],n.eject[2]),sight:n.sight/1e3,lens:n.lens?r(n.lens[0],n.lens[1]):null,l:i(n.l,-.02),r:i(n.r??[-50,-78],.008)};return vp.set(e,a),a}var bp={value:0};function xp(e){bp.value=e??performance.now()*.001}var Sp={none:0,flame:1,volt:2,cyber:3,void:4,dragon:5},Cp=e=>{let t=new Tt(e);return[t.r,t.g,t.b]};function wp(e){let t=f[e];if(!t||t.style===`none`)return null;let n=Sp[t.style],r=t.style===`volt`?4.4:t.style===`flame`?2.6:t.style===`dragon`?2.2:1.9,i=t.style===`dragon`?1.55:t.style===`volt`?1.45:1.3;return{style:t.style,styleId:n,c1:Cp(t.c),c2:Cp(t.c2),rim:i,speed:r}}var Tp=`
  if (uAura1.w > 0.01) {
    vec3 aN = normalize(vNormal);
    vec3 aV = normalize(vViewPosition);
    float aFr = pow(1.0 - abs(dot(aN, aV)), 2.15);
    float aSt = uAura2.w;
    float aT = uAuraT;
    float aWave = 0.0;
    float aCore = 0.0;
    if (aSt < 1.5) {
      // flame: roaring solar fire crawling up & forward
      float f1 = sin(vOp.z * 26.0 - aT * 5.2 + sin(vOp.y * 42.0 - aT * 3.8) * 1.4);
      float f2 = sin(vOp.y * 65.0 - aT * 6.5 + vOp.x * 34.0) * 0.5;
      aWave = smoothstep(0.05, 0.85, f1 * 0.65 + f2 * 0.35 + 0.35);
      aCore = smoothstep(0.55, 0.98, f1 * 0.5 + 0.5);
    } else if (aSt < 2.5) {
      // volt: rapid crackling lightning arcs snapping down barrel
      float v1 = sin(vOp.z * 48.0 - aT * 11.0 + sin(vOp.y * 90.0 + aT * 16.0) * 1.8);
      float v2 = abs(sin(vOp.z * 22.0 + vOp.y * 55.0 - aT * 14.0));
      float bolt = 1.0 - smoothstep(0.02, 0.16, abs(v1));
      float pulse = 0.65 + 0.35 * sin(aT * 19.0 + vOp.z * 9.0);
      aWave = clamp(bolt * 1.15 + smoothstep(0.75, 0.98, v2) * 0.45, 0.0, 1.0) * pulse;
      aCore = bolt;
    } else if (aSt < 3.5) {
      // cyber: crisp holographic scan pulse + digital energy lattice
      float scan = exp(-pow(fract(vOp.z * 1.65 - aT * 0.85) - 0.5, 2.0) * 48.0);
      vec2 dg = abs(fract(vOp.zy * 38.0 + vec2(0.0, aT * 0.8)) - 0.5);
      float grid = 1.0 - smoothstep(0.03, 0.09, min(dg.x, dg.y));
      aWave = clamp(scan * 0.95 + grid * 0.45, 0.0, 1.0);
      aCore = scan;
    } else if (aSt < 4.5) {
      // void: swirling dark-plasma helix with electric magenta streaks
      float ang = atan(vOp.y, vOp.x + 1e-4);
      float hel = sin(vOp.z * 22.0 + ang * 2.0 - aT * 4.2);
      float wv = sin(vOp.z * 44.0 - vOp.y * 36.0 + aT * 5.0) * 0.4;
      aWave = smoothstep(0.10, 0.92, hel * 0.65 + wv * 0.35 + 0.32);
      aCore = smoothstep(0.68, 0.98, hel * 0.5 + 0.5);
    } else {
      // dragon: twin regal golden dragon-fire helices & blazing imperial crown rim
      float ang = atan(vOp.y, vOp.x + 1e-4);
      float h1 = sin(vOp.z * 20.0 + ang * 2.0 - aT * 4.4);
      float h2 = sin(vOp.z * 32.0 - ang * 3.0 - aT * 3.1);
      float rib = smoothstep(0.32, 0.92, max(h1, h2 * 0.85));
      float sheen = 0.78 + 0.22 * sin(aT * 3.4 - vOp.z * 8.0);
      aWave = rib * sheen;
      aCore = smoothstep(0.70, 0.98, h1 * 0.5 + 0.5);
    }
    vec3 aCol = mix(uAura1.rgb, uAura2.rgb, aCore * 0.72 + aFr * 0.28);
    totalEmissiveRadiance += aCol * uAura1.w * (aFr * (0.85 + 0.75 * aWave) + aWave * 0.42);
  }
`,Ep=`gl_Position.z = gl_Position.w * (-0.9995 + 0.004 * clamp(-mvPosition.z, 0.0, 1.5));`,em=class{constructor(e=!1){this.shallow=e,this.group=new Tn,this.gunId=null,this.auraIdx=0;let t=e?Ep:``;this.shroudMat=new yn({uniforms:{uTime:bp,uC1:{value:new Tt(0xffaa14)},uC2:{value:new Tt(0xfff4aa)},uStyle:{value:1},uExpand:{value:e?.0042:.0068}},vertexShader:`
        uniform float uTime, uStyle, uExpand;
        varying vec3 vNorm, vView, vOp;
        void main() {
          vOp = position;
          float w = sin(position.z * 24.0 - uTime * 5.2 + position.y * 30.0) * 0.35
                  + cos(position.x * 40.0 + uTime * 4.0) * 0.2;
          float puff = uExpand * (0.85 + 0.38 * w);
          vec3 p = position + normalize(normal) * puff;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          vNorm = normalize(normalMatrix * normal);
          vView = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          ${t}
        }
      `,fragmentShader:`
        uniform float uTime, uStyle;
        uniform vec3 uC1, uC2;
        varying vec3 vNorm, vView, vOp;
        void main() {
          float nv = abs(dot(normalize(vNorm), normalize(vView)));
          float rim = pow(1.0 - nv, 2.35);
          float energy = 0.0;
          if (uStyle < 1.5) {
            float f = sin(vOp.z * 26.0 - uTime * 5.5 + sin(vOp.y * 45.0 - uTime * 4.0) * 1.4);
            energy = smoothstep(-0.15, 0.92, f);
          } else if (uStyle < 2.5) {
            float b = 1.0 - smoothstep(0.02, 0.24, abs(sin(vOp.z * 44.0 - uTime * 11.5 + sin(vOp.y * 80.0 + uTime * 14.0))));
            energy = b * (0.7 + 0.3 * sin(uTime * 21.0));
          } else if (uStyle < 3.5) {
            float s = exp(-pow(fract(vOp.z * 1.7 - uTime * 0.9) - 0.5, 2.0) * 32.0);
            float g = 0.35 + 0.65 * abs(sin(vOp.z * 52.0 - uTime * 3.0));
            energy = clamp(s + g * 0.4, 0.0, 1.0);
          } else if (uStyle < 4.5) {
            float ang = atan(vOp.y, vOp.x + 1e-4);
            energy = smoothstep(-0.1, 0.92, sin(vOp.z * 22.0 + ang * 2.0 - uTime * 4.4));
          } else {
            float ang = atan(vOp.y, vOp.x + 1e-4);
            float d1 = sin(vOp.z * 20.0 + ang * 2.0 - uTime * 4.6);
            float d2 = sin(vOp.z * 30.0 - ang * 3.0 - uTime * 3.2);
            energy = smoothstep(-0.05, 0.95, max(d1, d2));
          }
          float alpha = rim * (0.24 + 0.58 * energy);
          if (alpha < 0.02) discard;
          vec3 col = mix(uC1, uC2, clamp(energy * 0.65 + rim * 0.35, 0.0, 1.0));
          gl_FragColor = vec4(col * (1.25 + 0.7 * energy), alpha);
        }
      `,transparent:!0,blending:2,depthWrite:!1,side:0}),this.shroud=new F(new O,this.shroudMat),this.shroud.frustumCulled=!1,this.shroud.renderOrder=e?28:6,this.group.add(this.shroud);let n=new Float32Array(160),r=new Float32Array(120);for(let e=0;e<40;e++){let t=t=>{let n=Math.sin((e+1)*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};n[e*4]=t(1),n[e*4+1]=t(2)*Math.PI*2,n[e*4+2]=.65+t(3)*.95,n[e*4+3]=t(4),r[e*3+2]=-.1}this.sparkGeo=new O,this.sparkGeo.setAttribute(`position`,new nt(r,3)),this.sparkGeo.setAttribute(`aSeed`,new nt(n,4)),this.sparkMat=new yn({uniforms:{uTime:bp,uC1:{value:new Tt(0xffaa14)},uC2:{value:new Tt(0xfff4aa)},uStyle:{value:1},uSpan:{value:new N(-.55,.25,.02,.045)},uSize:{value:e?15:20}},vertexShader:`
        attribute vec4 aSeed;
        uniform float uTime, uStyle, uSize;
        uniform vec4 uSpan;
        varying float vLife;
        varying float vMix;
        void main() {
          float life = fract(aSeed.w + uTime * 0.58 * aSeed.z);
          vLife = life;
          vMix = aSeed.x;
          float z = mix(uSpan.x, uSpan.y, aSeed.x);
          float ang = aSeed.y + uTime * (uStyle > 3.5 ? 2.6 : uStyle > 1.5 && uStyle < 2.5 ? 4.5 : 1.5) * (aSeed.z > 1.1 ? 1.0 : -1.0);
          float rad = uSpan.w * (0.65 + 0.55 * sin(life * 3.14159));
          vec3 p = vec3(cos(ang) * rad, uSpan.z + sin(ang) * rad * 0.85, z);
          if (uStyle < 1.5 || uStyle > 4.5) {
            // Flame & Dragon: rising ember wisps drifting upwards & curling gently
            p.y += life * (uStyle > 4.5 ? 0.13 : 0.11);
            p.x += sin(life * 6.28 + aSeed.y) * 0.022;
          } else if (uStyle < 2.5) {
            // Volt: snappy crackling arcs popping outward around rails
            float snap = floor(uTime * 14.0 + aSeed.w * 20.0);
            float jx = fract(sin(snap * 91.7 + aSeed.y) * 43758.5) - 0.5;
            float jy = fract(sin(snap * 47.3 + aSeed.x * 13.0) * 43758.5) - 0.5;
            p.x += jx * 0.055;
            p.y += jy * 0.055;
          } else if (uStyle < 3.5) {
            // Cyber: crisp rising digital motes
            p.y += life * 0.10;
          } else {
            // Void: orbiting dual-helix spiral along barrel
            p.z += (life - 0.5) * 0.14;
            float hr = rad * (1.25 - 0.4 * life);
            p.x = cos(ang + z * 8.0) * hr;
            p.y = uSpan.z + sin(ang + z * 8.0) * hr;
          }
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          ${t}
          float fade = sin(life * 3.14159);
          gl_PointSize = clamp((uSize * (0.55 + 0.75 * fade)) / max(0.35, -mvPosition.z), 2.0, 26.0);
        }
      `,fragmentShader:`
        uniform vec3 uC1, uC2;
        uniform float uStyle;
        varying float vLife, vMix;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = uStyle > 2.5 && uStyle < 3.5 ? (abs(c.x) + abs(c.y)) * 1.45 : length(c) * 2.0;
          if (d > 1.0) discard;
          float core = pow(1.0 - d, 2.2);
          float alpha = core * sin(vLife * 3.14159) * 0.95;
          vec3 col = mix(uC1, uC2, clamp(core * 0.8 + vMix * 0.25, 0.0, 1.0));
          gl_FragColor = vec4(col * 2.1, alpha);
        }
      `,transparent:!0,blending:2,depthWrite:!1}),this.sparks=new vn(this.sparkGeo,this.sparkMat),this.sparks.frustumCulled=!1,this.sparks.renderOrder=e?29:7,this.group.add(this.sparks),this.group.visible=!1}setAura(e){this.auraIdx=e;let t=wp(e);t?(this.shroudMat.uniforms.uC1.value.setRGB(...t.c1),this.shroudMat.uniforms.uC2.value.setRGB(...t.c2),this.shroudMat.uniforms.uStyle.value=t.styleId,this.sparkMat.uniforms.uC1.value.setRGB(...t.c1),this.sparkMat.uniforms.uC2.value.setRGB(...t.c2),this.sparkMat.uniforms.uStyle.value=t.styleId,this.group.visible=!!this.gunId):this.group.visible=!1}setGun(e,t){if(e===this.gunId&&(!t||this.shroud.geometry===t))return;if(this.gunId=e,!e||!t){this.group.visible=!1;return}this.shroud.geometry=t,t.boundingBox||t.computeBoundingBox();let n=t.boundingBox,r=(n.min.y+n.max.y)*.5,i=Math.max(.032,Math.min(.075,(n.max.y-n.min.y)*.34));this.sparkMat.uniforms.uSpan.value.set(n.min.z+.02,n.max.z-.02,r,i),this.group.visible=this.auraIdx>0}dispose(){this.shroudMat.dispose(),this.sparkGeo.dispose(),this.sparkMat.dispose(),this.group.removeFromParent()}},tm=new Map,nm=Object.fromEntries(ld.map(e=>[e,{get l(){return yp(e).l},get r(){return yp(e).r}}]));function rm(e){let t=e.attributes.normal;for(let e=0;e<t.count;e++)Math.hypot(t.getX(e),t.getY(e),t.getZ(e))>.01||t.setXYZ(e,0,1,0)}var im=.17;function am(e,t,n){let r=[],i=(e,t,n,i,a,o,s,c=0)=>{c&&e.rotateX(c),e.translate(t,n,i);let l=e.index?e.toNonIndexed():e,u=l.attributes.position.count,d=new O;d.setAttribute(`position`,l.attributes.position),d.setAttribute(`normal`,l.attributes.normal),d.setAttribute(`color`,new nt(new Float32Array(u*3).map((e,t)=>a[t%3]),3)),d.setAttribute(`aPbr`,new nt(new Float32Array(u*2).map((e,t)=>t%2?s:o),2)),r.push(d)},a=Math.PI/2,o=[.018,.019,.021],s=e===`sn8`||e===`dm7`?1.2:e===`sm9`||e===`sl9`?.86:1,c=n.z+.03;if(t&xd.supp){i(new an(.0185*s,.0185*s,im,20),0,n.y,c-im/2,o,.62,.35,a);for(let e of[.012,.03,.158])i(new an(.0198*s,.0198*s,.007,20),0,n.y,c-e,[.03,.031,.034],.45,.6,a);i(new an(.0085,.0085,.004,14),0,n.y,c-im-.001,[.002,.002,.002],1,0,a)}if(t&xd.comp){i(new an(.0155*s,.0155*s,.068,16),0,n.y,c-.034,[.045,.047,.05],.4,.8,a);for(let e of[.016,.034,.052])i(new yt(.0325*s,.012,.008),0,n.y,c-e,[.004,.004,.004],.9,0)}if(t&xd.grip){let[,t,n]=nm[e].l;i(new yt(.026,.014,.06),0,t+.016,n+.075,o,.6,.3),i(new an(.0145,.0165,.078,14),0,t-.028,n+.075,[.026,.027,.028],.85,.05,.12),i(new an(.0175,.0175,.008,14),0,t-.068,n+.07,o,.7,.1,.12)}if(!r.length)return null;let l=de(r,!1);return rm(l),l}function om(e,t,n){return n.copy(yp(e).muzzle),t&xd.supp&&(n.z-=.14),n}var sm=new Map;function cm(e,t){let n=`${e}:${t&~xd.emag}`,r=sm.get(n);return r===void 0&&sm.set(n,r=am(e,t,yp(e).muzzle)),r}function lm(e){let t=tm.get(e);return t||tm.set(e,t=function(e){let t=yp(e),n=de([t.body,t.mag,t.bolt,t.pump,t.dot].filter(Boolean),!1);return n.computeBoundingSphere(),n}(e)),t}function um(){return new yr({vertexColors:!0,roughness:.5,metalness:.5})}var dm={police_blue:{c:[.022,.056,.165],r:.34,m:.68,s:[.085,.16,.32],pat:0},desert_tan:{c:[.26,.19,.115],r:.64,m:.12,s:[.16,.12,.072],pat:1},tiger_camo:{c:[.39,.15,.024],r:.54,m:.14,s:[.011,.01,.01],pat:1},arctic_wolf:{c:[.58,.61,.64],r:.48,m:.16,s:[.15,.18,.22],pat:2},crimson_carbon:{c:[.17,.01,.014],r:.28,m:.42,s:[.022,.02,.024],pat:3},emerald_cyber:{c:[.008,.1,.058],r:.3,m:.68,s:[.03,.32,.16],g:[.04,.55,.28],pat:4},gold_engraved:{c:[.58,.38,.095],r:.26,m:.96,s:[.18,.11,.03],pat:5},dragon_obsidian:{c:[.026,.008,.015],r:.22,m:.86,s:[.32,.14,.02],g:[.55,.18,.02],pat:6},bone:{c:[.52,.46,.34],r:.58,m:.04,s:[.1,.075,.048],pat:5},toxic:{c:[.011,.017,.01],r:.32,m:.58,s:[.05,.18,.01],g:[.18,.95,.06],pat:7},ember:{c:[.013,.008,.007],r:.46,m:.48,s:[.18,.032,.006],g:[1.55,.28,.03],pat:7},candy:{c:[.74,.69,.6],r:.24,m:.06,s:[.44,.008,.006],pat:8}},fm=`
  float gPat = uSkinP.z;
  float gMask = 0.0;
  gVein = 0.0;
  float gRoughDelta = 0.0;
  if (gPat < 0.5) {
    // brushed metallic steel with subtle directional sheen
    float br = sin(vOp.z * 210.0 + sin(vOp.y * 45.0) * 1.4) * 0.5 + 0.5;
    float edge = smoothstep(0.65, 0.98, abs(sin(vOp.y * 55.0 + vOp.x * 32.0)));
    gMask = mix(br * 0.22, 0.48, edge);
    gRoughDelta = (br - 0.5) * 0.08;
  } else if (gPat < 1.5) {
    // organic camo / tiger stripes
    float w1 = sin(vOp.z * 58.0 + sin(vOp.y * 34.0) * 2.1 + vOp.x * 22.0);
    float w2 = sin(vOp.z * 112.0 - vOp.y * 48.0 + vOp.x * 16.0) * 0.35;
    gMask = smoothstep(0.18, 0.34, w1 + w2);
  } else if (gPat < 2.5) {
    // geometric arctic splinter camo
    vec2 sp = vOp.zy * 24.0 + vOp.x * 11.0;
    float p1 = fract(dot(sp, vec2(0.75, 0.42)));
    float p2 = fract(dot(sp, vec2(-0.55, 0.88)));
    gMask = step(0.62, p1) * 0.65 + step(0.74, p2) * 0.35;
    gMask = clamp(gMask, 0.0, 1.0);
  } else if (gPat < 3.5) {
    // diagonal carbon fiber twill weave
    vec2 cw = vOp.zy * 160.0 + vec2(vOp.x * 95.0, -vOp.x * 65.0);
    float d1 = sin(cw.x + cw.y) * 0.5 + 0.5;
    float d2 = sin(cw.x - cw.y) * 0.5 + 0.5;
    gMask = mix(d1, 1.0 - d2, step(0.5, fract((cw.x - cw.y) * 0.16)));
    gRoughDelta = (gMask - 0.5) * 0.16;
  } else if (gPat < 4.5) {
    // cyber hex / circuit trace grid with subtle emerald glow
    vec2 cg = vOp.zy * 52.0 + vOp.x * 26.0;
    vec2 cf = abs(fract(cg) - 0.5);
    float hexLine = 1.0 - smoothstep(0.03, 0.085, abs(max(cf.x, cf.y * 0.866 + cf.x * 0.5) - 0.36));
    float node = 1.0 - smoothstep(0.04, 0.09, length(cf - vec2(0.0, 0.0)));
    gMask = clamp(hexLine * 0.85 + node * 0.7, 0.0, 1.0);
    gVein = gMask * 0.55;
    gRoughDelta = -gMask * 0.12;
  } else if (gPat < 5.5) {
    // ornate engraved filigree / carved bone scrollwork
    float f1 = sin(vOp.z * 85.0 + sin(vOp.y * 62.0) * 1.8) * cos(vOp.y * 74.0 - sin(vOp.z * 48.0) * 1.4);
    float f2 = sin(vOp.z * 145.0 - vOp.y * 110.0 + vOp.x * 75.0) * 0.35;
    float groove = 1.0 - smoothstep(0.05, 0.16, abs(f1 + f2));
    gMask = groove;
    gRoughDelta = groove * 0.28 - (1.0 - groove) * 0.06;
  } else if (gPat < 6.5) {
    // overlapping dragon scales with crisp molten amber seams
    vec2 sc = vec2(vOp.z * 56.0, vOp.y * 70.0 + vOp.x * 24.0);
    float row = floor(sc.y);
    sc.x += mod(row, 2.0) * 0.5;
    vec2 sf = fract(sc) - vec2(0.5, 0.22);
    float sd = length(sf * vec2(1.0, 1.25));
    float seam = smoothstep(0.41, 0.495, sd);
    gMask = seam;
    gVein = smoothstep(0.44, 0.515, sd) * 0.72;
    gRoughDelta = -seam * 0.08 + (1.0 - seam) * 0.06;
  } else if (gPat < 7.5) {
    // branching glowing veins (toxic / ember)
    float w = sin(vOp.z * 62.0 + sin(vOp.y * 34.0) * 1.9 + vOp.x * 20.0);
    float b = abs(w * 0.6 + sin(vOp.z * 117.0 - vOp.y * 71.0) * 0.4);
    gVein = 1.0 - smoothstep(0.03, 0.14, b);
    gMask = gVein;
  } else {
    // candy cane diagonal spiral stripes
    gMask = smoothstep(-0.08, 0.08, sin((vOp.z + vOp.y * 0.85) * 88.0) + 0.35);
  }
  vec3 gSk = mix(uSkin.rgb, uSkin2.rgb, gMask * uSkin2.w);
`;function pm(e,t=`standard`,n=0){let r=dm[t],i=wp(n),a=e.onBeforeCompile;e.onBeforeCompile=(t,n)=>{a.call(e,t,n),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 aPbr; varying vec2 vPbr; varying vec3 vOp;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vPbr = aPbr; vOp = position;`),t.uniforms.uSkin={value:new N(...r?.c??[0,0,0],+!!r)},t.uniforms.uSkin2={value:new N(...r?.s??[0,0,0],+!!r?.s)},t.uniforms.uGlow={value:new H(...r?.g??[0,0,0])},t.uniforms.uSkinP={value:new H(r?.r??.5,r?.m??.5,r?.pat??0)},t.uniforms.uAura1={value:new N(...i?.c1??[0,0,0],i?.rim??0)},t.uniforms.uAura2={value:new N(...i?.c2??[0,0,0],i?.styleId??0)},t.uniforms.uAuraT=bp,t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vPbr; varying vec3 vOp; uniform vec4 uSkin, uSkin2, uAura1, uAura2; uniform vec3 uSkinP; uniform vec3 uGlow; uniform float uAuraT; float gPaint, gVein, gRoughDelta;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        gPaint = uSkin.w * step(0.34, vPbr.x) * step(max(vColor.r, vColor.g), 0.27);
        ${fm}
        diffuseColor.rgb = mix(diffuseColor.rgb, gSk, gPaint);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlow * gVein * gPaint;
        ${Tp}`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = clamp(mix(vPbr.x, uSkinP.x + gRoughDelta, gPaint), 0.14, 1.0);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = mix(vPbr.y * 0.85, uSkinP.y, gPaint);`)},e.customProgramCacheKey=()=>`br-gun5`}var mm=vt.clamp,hm=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],J=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],gm=[.52,.17,.03],_m=[.045,.16,.19],vm=[.29,.21,.1],ym=[.022,.023,.025],bm=[.12,.05,.02],xm=[.37,.29,.1],Sm=[.36,.2,.075],Cm=[.11,.118,.125],wm=[.17,.065,.025],Tm=[.62,.62,.62],Em=[.6,.62,.5],eh=(e,t,n,r,i,a,o,s=0,c=0)=>{let l=e*t>.012?new yt(e,t,n,3,3,2):new yt(e,t,n),u=l.attributes.position,d=new Float32Array(u.count*3);for(let n=0;n<u.count;n++){let r=u.getX(n)/(e/2),i=u.getY(n)/(t/2);u.setX(n,u.getX(n)*(1-.05*i*i)),u.setZ(n,u.getZ(n)*(1-.18*r*r*i*i)),d.set(J(o,.78+.22*(i*.5+.5)),n*3)}return l.setAttribute(`color`,new nt(d,3)),s&&l.rotateX(s),c&&l.rotateZ(c),l.translate(r,i,a),l.computeVertexNormals(),l},th=(e,t)=>{let n=e.attributes.position,r=new Float32Array(n.count*3);for(let e=0;e<n.count;e++)r.set(t(n.getX(e),n.getY(e),n.getZ(e)),e*3);return e.setAttribute(`color`,new nt(r,3)),e},nh=(e,t,n,r,i=7)=>{let a=new an(n,n,e.distanceTo(t),i,1);return a.applyQuaternion(new mn().setFromUnitVectors(new H(0,1,0),t.clone().sub(e).normalize())),a.translate((e.x+t.x)/2,(e.y+t.y)/2,(e.z+t.z)/2),th(a,()=>r)},rh=(e,t,n)=>new H(e,t,n);function ih(e){let t=de(e.map(e=>e.index?e.toNonIndexed():e).map(e=>{for(let t of Object.keys(e.attributes))[`position`,`color`,`normal`].includes(t)||e.deleteAttribute(t);return e}),!1);return t.computeBoundingSphere(),t}function ah(e,t,n,r,i=!1){let a=[],o=[],s=[];for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)a.push(...n(t,i)),o.push(...r(t,i));for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,a=[r,r+e+1,r+1,r+1,r+e+1,r+e+2];s.push(...i?a.reverse():a)}let c=new O;return c.setAttribute(`position`,new lt(a,3)),c.setAttribute(`color`,new lt(o,3)),c.setIndex(s),c.computeVertexNormals(),c}var oh=.182,sh=.138;function ch(e,t){let n=e=>(t,n)=>{let r=t/28*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=1/(Math.abs(i)**2.5+Math.abs(a)**2.5)**.4,s=Math.abs(i)**2.2,c=-.18+(.185-.17*s+.18)*(n/9),l=e?-.012:0,u=1-.1*Math.max(0,c/.185)*(1-s);return[i*o*(oh+l)*u,c,a*o*(sh+l)]},r=n=>(r,i)=>J(t&&(i===3||i===4)?t:e,n*(.8+i/9*.2)*(i===0||i===9?.65:1)),i=[ah(28,9,n(!1),r(1)),ah(28,9,n(!0),r(.4),!0)];for(let t of[-.105,.105])i.push(eh(.055,.02,.15,t,.2,.055,J(e,.8),.42),eh(.055,.02,.15,t,.2,-.062,J(e,.8),-.42));return i}function lh(e){let t=.15000000000000002,n=-.165;if(e===1||e===0){let r=e?gm:Tm,i=ch(r,e?Em:J(Tm,1.35));for(let e of[-.082,.082])i.push(eh(.1,.09,.02,e,-.105,t,J(r,.86)),eh(.104,.03,.024,e,-.062,.15200000000000002,J(r,.72))),i.push(eh(.085,.07,.016,e,.055,.138,J(r,.88)),eh(.09,.022,.02,e,.092,.138,J(r,.72)));return i.push(eh(.008,.34,.008,0,0,t,ym)),i.push(eh(.009,.06,.009,.06,.085,.15400000000000003,e?[.02,.09,.4]:ym),eh(.009,.06,.009,.074,.083,.15400000000000003,e?[.4,.3,.03]:ym)),i.push(eh(.022,.13,.012,-.148,-.1,.085,e?[.45,.34,.05]:J(Tm,.7)),eh(.27,.27,.035,0,0,n,J(r,.92)),eh(.2,.06,.008,0,-.01,-.185,e?Em:J(Tm,1.35))),ih(i)}if(e===2){let e=ch([.05,.055,.045]);for(let[t,r]of[[.15600000000000003,1],[n,-1]]){for(let n=0;n<9;n++){let i=(n-4)*.031,a=.3-Math.abs(n-4)*.012,o=Math.abs(n-4)**2*.0016,s=hm(xm,[.3,.27,.12],n*7%4/4);e.push(nh(rh(i,-.02-a/2,t-r*o),rh(i,-.02+a/2,t-r*o),.0165,s,8));for(let a of[-.1,.03])e.push(th(new an(.0185,.0185,.009,8).translate(i,a+n*5%3*.018,t-r*o),()=>J(s,.6)))}for(let n of[-.125,-.02,.085])e.push(eh(.285,.014,.008,0,n,t+r*.016,[.24,.17,.09]),eh(.285,.006,.01,0,n+.001,t+r*.017,[.1,.07,.035]))}return ih(e)}let r=ch(ym);for(let[e,t]of[[.15400000000000003,1],[-.153,-1]]){for(let n=0;n<5;n++){let i=-.14+n*.066,a=[.27,.3,.31,.3,.24][n];r.push(ah(10,2,(n,r)=>{let o=n/10-.5;return[o*a*t,i-.036+r*.036,e+t*(.02-o*o*.13+(r===1?.004:0))]},(e,t)=>hm(J(Cm,.8+t/2*.3),wm,mm((e*13+n*7+t*5)%9/9-.55,0,.45)),t>0)),r.push(eh(a*.94,.006,.02,0,i-.036,e+t*.006,J(Cm,.5)));for(let n of[-.36,.36])r.push(th(new an(.009,.009,.01,6).rotateX(Math.PI/2).translate(a*n,i,e+t*.012),()=>[.24,.245,.25]))}for(let n of[-.06,.06])r.push(eh(.026,.33,.006,n,-.01,e+t*.024,bm))}return ih(r)}function uh(e,t){let[n,r,i,a]=t.r??[.14,.146,.158,.166],o=t.N??36,s=t.M??9,c=e=>(c,l)=>{let u=c/o*Math.PI*2,d=Math.sin(u),f=Math.abs(Math.cos(u))**3,p=Math.acos(mm(t.low(d,f)/r,-.95,.95))*(l/s),m=Math.sin(p),h=(t.rib?.(u)??0)*m;return[Math.cos(u)*m*(n-e+h),Math.cos(p)*(r-e+h*.4),d*m*((d>0?i:a)-e+h)]},l=(t,n)=>e(t/o*Math.PI*2,n/s);return o<20?[ah(o,s,c(0),l,!0)]:[ah(o,s,c(0),l,!0),ah(o,s,c(.01),()=>ym)]}var dh=e=>[-1,1].flatMap(t=>[[.055,.07],[-.07,.035]].map(([n,r])=>nh(rh(t*.118,.01,n),rh(t*.05,-.12,r),.0045,e,5)));function fh(e,t){let[n,r]=t===1?[16,4]:[8,2],i=(e,t,r,i,a)=>ah(n,1,(e,o)=>{let s=e/n*Math.PI*2,c=Math.sin(s);return[Math.cos(s)*(i+r(c)*o),t-r(c)*o*.22,c*(a+r(c)*o)]},()=>e,!0);if(e===1)return ih([...uh((e,t)=>Math.abs(Math.cos(e)*Math.sin(t*1.9))<.1?[.55,.45,.4]:[.42,.045,.03],{r:[.147,.152,.163,.172],low:(e,t)=>(e>0?.035*e:.1*e)*(1-t)-.075*t,N:n,M:r}),i([.3,.032,.022],.047,e=>.062*Math.max(0,e),.139,.155)]);if(e===3)return ih(uh((e,t)=>hm(J(Cm,.9+.25*(1-t)),wm,mm(Math.sin(e*5+t*7)*.4,0,.4)),{r:[.15,.158,.168,.176],low:(e,t)=>(e>0?.02*e:.085*e)*(1-t)-.05*t,N:n,M:r}));let a=e?[.62,.36,.025]:[.8,.8,.8];return ih([...uh((e,t)=>J(a,.86+.14*(1-t)),{r:[.142,.158,.16,.166],low:()=>.022,N:n,M:r}),i(J(a,.9),.024,e=>.018+.05*Math.max(0,e)**1.6,.139,.16)])}function ph(e){if(e===1){let e=uh(()=>[.42,.045,.03],{r:[.147,.152,.163,.172],low:(e,t)=>(e>0?.035*e:.1*e)*(1-t)-.075*t});e.push(ah(4,18,(e,t)=>{let n=-1.75+t/18*3.05,r=(e/4-.5)*.044,i=Math.sqrt(1-(r/.147)**2)+.009;return[r,Math.cos(n)*.152*i,Math.sin(n)*(n>0?.163:.172)*i]},()=>[.62,.6,.55]));let t=e=>(t,n)=>{let r=t/14,i=.42+r*(Math.PI-.84),a=.062*Math.sin(r*Math.PI)**.55*(n/3);return[Math.cos(i)*(.141+a*.7),.047-e-a*.22-n/3*.004*(1-Math.sin(i)),Math.sin(i)*(.156+a)]};e.push(ah(14,3,t(0),()=>[.3,.032,.022],!0),ah(14,3,t(.005),()=>[.05,.02,.018]));for(let t of[-1,1])e.push(th(new an(.016,.016,.012,10).rotateZ(Math.PI/2).translate(t*.139,.045,.062),()=>[.3,.3,.3]));return ih([...e,...dh(ym)])}if(e===2||e===0){let t=e?[.62,.36,.025]:[.8,.8,.8],n=uh((e,n)=>J(t,.86+.14*(1-n)),{r:[.142,.158,.16,.166],low:()=>.022,rib:e=>0*e});for(let e of[-.034,0,.034])n.push(ah(2,14,(t,n)=>{let r=-1.3+n/14*2.6,i=e+(t-1)*.0095,a=Math.sqrt(1-(i/.142)**2),o=t===1?.0065*Math.min(1,7*(1-Math.abs(n/7-1))):-.001;return[i,Math.cos(r)*(.158*a+o),Math.sin(r)*((r>0?.16:.166)*a+o)]},()=>J(t,1.05)));return n.push(ah(36,2,(e,t)=>{let n=e/36*Math.PI*2,r=Math.sin(n),i=(.018+.05*Math.max(0,r)**1.6)*(t/2);return[Math.cos(n)*(.139+i),.024-i*.22,r*((r>0?.157:.163)+i)]},()=>J(t,.9),!0),ah(36,1,(e,t)=>{let n=e/36*Math.PI*2,r=Math.sin(n),i=(.018+.05*Math.max(0,r)**1.6)*t;return[Math.cos(n)*(.137+i),.019-i*.22,r*((r>0?.155:.161)+i)]},()=>J(t,.4))),ih([...n,...dh(ym)])}let t=uh((e,t)=>hm(J(Cm,.85+.25*(1-t)),wm,mm(Math.sin(e*5+t*7)*.4+(t>.85?.25:0),0,.5)),{r:[.15,.158,.168,.176],low:(e,t)=>(e>0?.02*e:.085*e)*(1-t)-.05*t,N:8,M:3});t[0]=(()=>{let e=t[0].toNonIndexed();return e.computeVertexNormals(),e})();for(let e=0;e<8;e++){let n=e/8*Math.PI*2,r=Math.sin(n);for(let e=0;e<5;e++){let i=.12+e/5*1.25,a=.12+(e+1)/5*1.25,o=e=>rh(Math.cos(n)*Math.sin(e)*.15,Math.cos(e)*.158,r*Math.sin(e)*(r>0?.168:.176));t.push(nh(o(i),o(a),.0036,[.2,.205,.21],5))}}t.push(eh(.17,.05,.008,0,.055,.166,J(Cm,1.2),-.3));for(let e of[-.07,.07])t.push(th(new an(.008,.008,.01,6).rotateX(Math.PI/2-.3).translate(e,.055,.172),()=>[.26,.265,.27]));return ih([...t,...dh(bm)])}var mh=(e,t,n,r,i,a,o,s=.09,c=0)=>{let l=Math.min(e,t)>.12?new yt(e,t,n,6,6,3):new yt(e,t,n,2,2,1),u=l.attributes.position,d=new Float32Array(u.count*3);for(let l=0;l<u.count;l++){let f=u.getX(l)/(e/2),p=u.getY(l)/(t/2),m=u.getZ(l)/(n/2),h=(1-s*(f*f*p*p+p*p*m*m+f*f*m*m))*(1+c*(1-p)*.5-c*.4),g=1+.025*Math.sin(p*9+f*3)*(1-p*p);u.setXYZ(l,u.getX(l)*h*g+r,u.getY(l)*(1-s*f*f*.4)+i,u.getZ(l)*h*g+a),d.set(J(o,.72+.28*(p*.5+.5)),l*3)}return l.setAttribute(`color`,new nt(d,3)),l.computeVertexNormals(),l};function hh(e,t=!0){if(e===1)return ih([mh(.34,.3,.13,0,-.06,0,vm,.13,.22),mh(.33,.15,.02,0,.02,-.072,J(vm,.9),.05),...[[.3,.03,.03],[.55,.45,.25],[.04,.07,.2],[.55,.45,.25],[.3,.03,.03]].map((e,t)=>mh(.332,.014,.012,0,.055-t*.0155,-.08,e,0)),...t?[nh(rh(-.15,.08,.01),rh(.12,.34,.05),.011,J(vm,.7)),nh(rh(.12,.34,.05),rh(.17,.06,.02),.011,J(vm,.7))]:[]]);if(e===2||e===0){let t=e?_m:Tm,n=e?bm:J(Tm,.4);return ih([mh(.31,.42,.17,0,0,0,t,.1),mh(.33,.15,.19,0,.17,-.004,J(t,.86),.12),mh(.2,.17,.07,0,-.1,-.108,J(t,.9),.08),mh(.21,.05,.08,0,-.022,-.11,J(t,.72),.05),...[-.082,.082].flatMap(e=>[mh(.024,.26,.012,e,.07,-.1,n,0),mh(.036,.022,.018,e,-.05,-.104,[.4,.29,.1],0)]),nh(rh(-.05,.25,.03),rh(.05,.25,.03),.01,n)])}let n=[],r=e=>.125+.05*((e+.24)/.5),i=(e,t)=>{let n=e/40*Math.PI*2,i=-.24+t/22*.5,a=r(i)+.0045*(((e>>1)+t)%2?1:-1);return[Math.cos(n)*a*1.08,i,Math.sin(n)*a*.8]};n.push(ah(40,22,i,(e,t)=>J(hm(Sm,[.24,.12,.045],(e*3+t*5)%7/9),((e>>1)+t)%2?1.06:.55)),ah(40,4,(e,t)=>{let[n,,r]=i(e,0);return[n*.92,-.24+t/4*.5,r*.92]},()=>J(Sm,.25),!0));for(let[e,t]of[[.262,.013],[0,.007],[-.24,.011]])n.push(th(new P(r(e)+.004,t,6,32).rotateX(Math.PI/2).scale(1.08,1,.8).translate(0,e,0),()=>J(Sm,.7)));for(let e of[-.09,.09])n.push(nh(rh(e,.24,.125),rh(e*1.3,-.1,.13),.011,bm));return n.push(mh(.27,.1,.2,0,.24,0,[.3,.05,.05],.3)),ih(n)}var gh=36,_h=-.27,vh=10,yh=.04,bh=.045,xh=5,Sh=.02,Ch=18,wh=class{constructor(e){this.T=e,this.rows=new Map,this.cols=new Map,this.round=[],this.over=[],this.flat=[];let t=e.pos.length/3;this.only=e.bones.flatMap((e,t)=>/^(Hips|Spine.*|Neck|Head|.*Shoulder|LeftArm|RightArm|LeftForeArm|RightForeArm|LeftUpLeg|RightUpLeg)$/.test(e)?[t]:[]),this.shoulders=this.only.flatMap((t,n)=>/Shoulder|Arm/.test(e.bones[t])?[n]:[]);let n=new Int8Array(e.bones.length).fill(-1);this.only.forEach((e,t)=>n[e]=t),this.to=n,this.bones=this.only.length,this.p=new Float32Array(e.pos.length);for(let n=0;n<t;n++)this.p[n*3]=-e.pos[n*3],this.p[n*3+1]=e.pos[n*3+1]-e.origin[0],this.p[n*3+2]=-(e.pos[n*3+2]-e.origin[1]);let r=new Set(e.bones.map((e,t)=>/Arm|Hand|Leg|Foot|Toe/.test(e)?t:-1));this.arm=t=>{let n=0;for(let i=0;i<4;i++)r.has(e.si[t*4+i])&&(n+=e.sw[t*4+i]);return n/255};let i=(e,t,n,r)=>{for(let i=Math.floor(t/.02);i<=Math.floor(n/.02);i++)(e.get(i)??e.set(i,[]).get(i)).push(r)};for(let t=0;t<e.tri.length;t+=3){let n=[e.tri[t],e.tri[t+1],e.tri[t+2]],r=n.map(e=>this.p[e*3+1]),a=n.map(e=>this.p[e*3]),[o,s]=[Math.min(...r),Math.max(...r)];s<-.3||o>.3||n.some(e=>this.arm(e)>.55)||(i(this.rows,o,s,t),i(this.cols,Math.min(...a),Math.max(...a),t))}let a=(e,t,n,r,i)=>{let a=Array.from({length:e},(e,r)=>Array.from({length:t},(e,t)=>n(r,t)));for(let n=0;n<6;n++)for(let n=0;n<e;n++)for(let i=0;i<t;i++)if(!a[n][i]){let t=[[n-1,i],[n+1,i],[n,i-1],[n,i+1]].map(([t,n])=>(r?a[(t+e)%e]:a[t])?.[n]).find(Boolean);t&&(a[n][i]={r:t.r,w:t.w})}let o=a.map(e=>e.map(e=>e??{r:i,w:this.none()})),s=t=>t.map((n,i)=>n.map((n,a)=>{let o=t[i][a]*2,s=2;for(let[n,c]of[[i-1,a],[i+1,a],[i,a-1],[i,a+1]]){let i=(r?t[(n+e)%e]:t[n])?.[c];i!==void 0&&(o+=i,s++)}return o/s})),c=s(s(s(o.map(e=>e.map(e=>e.r)))).map((e,t)=>e.map((e,n)=>Math.max(e,o[t][n].r))));return o.map((e,t)=>e.map((e,n)=>({r:Math.max(c[t][n],e.r),w:e.w})))};this.round=a(gh,vh,(e,t)=>{let n=e/gh*Math.PI*2,r=_h+t*yh;return this.ray(0,r,0,Math.cos(n),0,Math.sin(n),this.rows.get(Math.floor(r/.02)))},!0,.15),this.over=[1,-1].map(e=>a(xh,19,(t,n)=>{let r=e*(bh+t*Sh),i=n/Ch*Math.PI;return this.ray(r,0,0,0,Math.sin(i),Math.cos(i),this.cols.get(Math.floor(r/.02)))},!1,.13)),this.flat=[1,-1].map(e=>a(17,vh,(t,n)=>{let r=(t-8)*.02,i=_h+n*yh;return this.ray(r,i,0,0,0,e,this.rows.get(Math.floor(i/.02)))},!1,.1))}near(e){let{p:t,T:n}=this,r=[];for(let i=0;i<e.length;i+=3){let a=[e[i],e[i+1],e[i+2]];a.every(e=>t[e*3+1]<ng)||a.some(e=>t[e*3+1]>.3||t[e*3+1]<-.6)||a.every(e=>this.arm(e)>.7||Math.abs(t[e*3])>.24)||r.push(a.map(e=>{let r=Array(this.bones).fill(0);for(let t=0;t<4;t++){let i=this.to[n.si[e*4+t]];i>=0&&(r[i]+=n.sw[e*4+t]/255)}return[t[e*3],t[e*3+1],t[e*3+2],-n.nrm[e*4],n.nrm[e*4+1],-n.nrm[e*4+2],this.arm(e),...r]}))}return r}none(){let e=new Float32Array(this.bones);return e[this.to[this.T.bones.indexOf(`Spine2`)]]=1,e}ray(e,t,n,r,i,a,o){if(!o)return null;let{p:s,T:c}=this,l=[];for(let u=0;u<o.length;u++){let d=o[u],f=c.tri[d]*3,p=c.tri[d+1]*3,m=c.tri[d+2]*3;if((s[f]-e)*r+(s[f+1]-t)*i+(s[f+2]-n)*a<0&&(s[p]-e)*r+(s[p+1]-t)*i+(s[p+2]-n)*a<0&&(s[m]-e)*r+(s[m+1]-t)*i+(s[m+2]-n)*a<0)continue;let h=s[p]-s[f],g=s[p+1]-s[f+1],_=s[p+2]-s[f+2],v=s[m]-s[f],y=s[m+1]-s[f+1],b=s[m+2]-s[f+2],x=i*b-a*y,S=a*v-r*b,C=r*y-i*v,w=h*x+g*S+_*C;if(Math.abs(w)<1e-10)continue;let T=e-s[f],E=t-s[f+1],D=n-s[f+2],O=(T*x+E*S+D*C)/w;if(O<0||O>1)continue;let k=E*_-D*g,A=D*h-T*_,j=T*g-E*h,M=(r*k+i*A+a*j)/w;if(M<0||O+M>1)continue;let N=(v*k+y*A+b*j)/w;N>.05&&N<.32&&l.push([N,d,O,M])}if(!l.length)return null;let u=Math.min(...l.map(e=>e[0])),[d,f,p,m]=l.filter(e=>e[0]<u+.04).reduce((e,t)=>t[0]>e[0]?t:e),h=new Float32Array(this.bones);return[1-p-m,p,m].forEach((e,t)=>{let n=c.tri[f+t]*4;for(let t=0;t<4;t++){let r=this.to[c.si[n+t]];r>=0&&(h[r]+=e*c.sw[n+t]/255)}}),{r:d,w:h}}mixDots(e,t,n,r){let i=e.length,a=mm(n,0,e[0].length-1.001),o=r?(t%i+i)%i:mm(t,0,i-1.001),s=Math.floor(o),c=Math.floor(a),[l,u]=[o-s,a-c],d=new Float32Array(this.bones),f=0;for(let[t,n]of[[e[s][c],(1-l)*(1-u)],[e[(s+1)%i][c],l*(1-u)],[e[s][c+1],(1-l)*u],[e[(s+1)%i][c+1],l*u]]){f+=t.r*n;for(let e=0;e<d.length;e++)d[e]+=t.w[e]*n}return{r:f,w:d}}at(e,t,n){let r=this.mixDots(this.round,e/(Math.PI*2)*gh,(t-_h)/yh,!0);return[Math.cos(e)*(r.r+n),t,Math.sin(e)*(r.r+n),r.w]}up(e,t,n){let r=this.mixDots(this.over[e>0?0:1],(Math.abs(e)-bh)/Sh,t/Math.PI*Ch,!1);return[e,Math.sin(t)*(r.r+n),Math.cos(t)*(r.r+n),r.w]}face(e,t,n,r,i){let a=this.flat[n>0?0:1],o=e/.02+8,s=this.mixDots(a,o,(t-_h)/yh,!1);if(i){let e=0;for(let t=0;t<9;t++)e=Math.max(e,this.mixDots(a,o,t,!1).r);s.r+=(e-s.r)*i}for(let e of this.shoulders)s.w[e]*=.2;return[e,t,n*(s.r+r),s.w]}},Th=class{constructor(e,t){this.T=e,this.only=t,this.pos=[],this.col=[],this.si=[],this.sw=[],this.ix=[]}dot(e,t){this.pos.push(-e[0],e[1]+this.T.origin[0],-e[2]+this.T.origin[1]),this.col.push(...t);let n=e[3],r=[0,0,0,0],i=[0,0,0,0];for(let e=0;e<n.length;e++){let t=n[e],a=e;for(let e=0;e<4&&t>0;e++)t>r[e]&&([r[e],t,i[e],a]=[t,r[e],a,i[e]])}let a=r[0]+r[1]+r[2]+r[3]||1,o=255;for(let e=3;e>0;e--)o-=r[e]=Math.round(r[e]/a*255);r[0]=o;for(let e=0;e<4;e++)this.si.push(this.only[i[e]]),this.sw.push(r[e]);return this.pos.length/3-1}net(e,t,n=!1){for(let r=0;r+1<e.length;r++){let i=e[r].length;for(let a=0;a<(t?i:i-1);a++){let[t,o,s,c]=[e[r][a],e[r][(a+1)%i],e[r+1][(a+1)%i],e[r+1][a]];this.ix.push(...n?[t,o,s,t,s,c]:[t,s,o,t,c,s])}}}part(e,t,n,r,i=0){let a=e.attributes.position,o=e.attributes.color,s=this.pos.length/3;for(let e=0;e<a.count;e++)this.dot(t.face(a.getX(e),a.getY(e),n,r+a.getZ(e),i),[o.getX(e),o.getY(e),o.getZ(e)]);let c=e.index?e.index.count:a.count;for(let t=0;t<c;t+=3){let r=[0,1,2].map(n=>s+(e.index?e.index.getX(t+n):t+n));this.ix.push(...n>0?r:r.reverse())}}done(){let e=new O;return e.setAttribute(`position`,new lt(this.pos,3)),e.setAttribute(`color`,new lt(this.col,3)),e.setAttribute(`skinIndex`,new ie(this.si,4)),e.setAttribute(`skinWeight`,new ie(this.sw,4,!0)),e.setIndex(this.ix),e.computeVertexNormals(),e.boundingSphere=new ui(new H(0,1.3,0),1),e}};function Eh(e,t,n,r,i,a){let o=a===1?.012:.018,s=e=>.72-e[6],c=e=>.2-Math.abs(e[0]),l=(r,i,...o)=>{for(let l of t.near(n.far[a])){let t=l;for(let e of[s,c,...o]){let n=[];for(let r=0;r<t.length;r++){let i=t[r],a=t[(r+1)%t.length],[o,s]=[e(i),e(a)];o>=0&&n.push(i),o>=0!=s>=0&&n.push(i.map((e,t)=>e+(a[t]-e)*(o/(o-s))))}t=n}if(t.length<3)continue;let n=t.map(t=>{let n=Math.hypot(t[3],t[4],t[5])||1,a=r+.022*mm(t[5]/n,0,1);return e.dot([t[0]+t[3]/n*a,t[1]+t[4]/n*a,t[2]+t[5]/n*a,Float32Array.from(t.slice(7))],i)});for(let t=2;t<n.length;t++)e.ix.push(n[0],n[t-1],n[t])}},u=e=>t=>t[1]-e,d=e=>t=>e-t[1],f=(e,t=1)=>n=>n[0]*t-e,p=(e,t=1)=>n=>e-n[0]*t,m=-.015;if(r>=0){let e=r<2,t=J(r===0?Tm:r===1?gm:r===2?[.05,.055,.045]:ym,.92);if(e)l(o,t,u(ng),d(-.128)),l(o,r?Em:J(Tm,1.35),u(-.128),d(-.09)),l(o,t,u(-.09),d(m));else{l(o,r===2?J(xm,.8):J(Cm,.95),u(ng),d(m),f(-.125),p(.125));for(let e of[1,-1])l(o,t,u(ng),d(m),f(.125,e))}for(let e of[1,-1])l(o,t,u(m),d(.17),f(.05,e),p(.124,e))}if(i>=0){let e=i===1?J(vm,.8):i===0?J(Tm,.4):bm,t=o+(r>=0?.009:0),n=e=>e[0]*.66-e[1]*.75+.01;if(i===1)l(t,e,e=>.024-n(e),e=>n(e)+.024,u(ng),d(.17));else for(let n of[1,-1])l(t,e,u(-.05),d(.17),f(.066,n),p(.1,n))}}var eg=(e,t,n,r,i,a,o)=>{let s=new an(r,r,n-t,a,o).translate(e,(t+n)/2,0),c=new Float32Array(s.attributes.position.count*3);for(let t=0;t<c.length/3;t++)c.set(J(i,.86+.14*Math.sin(s.attributes.position.getY(t)*60+e*90)),t*3);return s.setAttribute(`color`,new nt(c,3)),s},tg=e=>{let t=Math.abs(Math.cos(e))**2.4,n=Math.exp(-((Math.cos(e)/.3)**2));return Math.sin(e)>0?.062-.105*t-.055*n:.078-.121*t},ng=-.252;function rg(e,t,n){let r=n<2,i=n===0?Tm:n===1?gm:n===2?[.05,.055,.045]:ym,a=n?Em:J(Tm,1.35),o=.0165,s=[];s.push([-.248,J(i,.35),.001],[ng,J(i,.72),o],[-.19,i,o],[-.128,i,o]),r&&s.push([-.128,a,o],[-.09,a,o],[-.09,i,o]);for(let e of[.25,.5,.75,1])s.push([null,e===1?J(i,.72):i,e]);s.push([null,J(i,.35),2]),e.net(s.map(([n,r,i])=>Array.from({length:36},(a,s)=>{let c=(s+.5)/36*Math.PI*2,l=tg(c),u=n??(i===2?l-.004:-.09+(l+.09)*i),d=n===null?i===2?.001:o:i;return e.dot(t.at(c,u,d),r)})),!0);for(let n of[1,-1])e.net([-1.02,-1,0,1,1.02].map(r=>Array.from({length:15},(a,o)=>{let s=.24+o/14*(Math.PI-.5),c=Math.abs(r)>1,l=n*(.087+r*.031);return e.dot(t.up(l,s,c?0:.018000000000000002),J(i,c?.35:r?.74:.95))})),!1,n>0);let c=(n,r,i=0)=>e.part(n,t,r,o,i);if(r){for(let e of[-.078,.078])c(eh(.092,.084,.02,e,-.2,0,J(i,.86)),1),c(eh(.096,.024,.023,e,-.162,0,J(i,.7)),1),c(eh(.074,.056,.012,e,-.042,0,J(i,.88)),1),c(eh(.078,.017,.016,e,-.012,0,J(i,.7)),1);c(eg(0,-.242,.004,.0042,ym,5,6),1),c(eg(.062,-.03,.022,.0042,n?[.02,.09,.4]:ym,6,1),1,0),c(eg(.075,-.03,.018,.0042,n?[.4,.3,.03]:ym,6,1),1,0),c(eh(.02,.1,.018,-.128,-.185,0,n?[.45,.34,.05]:J(Tm,.7)),1),c(eh(.21,.19,.022,0,-.07,0,J(i,.9)),-1),c(eh(.17,.034,.008,0,-.005,.0125,a),-1)}else for(let e of[1,-1])if(n===2){for(let t=0;t<9;t++){let n=t/8-.5,r=.045-Math.abs(n)*.05-(e>0?Math.exp(-((n/.12)**2))*.03:-.012);c(eg(n*.25,-.238+Math.abs(n)*.03,r,.0155,hm(xm,[.3,.27,.12],t*7%4/4),8,5),e,.5);for(let r of[-.185,-.11,-.035])c(eg(n*.25,r+t*5%3*.018,r+t*5%3*.018+.008,.0178,J(xm,.55),8,1),e,.5)}for(let t of[-.2,-.105,-.008])c(eh(.275,.013,.012,0,t,.0155,[.24,.17,.09]),e,.5)}else{for(let t=0;t<5;t++){let n=-.212+t*.0575,r=[.24,.27,.28,.26,.19][t];c(eh(r,.054,.01,0,n,.006+t%2*.004,hm(Cm,wm,t*7%5/14),.1*e),e,.4);for(let t of[-.38,.38])c(eg(r*t,n-.006,n+.006,.008,[.24,.245,.25],6,1),e,.4)}for(let t of[-.06,.06])c(eh(.024,.29,.006,t,-.095,.016,bm),e,.4)}}function ig(e,t,n,r){let i=n===1?J(vm,.8):n===0?J(Tm,.4):bm,a=n===1?.021:.017,o=[[-1.02,-.007,.4],[-1,0,.8],[0,.002,1],[1,0,.8],[1.02,-.007,.4]],s=e=>J(i,e);for(let i of n===1?[1]:[1,-1]){e.net(o.map(([n,o,c])=>Array.from({length:13},(l,u)=>e.dot(t.up(i*(.082+n*a),.16+u/12*(Math.PI-.5),r+o),s(c)))),!1,i>0);let[c,l]=n===1?[Math.PI/2-.6,Math.PI+.75]:[Math.PI/2-i*.6,Math.PI/2-i*2.55],[u,d]=n===1?[.035,-.17]:[.03,-.17],f=n===1?.8:.45;e.net(o.map(([i,o,p])=>Array.from({length:17},(m,h)=>{let g=h/16,_=n===1?g:g**.8,v=c+(l-c)*g;return e.dot(t.at(v-Math.sign(l-c)*i*a*f*4*(1-g),u+(d-u)*_+i*a*(.35+.65*g),r+o),s(p))})),!1,l<c)}}var ag=new Map,og=(e,t)=>ag.get(t)??ag.set(t,new wh(e())).get(t),sg=new Map;function cg(e,t){let n=sg.get(t);if(!n){let r=og(e,t),i=e().origin,[,,a]=r.face(0,.06,-1,0,0),[,,o]=r.face(0,-.16,-1,0,0);sg.set(t,n=[i[0]-.045,i[1]-Math.min(a,o,r.face(0,-.05,-1,0,0)[2]),Math.atan2(a-o,.22)*.6])}return n}var lg=new Map,ug=0;function dg(e,t,n,r,i,a=!1){let o=`${t},${n},${r},${i}`,s=lg.get(o);if(s!==void 0)return s;if(n<0&&r<0)return null;if(!a&&performance.now()<ug)return;let c=e(),l=og(e,t),u=new Th(c,l.only);i?Eh(u,l,c,n,r,i):(n>=0&&rg(u,l,n),r>=0&&ig(u,l,r,n>=0?.0255:.007));let d=u.done();return lg.set(o,d),ug=performance.now()+30,d}var fg=(e,t)=>new I(e,t);function pg(e,t,n,r,i){let a=e.index?e.toNonIndexed():e;i&&a.applyMatrix4(i);let o=a.attributes.position.count,s=new O;return s.setAttribute(`position`,a.attributes.position),s.setAttribute(`normal`,a.attributes.normal),s.setAttribute(`color`,new nt(new Float32Array(o*3).map((e,n)=>t[n%3]),3)),s.setAttribute(`aPbr`,new nt(new Float32Array(o*2).map((e,t)=>t%2?r:n),2)),s}var mg=(e,t,n,r=0,i=0,a=0,o=1)=>new xt().compose(new H(e,t,n),new mn().setFromEuler(new ci(r,i,a)),new H(o,o,o)),hg=[.23,.115,.046],gg=[.34,.2,.09],_g=[.075,.077,.08],vg=[.34,.345,.355],yg=(e,t=14)=>new at(e.map(([e,t])=>fg(e,t)),t),bg=(e,t,n=.0015)=>{let r=new hn(e.map(([e,t])=>fg(e,t)));return new si(r,{depth:t,bevelEnabled:!0,bevelSize:n,bevelThickness:n,bevelSegments:1,curveSegments:6}).translate(0,0,-t/2)},xg={parang:()=>[pg(yg([[.001,-.075],[.017,-.072],[.019,-.06],[.014,-.03],[.0155,.02],[.0135,.062],[.001,.064]]),hg,.5,.03),pg(yg([[.0165,.05],[.0165,.066],[.001,.066]]),_g,.45,.8),pg(bg([[-.012,.06],[.012,.06],[.024,.16],[.034,.28],[.03,.37],[.006,.43],[-.012,.42],[-.016,.3],[-.015,.16]],.004),_g,.42,.85),pg(bg([[.012,.075],[.026,.16],[.0365,.28],[.0325,.372],[.008,.434],[.022,.36],[.026,.28],[.016,.16]],.0018,6e-4),vg,.24,.95)],axe:()=>[pg(yg([[.001,-.19],[.018,-.185],[.0205,-.16],[.0155,-.08],[.0155,.2],[.0175,.42],[.001,.425]]),gg,.55,.02,mg(0,0,0)),pg(bg([[-.045,.345],[.02,.35],[.075,.318],[.108,.302],[.114,.365],[.106,.43],[.074,.408],[.02,.398],[-.045,.4]],.02,.006),_g,.5,.8),pg(bg([[.092,.31],[.112,.299],[.119,.365],[.11,.434],[.092,.42],[.1,.365]],.004,.001),vg,.22,.95)],hoe:()=>[pg(yg([[.001,-.3],[.016,-.295],[.0165,.62],[.001,.63]]),gg,.6,.02),pg(yg([[.021,.575],[.024,.645],[.001,.646]]),_g,.6,.7),pg(bg([[-.085,0],[.085,0],[.098,.2],[-.098,.2]],.005),_g,.55,.75,mg(.012,.615,0,0,0,0).multiply(mg(0,0,0,0,Math.PI/2,0)).multiply(mg(0,0,0,1.28,0,0))),pg(bg([[-.098,.186],[.098,.186],[.1,.206],[-.1,.206]],.003),vg,.28,.95,mg(.012,.615,0,0,0,0).multiply(mg(0,0,0,0,Math.PI/2,0)).multiply(mg(0,0,0,1.28,0,0)))],bamboo:()=>{let e=[[.001,-.35],[.0185,-.35]];for(let t=-.35;t<.86;t+=.2)e.push([.0178,t+.02],[.0172,t+.17],[.0208,t+.194],[.0208,t+.2]);return e.push([.0185,.87],[.013,.872],[.012,.84],[.001,.84]),[pg(yg(e,12),[.27,.225,.075],.36,.02)]},wrench:()=>[pg(bg([[-.012,-.12],[.012,-.12],[.014,.1],[.02,.15],[-.018,.15],[-.013,.1]],.012,.004),[.34,.05,.03],.5,.3),pg(bg([[-.02,.14],[.022,.14],[.05,.17],[.05,.185],[.006,.182],[-.022,.2]],.018,.003),_g,.45,.85),pg(bg([[-.024,.15],[-.006,.15],[-.004,.225],[.05,.222],[.052,.245],[-.012,.252],[-.026,.236]],.016,.003),_g,.4,.85),pg(new an(.0135,.0135,.022,12),vg,.35,.9,mg(-.005,.168,0))],pestle:()=>[pg(yg([[.001,-.1],[.014,-.098],[.018,-.085],[.0145,-.06],[.0135,.02],[.017,.08],[.026,.14],[.0325,.19],[.0335,.225],[.0275,.252],[.013,.268],[.001,.27]],20),[.3,.165,.07],.4,.02)]},Sg=new Map;function Cg(e){let t=Sg.get(e);return t||((t=de(xg[e](),!1)).computeBoundingSphere(),Sg.set(e,t)),t}var wg=()=>new H,Tg=wg(),Eg=wg(),e_=wg(),t_=wg(),n_=wg(),r_=wg(),i_=wg(),a_=wg(),o_=new mn,s_=new mn,c_=new xt;function l_(e,t,n){e.getWorldPosition(i_),t.getWorldPosition(a_),a_.sub(i_).normalize();let r=i_.subVectors(n,i_).normalize();o_.setFromUnitVectors(a_,r),e.getWorldQuaternion(s_).premultiply(o_),e.parent.getWorldQuaternion(o_).invert(),e.quaternion.copy(o_.multiply(s_)),e.updateMatrixWorld(!0)}function u_(e,t,n,r,i){e.getWorldPosition(Tg),t.getWorldPosition(Eg),n.getWorldPosition(e_);let a=Tg.distanceTo(Eg),o=Eg.distanceTo(e_);t_.subVectors(r,Tg);let s=V(t_.length(),.05,(a+o)*.998);t_.normalize();let c=V((a*a+s*s-o*o)/(2*a*s),-1,1);n_.copy(i).addScaledVector(t_,-i.dot(t_)).normalize();let l=e_.copy(Tg).addScaledVector(t_,a*c).addScaledVector(n_,a*Math.sqrt(1-c*c));l_(e,t,r_.copy(l)),l_(t,n,r)}var d_=(e,t,n)=>{let r=i_.copy(e).normalize(),i=a_.crossVectors(r,t).normalize(),a=n_.crossVectors(i,r);return c_.makeBasis(r,a,i),n.setFromRotationMatrix(c_)};function f_(e,t,n,r,i,a=.72){let o=wg().copy(r).normalize(),s=e.parent;if(s&&a>0&&(s.getWorldPosition(Tg),e.getWorldPosition(Eg),e_.subVectors(Eg,Tg),e_.lengthSq()>1e-6)){e_.normalize();let e=V(e_.dot(o),-1,1);if(Math.acos(e)>a){let e=t_.crossVectors(e_,o);e.lengthSq()>1e-6?(e.normalize(),o.copy(e_).applyAxisAngle(e,a)):o.copy(e_)}}d_(t,n,o_).invert(),d_(o,i,s_),s_.multiply(o_),e.parent.getWorldQuaternion(o_).invert(),e.quaternion.copy(o_.multiply(s_)),e.updateMatrixWorld(!0)}var{PI:p_,sin:m_,cos:h_,atan2:g_,acos:__,sqrt:v_,max:y_,min:b_,hypot:x_,exp:S_}=Math,C_=p_/180,w_=(e,t,n)=>e<t?t:e>n?n:e,T_=(e,t,n)=>e+(t-e)*n,E_=e=>e*e*(3-2*e);function e1(e,t,n){let r=96*v_(y_(e,.25)/1.2)/120;return T_(T_(r,(134.5+10.9*e)/120,t),r*1.12,n)}function t1(e,t){let n=e-2.5;return T_(w_(.645-.034*(e-.7),.55,.66),w_(.39-.014*n-.0045*n*y_(0,n),.26,.42),t)}var n1=class{constructor(){this.f=1,this.st=.6,this.hip={y:0,side:0,turn:0,roll:0},this.chest=0,this.foot=[{x:0,y:0,pitch:0,toe:0,down:!0,at:0,u:0},{x:0,y:0,pitch:0,toe:0,down:!0,at:0,u:0}],this.xf=0,this.hm=0,this.bob=0,this.turnA=0,this.turnP=0,this.rollA=0,this.fc=0,this.fo=0,this.a=[0,0],this.F={x:0,y:0,pitch:0,toe:0,down:!0,at:0,u:0},this.J=[0,0],this.E=[[0,0],[0,0],[0,0],[0,0]]}set(e,t,n){let{v:r,run:i,low:a}=t;this.B=e,this.P=t,this.f=e1(r,i,a),this.st=t1(r,i);let o=r/this.f,s=e.hip/1.06;this.xf=T_(w_(.205*o,.05,.4),.215+.014*r,i)*s*(1-.1*a),this.bob=T_(b_(.06,.012+.024*r),w_(.088-.005*r,.045,.08),i)*(1-.55*a)*s,this.hm=e.hip-T_(.012+.014*r,.05+.002*r,i)*s-t.drop,this.turnA=T_(w_(4+4.5*r,4,12),w_(9+1.7*r,9,20),i)*.5*C_,this.turnP=-.17*i,this.rollA=T_(w_(4+2.8*r,4,9),9.5,i)*.5*C_,this.fc=T_(T_(18,w_(16-3*r,0,9),i),7,a)*C_,this.fo=T_(T_(56,w_(56+2*r,56,68),i),26,a)*C_,this.hip.y=this.high(n),this.hip.turn=this.turnA*h_(2*p_*(n-this.turnP)),this.hip.roll=this.rollA*h_(2*p_*(n-.14)),this.hip.side=-T_(w_(.075-.024*r,.03,.06),.018,i)*.5*h_(2*p_*(n-this.st/2))*s,this.chest=-T_(w_(5+5*r,5,14),w_(17+1.9*r,20,30),i)*.5*C_*h_(2*p_*(n-this.turnP*.6)),this.leg(n,1,this.foot[0]),this.leg((n+.5)%1,-1,this.foot[1])}high(e){return this.hm+this.bob*.5*T_(1,-1,this.P.run)*h_(4*p_*(e-this.st/2))}joint(e,t){let n=this.turnA*h_(2*p_*(e-this.turnP)),r=this.rollA*h_(2*p_*(e-.14));t[0]=this.B.jx*m_(n),t[1]=this.high(e)+this.B.jy+this.B.jx*m_(r)}down(e,t){let{ankle:n,ball:r,ballY:i,heel:a}=this.B,o=e/this.st,s=e*(this.P.v/this.f),c=.14,l=T_(.5,.4,this.P.run),u=this.xf-(a*h_(this.fc)-n*m_(this.fc))-s;if(o<c){let e=this.fc*(1-E_(o/c));t.x=u+a*h_(e)-n*m_(e),t.y=a*m_(e)+n*h_(e),t.pitch=e,t.toe=0}else{let e=o>l?this.fo*((o-l)/(1-l))**1.7:0;t.x=u+a+r-r*h_(e)+(n-i)*m_(e),t.y=i+r*m_(e)+(n-i)*h_(e),t.pitch=-e,t.toe=e}t.down=!0,t.at=u,t.u=0}bend(e,t){this.down(e,this.F),this.joint(e,this.J);let{thigh:n,shank:r}=this.B,i=this.F.x-this.J[0],a=this.J[1]-this.F.y,o=w_(x_(i,a),.1,(n+r)*.998),s=__(w_((n*n+o*o-r*r)/(2*n*o),-1,1));return t[0]=g_(i,a)+s,t[1]=p_-__(w_((n*n+r*r-o*o)/(2*n*r),-1,1)),this.F.pitch}leg(e,t,n){let r=this.st;if(e<r)return this.down(e,n);let{v:i,run:a,low:o}=this.P,s=.012,[c,l,u,d]=this.E,f=this.bend(r,c);this.bend(r-s,l);let p=this.bend(0,u);this.bend(s,d);let m=1-r,h=(e-r)/m,g=i-2.5,_=y_(T_(T_(14+6.5*i,w_(34+8.6*g,30,62),a)*C_,u[0]+.05,o),u[0]+.02),v=y_(T_(T_(56+4*i,w_(94+12.8*g,86,126),a)*C_,c[1]+.35,o),c[1]+.1,u[1]+.1),y=T_(.8,.7,a),b=T_(.3,.42,a),x=m/s,S=r1(h,c[0],(c[0]-l[0])*x*T_(.3,.6,a),y,_,u[0],(d[0]-u[0])*x*.45),C=y_(.03,r1(h,c[1],(c[1]-l[1])*x*T_(.3,.6,a),b,v,u[1],(d[1]-u[1])*x*.3));this.joint(e,this.a),n.x=this.a[0]+this.B.thigh*m_(S)+this.B.shank*m_(S-C),n.y=this.a[1]-this.B.thigh*h_(S)-this.B.shank*h_(S-C);let w=E_(w_(h*1.5,0,1)),T=E_(w_((h-.45)/.55,0,1)),E=3*C_;n.pitch=S-C+T_(T_(f-(c[0]-c[1]),E,w),p-(u[0]-u[1]),T),n.toe=-f*S_(-h*9);let D=n.y+(this.B.ball+.06)*m_(b_(0,n.pitch))-this.B.ankle*h_(n.pitch)+.012*m_(p_*h),O=.024*m_(p_*h);D<O&&(n.y+=O-D),n.down=!1,n.u=h,n.at=this.xf-(this.B.heel*h_(this.fc)-this.B.ankle*m_(this.fc))+(1-e)*(i/this.f)}};function r1(e,t,n,r,i,a,o){let s=(e,t,n,r,i)=>{let a=e*e,o=a*e;return t*(2*o-3*a+1)+n*(o-2*a+e)+r*(3*a-2*o)+i*(o-a)};return e<r?s(e/r,t,n*r,i,0):s((e-r)/(1-r),i,0,a,o*(1-r))}var i1=65535,a1=.5,o1=class{constructor(e,t,n,r,i,a=[r,r],o=!1){if(this.count=0,this.ready=!1,this.ring=Array.from({length:32},()=>[]),this.n=Math.round(r*2/a1),this.x0=t-r,this.z0=n-r,this.job=this.survey(e,t,n,i,a),!o)for(;!this.job.next().done;);}*survey(e,t,n,r,i){let{n:a,x0:o,z0:s}=this;this.start=new Int32Array(a*a+1);let c=[],l=[],u=[];for(let r=0;r<a;r++)for(let d=0;d<a;d++){this.start[r*a+d]=c.length,d%12==0&&(yield);let f=o+(d+.5)*a1,p=s+(r+.5)*a1;if(Math.abs(f-t)>i[0]||Math.abs(p-n)>i[1])continue;let m=e.heightAt(f,p);if(m<.2)continue;let h=[],g=m+42,_=1e9;for(let t=0;t<48;t++){let t=e.groundAt(f,p,g,.12);if(_-t>.6&&Ce(e,f,t+.38,p,1.36,.2)&&h.push(t),_=t,t<=m+.01)break;g=t-.4}for(let e=h.length-1;e>=0;e--)c.push(h[e]),l.push(d),u.push(r)}this.start[a*a]=c.length;let d=this.count=c.length;this.y=Float32Array.from(c),this.cx=Int16Array.from(l),this.cz=Int16Array.from(u),this.nb=new Int32Array(d*8).fill(-1),this.rub=new Uint8Array(d),this.open=new Uint8Array(d);for(let t=0;t<d;t++)for(let n=0;n<4;n++){!n&&t%24==0&&(yield);let r=l[t]+s1[n],i=u[t]+c1[n];if(r<0||i<0||r>=a||i>=a)continue;let o=i*a+r,s=-1;for(let n=this.start[o];n<this.start[o+1];n++)Math.abs(c[n]-c[t])>.8||s>=0&&Math.abs(c[n]-c[t])>=Math.abs(c[s]-c[t])||this.way(e,t,n)&&(s=n);if(s<0)continue;let d=this.nb[s*8+n+4];d>=0&&Math.abs(c[d]-c[s])<=Math.abs(c[t]-c[s])||(d>=0&&(this.nb[d*8+n]=-1),this.nb[t*8+n]=s,this.nb[s*8+n+4]=t)}for(let e=0;e<d;e++){let t=0;for(let n=0;n<8;n++)this.nb[e*8+n]>=0&&t++;this.rub[e]=t===8?0:t>5?3:5}this.dist=new Uint16Array(d).fill(i1),this.scratch=new Uint16Array(d).fill(i1);let f=this.node(r.x,e.heightAt(r.x,r.z),r.z,!0);if(f>=0){this.run(this.scratch,[f]);for(let e=0;e<d;e++)this.open[e]=+(this.scratch[e]<i1)}this.ready=!0,this.job=null}way(e,t,n){let r=this.x0+(this.cx[t]+.5)*a1,i=this.z0+(this.cz[t]+.5)*a1,a=this.x0+(this.cx[n]+.5)*a1,o=this.z0+(this.cz[n]+.5)*a1,s=this.y[t];for(let t of[.5,1]){let n=r+(a-r)*t,c=i+(o-i)*t,l=e.groundAt(n,c,s+.52,.16);if(Math.abs(l-s)>.52||!Ce(e,n,l+.38,c,1.34,.2))return!1;s=l}return Math.abs(s-this.y[n])<.36}node(e,t,n,r=!1){let i=this.n,a=Math.floor((e-this.x0)/a1),o=Math.floor((n-this.z0)/a1),s=-1,c=1e9,l=r?6:2;for(let u=0;u<=l&&s<0;u++)for(let l=-u;l<=u;l++)for(let d=-u;d<=u;d++){if(Math.max(Math.abs(d),Math.abs(l))!==u)continue;let f=a+d,p=o+l;if(f<0||p<0||f>=i||p>=i)continue;let m=p*i+f;for(let i=this.start[m];i<this.start[m+1];i++){if(r&&this.ready&&!this.open[i])continue;let a=Math.abs(this.y[i]-t),o=a*2+Math.hypot(this.x0+(f+.5)*a1-e,this.z0+(p+.5)*a1-n);a<1.3&&o<c&&(c=o,s=i)}}return s}run(e,t,n=-1){e.fill(i1);let r=this.ring;for(let e of r)e.length=0;for(let n of t)n>=0&&(e[n]=0,r[0].push(n));let i=t.length;for(let t=0;i>0&&t<65495;t++){let a=r[t&31];for(let o=0;o<a.length;o++){let s=a[o];if(i--,e[s]===t){if(s===n)return;for(let n=0;n<8;n++){let a=this.nb[s*8+n];if(a<0)continue;let o=t+(n&1?14:10)+this.rub[a];o<e[a]&&(e[a]=o,r[o&31].push(a),i++)}}}a.length=0}}flood(e){this.run(this.dist,e.map(e=>this.node(e.x,e.y,e.z,!0)).filter(e=>e>=0))}left(e){return e<0||this.dist[e]===i1?1/0:this.dist[e]/20}next(e){let t=-1,n=this.dist[e];for(let r=0;r<8;r++){let i=this.nb[e*8+r];i>=0&&this.dist[i]<n&&(n=this.dist[i],t=i)}return t}at(e){return{x:this.x0+(this.cx[e]+.5)*a1,y:this.y[e],z:this.z0+(this.cz[e]+.5)*a1}}path(e,t,n,r,i,a){let o=this.node(e,t,n,!0),s=this.node(r,i,a,!0);if(o<0||s<0||o===s)return[];let c=this.scratch;if(this.run(c,[s],o),c[o]===i1)return[];let l=[],u=o,d=-1;for(let e=0;u!==s&&e<2400;e++){let e=-1,t=c[u],n=-1;for(let r=0;r<8;r++){let i=this.nb[u*8+r];i>=0&&c[i]<t&&(t=c[i],e=i,n=r)}if(e<0)break;n!==d&&u!==o&&l.push({x:this.x0+(this.cx[u]+.5)*a1,z:this.z0+(this.cz[u]+.5)*a1}),d=n,u=e}return l.push({x:r,z:a}),l}},s1=[1,1,0,-1,-1,-1,0,1],c1=[0,1,1,1,0,-1,-1,-1],l1={x:170,z:215,half:60,r:57,crew:4,rest:22,first:12,revive:4,friends:8},u1=[{id:`walker`,name:`ผู้ติดเชื้อ`,hp:85,v:1.7,dmg:12,reach:1.45,rate:1.5,size:1,slots:20},{id:`runner`,name:`ตัววิ่ง`,hp:60,v:5,dmg:9,reach:1.45,rate:1.05,size:.98,slots:10},{id:`bloat`,name:`ตัวบวม`,hp:150,v:1.75,dmg:34,reach:1.9,rate:2,size:1.12,slots:3},{id:`brute`,name:`ยักษ์คลั่ง`,hp:1500,v:2.5,dmg:30,reach:2.2,rate:1.7,size:1.34,slots:2},{id:`nest`,name:`รังเชื้อ`,hp:1200,v:0,dmg:0,reach:0,rate:9,size:1.6,slots:3},{id:`boss`,name:`จอมทัพเน่า`,hp:8200,v:2.35,dmg:40,reach:2.9,rate:2.1,size:1.72,slots:1}],d1=e=>u1.findIndex(t=>t.id===e),f1=u1.flatMap((e,t)=>Array.from({length:e.slots},()=>t)),p1=[{name:`ถนนสายแรก`,note:`กำจัดผู้ติดเชื้อให้ครบ`,goal:`kill`,n:20,mix:[1,.05,0,0],cap:11,gap:1.3},{name:`เปิดไฟเมือง`,note:`ยืนคุมเครื่องปั่นไฟให้ติดครบทุกเครื่อง`,goal:`fix`,n:3,mix:[1,.2,0,0],cap:12,gap:1.5},{name:`ตามหายา`,note:`เก็บกล่องยาที่ซ่อนอยู่ในตึก`,goal:`fetch`,n:5,mix:[1,.3,.06,0],cap:13,gap:1.5},{name:`รักษาวิทยุ`,note:`อยู่ในวงและต้านไว้จนส่งสัญญาณเสร็จ`,goal:`hold`,n:70,mix:[1,.55,.1,0],cap:17,gap:.9},{name:`ล่ายักษ์`,note:`ล้มยักษ์คลั่งให้ครบสามตัว`,goal:`hunt`,n:3,mix:[1,.35,.08,0],cap:14,gap:1.5},{name:`เผารัง`,note:`ทำลายรังเชื้อให้หมด มันปล่อยตัววิ่งออกมาเรื่อยๆ`,goal:`nest`,n:3,mix:[.8,.8,.08,0],cap:17,gap:1.2},{name:`ฝ่าไปจุดอพยพ`,note:`ไปให้ถึงจุดอพยพและรอเครื่องมารับ`,goal:`leave`,n:50,mix:[.8,.8,.12,.03],cap:21,gap:.75},{name:`จอมทัพเน่า`,note:`มันขวางทางออกอยู่ ล้มมันให้ได้`,goal:`boss`,n:1,mix:[1,.5,.06,0],cap:13,gap:2.2}],m1=[{id:`dmg`,name:`กระสุนเจาะเกราะ`,note:`ยิงแรงขึ้น 22%`},{id:`head`,name:`ตาเหยี่ยว`,note:`ยิงหัวแรงขึ้น 45%`},{id:`hands`,name:`มือไว`,note:`เปลี่ยนแม็กเร็วขึ้น 25%`},{id:`skin`,name:`หนังหนา`,note:`เจ็บน้อยลง 16%`},{id:`leech`,name:`เลือดนักล่า`,note:`กำจัดหนึ่งตัวฟื้นเลือด 3`},{id:`bombs`,name:`คลังระเบิด`,note:`ได้ระเบิดเพิ่มทุกด่าน แรงขึ้น 50%`},{id:`medic`,name:`หมอสนาม`,note:`ช่วยเพื่อนและฟื้นเลือดเร็วขึ้นสองเท่า`},{id:`heavy`,name:`หัวกระสุนหนัก`,note:`ตัวที่โดนยิงชะงักนานขึ้น`}],h1=Object.fromEntries(m1.map((e,t)=>[e.id,t])),g1={easy:{hp:.75,hurt:.55,n:.8},normal:{hp:1,hurt:.85,n:1},hard:{hp:1.4,hurt:1.2,n:1.25}},_1=new WeakMap,v1=e=>{let t=_1.get(e);return t||_1.set(e,t=new o1(e,l1.x,l1.z,l1.half,l1,void 0,!0)),t};function y1(e){let t=v1(e);for(;t.job&&!t.job.next().done;);return t}var b1=class{constructor(e){this.stage=0,this.rest=l1.first,this.pts=[],this.done=0,this.sent=0,this.total=0,this.next=0,this.floodAt=0,this.z=[],this.slot0=0,this.perks=new Map,this.offers=new Map,this.boss=null,this.cleared=0,this.brutes=0,this.booms=[],this.s=e,this.nav=y1(e.world)}get crew(){return this.s.players.filter(e=>e.zed<0)}hard(){return g1[this.s.opt.level]}people(){return Math.max(1,this.s.players.filter(e=>e.zed<0&&!e.bot).length)}begin(){let e=this.s;this.slot0=e.players.length;for(let t of f1){let n=e.addPlayer(`z`+e.players.length,u1[t].name,!0,1,S1(e.rng,t),t);n.mode=5,n.hp=0,n.diedAt=-99,this.z[n.idx]={think:e.rng(),gx:0,gz:0,straight:!1,tgt:-1,d:99,attAt:0,hitAt:0,stun:0,rush:0,rushAt:0,call:0,stuck:0,ox:0,oz:0,pace:.85+e.rng()*.3,sway:e.rng()*6.28,lost:0,best:1e9,bestAt:0,maim:0,down:!1,lame:0}}this.crew.forEach(e=>this.settle(e,!0))}settle(e,t){let n=this.s,r=t?null:this.crew.find(t=>t!==e&&t.mode===4&&!t.knock),i=r?r.x:l1.x,a=r?r.z:l1.z,o=r?r.y:n.world.heightAt(i,a),s={x:i,y:o,z:a};for(let t=0;t<24;t++){let n=e.idx*1.7+t*.9,r=this.nav.node(i+Math.cos(n)*(2.2+t*.2),o,a+Math.sin(n)*(2.2+t*.2));if(r>=0&&this.nav.open[r]){s=this.nav.at(r);break}}n.standUp(e,s.x,s.y,s.z,Math.atan2(-(s.x-i),-(s.z-a))),this.stock(e)}stock(e){let t=this.has(e.idx,`bombs`);t&&(e.inv.frag=(e.inv.frag??0)+t),e.inv.firstaid=Math.max(e.inv.firstaid??0,1),e.inv.skewer=Math.max(e.inv.skewer??0,1)}has(e,t){return this.perks.get(e)?.[h1[t]]??0}open(e){let t=p1[e],n=this.s;this.stage=e,this.rest=0,this.done=this.sent=0,this.boss=null,this.brutes=0,this.next=n.t+1,this.pts=[],this.total=t.goal===`kill`?Math.round(t.n*this.hard().n*(.7+.3*this.people())):t.n,t.goal===`fix`?this.pts=this.scatter(t.n,!1,24):t.goal===`fetch`?this.pts=this.scatter(t.n,!0,13):t.goal===`hold`?this.pts=this.scatter(1,!1,0):t.goal===`leave`?this.pts=this.scatter(1,!1,0,34):t.goal===`nest`?(this.pts=this.scatter(t.n,!1,26),this.pts.forEach(e=>this.rise(`nest`,e))):t.goal===`hunt`?this.brutes=t.n:t.goal===`boss`&&(this.boss=this.rise(`boss`)??this.rise(`boss`,this.scatter(1,!1,0,12)[0]));for(let e of this.crew)this.offers.has(e.idx)&&this.take(e,Math.floor(n.rng()*3));this.s.say({k:`zst`,s:e})}clear(){let e=this.s;this.cleared=this.stage+1;for(let t of e.players)t.zed>=0&&t.mode===4&&this.fall(t,-1,`zone`,!1);if(this.booms.length=0,this.pts=[],this.cleared>=p1.length)return this.finish(!0);for(let t of this.crew){t.mode===5?this.settle(t,!1):(t.knock=!1,t.stance=t.stance===2?1:t.stance,t.hp=100,e.refill(t),this.stock(t));let n=[];for(;n.length<3;){let t=Math.floor(e.rng()*m1.length);n.includes(t)||n.push(t)}this.offers.set(t.idx,n),t.bot&&this.take(t,Math.floor(e.rng()*3))}this.stage++,this.rest=l1.rest,e.say({k:`zcl`,s:this.cleared-1})}take(e,t){let n=this.offers.get(e.idx);if(!n||n[t]===void 0)return;let r=this.perks.get(e.idx)??m1.map(()=>0);r[n[t]]++,this.perks.set(e.idx,r),this.offers.delete(e.idx),m1[n[t]].id===`bombs`&&(e.inv.frag=(e.inv.frag??0)+1)}finish(e){this.s.closeNight(e,this.cleared)}scatter(e,t,n,r=12){let i=[],a=this.nav,o=this.s.world;for(let s=0;s<4e3&&i.length<e;s++){let e=Math.floor(this.s.rng()*a.count);if(!a.open[e]||a.rub[e])continue;let c=a.at(e),l=Math.hypot(c.x-l1.x,c.z-l1.z);if(l>l1.r-9||l<(s<2500?r:0))continue;let u=o.heightAt(c.x,c.z);if(t!==!!o.raycast(c.x,c.y+1,c.z,0,1,0,9,void 0,!0)||!t&&(c.y>u+.3||o.maskAt(c.x,c.z,1)>.5))continue;let d=n*(s<2500?1:.5);i.some(e=>Math.hypot(e.x-c.x,e.z-c.z)<d)||i.push({x:c.x,y:c.y,z:c.z,st:0,p:0})}return i}step(e){let t=this.s,n=this.crew.filter(e=>e.mode===4&&!e.knock);if(!n.length)return this.finish(!1);for(let r of n){let n=this.has(r.idx,`medic`)?2:1;r.hp<100&&t.t-r.hurtAt>6/n&&(r.hp=Math.min(100,r.hp+e*9*n)),r.bot&&t.refill(r)}for(let e of this.booms)t.t>=e.at&&this.burst(e.x,e.y,e.z);if(this.booms=this.booms.filter(e=>t.t<e.at),this.brutes&&this.rest<=0&&t.players.filter(e=>e.zed===3&&e.mode===4).length<2&&t.t>this.next&&this.rise(`brute`)&&this.brutes--,this.rest>0){this.rest-=e,this.rest<=0&&this.open(this.stage);return}t.t>this.floodAt&&(this.floodAt=t.t+.4,this.nav.flood(n));let r=p1[this.stage];r.goal===`boss`&&!this.boss&&this.done<this.total&&(this.boss=this.rise(`boss`)??this.rise(`boss`,this.scatter(1,!1,0,12)[0]??this.dark(0,120)??{x:l1.x,y:t.world.groundAt(l1.x,l1.z,20),z:l1.z}));let i=this.alive(),a=r.goal!==`kill`||this.sent<this.total,o=Math.min(24,Math.round(r.cap*(.8+.2*this.people())*this.hard().n));if(a&&i<o&&t.t>this.next){this.next=t.t+r.gap*(.6+t.rng()*.8)/(.8+.2*this.people());let e=t.rng()*r.mix.reduce((e,t)=>e+t,0),n=0;for(;n<3&&(e-=r.mix[n])>0;)n++;(this.rise(u1[n].id)??this.rise(`walker`))&&this.sent++}this.goal(r,n,e)}alive(){let e=0;for(let t of this.s.players)t.zed>=0&&t.mode===4&&u1[t.zed].id!==`nest`&&e++;return e}goal(e,t,n){let r=t.some(e=>!e.bot)?t.filter(e=>!e.bot):t,i=(e,t,n=2.2,i=r)=>i.filter(r=>Math.hypot(r.x-e.x,r.z-e.z)<t&&Math.abs(r.y-e.y)<n);switch(e.goal){case`fix`:for(let e of this.pts)if(e.st!==2){let r=i(e,3.4,2.2,t).length;e.st=+!!r,e.p=V(e.p+n*(r?100/14+(r-1)*3:-2),0,100),e.p>=100&&(e.st=2,this.done++,this.s.say({k:`zok`,x:e.x,y:e.y,z:e.z}))}break;case`fetch`:for(let e of this.pts)e.st!==2&&i(e,1.5,1.6).length&&(e.st=2,e.p=100,this.done++,this.s.say({k:`zok`,x:e.x,y:e.y,z:e.z}));break;case`hold`:{let e=this.pts[0],t=i(e,9,5).length;e.st=+!!t,t&&(this.done=Math.min(this.total,this.done+n)),e.p=this.done/this.total*100;break}case`leave`:{let e=this.pts[0];(e.st||i(e,8,5).length)&&(e.st=1,i(e,10,5).length&&(this.done=Math.min(this.total,this.done+n)),e.p=this.done/this.total*100)}}this.done>=this.total&&this.clear()}rise(e,t){let n=this.s,r=d1(e),i=null;for(let e=this.slot0;e<n.players.length;e++)if(n.players[e].zed===r&&n.players[e].mode===5&&n.t-n.players[e].diedAt>2.6){i=n.players[e];break}if(!i)return null;let a=t??this.dark(e===`boss`?30:20);if(!a)return null;let o=u1[r],s=this.z[i.idx],c=Math.atan2(-(l1.x-a.x),-(l1.z-a.z));return n.standUp(i,a.x,a.y,a.z,c),i.guns=[null,null,null],i.cur=3,i.inv={},i.vest=i.helmet=0,i.safe=0,i.hp=i.hp0=o.hp*this.hard().hp*(1+this.stage*.07)*(e===`boss`||e===`brute`||e===`nest`?.55+.45*this.people():.85+.15*this.people()),Object.assign(s,{think:n.rng()*.2,tgt:-1,attAt:n.t+.6,hitAt:0,stun:0,rush:0,rushAt:n.t+4,call:n.t+8,stuck:0,ox:a.x,oz:a.z,lost:0,best:1e9,bestAt:n.t,gx:a.x,gz:a.z,maim:0,down:!1,lame:0}),i}dark(e,t=62){let n=this.nav,r=this.s,i=this.crew.filter(e=>e.mode===4),a=null;for(let o=0;o<60;o++){let o=Math.floor(r.rng()*n.count);if(!n.open[o])continue;let s=n.at(o);if(Math.hypot(s.x-l1.x,s.z-l1.z)>l1.r-1.5)continue;let c=n.left(o),l=Math.min(...i.map(e=>Math.hypot(e.x-s.x,e.z-s.z)));if(!(c===1/0||c<e||c>t*1.4||l<e*.75)&&(a??=s,!(l<48&&i.some(e=>r.world.clear(e.x,e.y+1.6,e.z,s.x,s.y+1.3,s.z)))))return s}return a}move(e,t){let n=this.s,r=n.world,i=n.t,a=u1[e.zed],o=this.z[e.idx];if(a.id===`nest`){i>o.call&&this.alive()<20&&(o.call=i+a.rate*(.8+n.rng()*.5),this.rise(`runner`,{x:e.x+1.4,y:e.y,z:e.z+.6})&&n.say({k:`zr`,p:e.idx}));return}o.think-=t,o.think<=0&&(o.think=.16+n.rng()*.14,this.mind(e,a,o));let s=o.tgt>=0?n.players[o.tgt]:null,c=s?s.x-e.x:0,l=s?s.z-e.z:0,u=s?Math.hypot(c,l):99,d=s?s.y-e.y:0,f=e=>!!s&&s.mode===4&&u<e&&(Math.abs(d)<1.5||u<1.1&&d>0&&d<2.4);if(o.hitAt&&i>=o.hitAt&&(o.hitAt=0,a.id===`boss`?this.slam(e):f(a.reach+.5)&&n.damage(s,a.dmg*(o.down?.6:1),e.idx,null,!1,e.x,e.z)),!o.hitAt&&i>o.attAt&&f(a.reach)&&i>o.stun){if(a.id===`bloat`)return this.fall(e,e.idx,`boom`,!1);o.attAt=i+a.rate*(.85+n.rng()*.3),o.hitAt=i+(a.id===`boss`?.75:a.id===`brute`?.55:.4),o.rush=0,n.say({k:`pn`,p:e.idx})}let p=a.v*o.pace*(1+this.stage*.025),m=o.gx,h=o.gz;if((a.id===`brute`||a.id===`boss`)&&s&&(o.straight&&u>6&&u<19&&i>o.rushAt&&(o.rushAt=i+7+n.rng()*4,o.rush=i+1.9,n.say({k:`zr`,p:e.idx})),i<o.rush&&(p=6.6),a.id===`boss`&&i>o.call)){o.call=i+15;for(let e=0;e<2+this.people();e++)this.rise(`runner`);n.say({k:`zr`,p:e.idx})}o.straight&&s&&(m=s.x,h=s.z);let g=m-e.x,_=h-e.z,v=Math.hypot(g,_);if(v<.25||o.straight&&u<a.reach*.62)g=_=0;else{g/=v,_/=v;let e=Math.sin(i*1.3+o.sway)*(a.id===`walker`?.28:.1)*(v>2),t=g;g+=-_*e,_+=t*e}o.down?p=Math.min(p,1.05):i<o.lame&&(p*=.62),o.hitAt&&(p*=.35),i<o.stun&&(p*=.22);for(let t=this.slot0;t<n.players.length;t++){let r=n.players[t];if(r===e||r.mode!==4||Math.abs(r.y-e.y)>1.2)continue;let i=e.x-r.x,o=e.z-r.z,s=Math.hypot(i,o),c=.42*(a.size+u1[r.zed].size);s<c&&s>.01&&(g+=i/s*(1-s/c)*1.6,_+=o/s*(1-s/c)*1.6)}let y=Math.hypot(g,_)>.15,b=o.stuck>.7&&n.rng()<.12;if(o.stuck>.9){let e=o.sway+Math.floor(i*1.5)*2.1;g+=Math.cos(e)*.9,_+=Math.sin(e)*.9}let x=o.straight&&s&&u<5?Math.atan2(-c,-l):y?Math.atan2(-g,-_):e.yaw;e.yaw+=V(it(x,e.yaw),-5.5*t,5.5*t),e.stance=o.down?2:0;let S=e.x,C=e.z;if(Ee(r,e,g,_,p,b,t),e.y<-2){if(a.id===`boss`||a.id===`brute`){this.relocate(e,o);return}return this.fall(e,-1,`zone`,!1)}let w=Math.hypot(e.x-S,e.z-C)/t;o.stuck=y&&!o.hitAt&&i>o.stun&&w<p*.25?o.stuck+t:Math.max(0,o.stuck-t*1.5),(o.stuck>5||o.lost>6||i-o.bestAt>8)&&this.again(e,o)}relocate(e,t,n){let r=this.s,i=n??this.dark(20)??this.dark(8,100)??this.scatter(1,!1,0,0)[0];if(!i)return!1;let a=e.hp;return r.standUp(e,i.x,i.y,i.z,e.yaw),e.guns=[null,null,null],e.cur=3,e.inv={},e.vest=e.helmet=0,e.safe=0,e.hp=a,t.stuck=t.lost=0,t.best=1e9,t.bestAt=r.t,!0}again(e,t){let n=this.s,r=u1[e.zed].id;if(this.crew.some(t=>t.mode===4&&Math.hypot(t.x-e.x,t.z-e.z)<60&&n.world.clear(t.x,t.y+1.6,t.z,e.x,e.y+1.2,e.z))){t.stuck=Math.min(t.stuck,3),t.lost=0,n.t-t.bestAt>22&&(r===`boss`||r===`brute`?this.relocate(e,t):this.fall(e,-1,`zone`,!1));return}let i=this.dark(20);i&&this.relocate(e,t,i)}mind(e,t,n){let r=this.s,i=-1,a=1e9;for(let t of r.players){if(t.zed>=0||t.mode!==4)continue;let n=Math.hypot(t.x-e.x,t.z-e.z)+Math.abs(t.y-e.y)*2.5+(t.knock?9:0)+(t.bot?2:0);n<a&&(a=n,i=t.idx)}n.tgt=i,n.d=a;let o=i>=0?r.players[i]:null,s=r.world;if(n.straight=!!o&&a<20&&Math.abs(o.y-e.y)<1.4&&s.clear(e.x,e.y+1.15,e.z,o.x,o.y+1.15,o.z)&&s.clear(e.x,e.y+.55,e.z,o.x,o.y+.55,o.z),n.straight){n.lost=0,n.best=1e9,n.bestAt=r.t;return}let c=this.nav,l=c.node(e.x,e.y,e.z,!0);if(c.left(l)===1/0){n.lost+=.25,o&&(n.gx=o.x,n.gz=o.z);return}n.lost=0;let u=c.left(l);(u<n.best-.8||u>n.best+12)&&(n.best=u,n.bestAt=r.t);let d=t.v>3?6:4;for(let t=0;t<d;t++){let n=c.next(l);if(n<0)break;if(t>0){let t=c.at(n);if(Math.abs(t.y-e.y)>.75||!s.clear(e.x,e.y+.62,e.z,t.x,t.y+.62,t.z)||!this.fits(e,t))break}l=n}let f=c.at(l);n.gx=f.x,n.gz=f.z}fits(e,t){let n=Math.hypot(t.x-e.x,t.z-e.z);for(let r=.3;r<n;r+=.3){let i=r/n;if(!Ce(this.s.world,e.x+(t.x-e.x)*i,Math.max(e.y,t.y)+.38,e.z+(t.z-e.z)*i,1.2,.22))return!1}return!0}slam(e){let t=this.s;t.say({k:`zs`,x:e.x,y:e.y,z:e.z});for(let n of this.crew){let r=Math.hypot(n.x-e.x,n.z-e.z);n.mode===4&&r<5.8&&Math.abs(n.y-e.y)<2&&t.damage(n,u1[e.zed].dmg*V(1.25-r/6.5,.3,1),e.idx,null,!1,e.x,e.z)}}burst(e,t,n){let r=this.s;r.say({k:`zb`,x:e,y:t,z:n});for(let i of r.players){if(i.mode!==4)continue;let a=Math.hypot(i.x-e,i.y+.9-t,i.z-n);a>4.6||!r.world.clear(e,t+.2,n,i.x,i.y+1,i.z)||r.damage(i,(i.zed<0?38:170)*V(1.2-a/5,.25,1),-1,`boom`,!1,e,n)}}hurt(e,t,n,r,i,a,o,s){let c=this.s,l=n>=0?c.players[n]:null;if(l&&l!==e&&l.team===e.team)return 0;if(e.zed>=0){let a=u1[e.zed];l&&(t*=1+.22*this.has(n,`dmg`),i&&(t*=1+.45*this.has(n,`head`)),(r===`frag`||r===`fire`)&&(t*=(1+.5*this.has(n,`bombs`))*(r===`frag`?2.4:1.5)),(r===`sn8`||r===`dm7`)&&(t*=1.6),r===`sg12`&&(t*=1.35),r===null&&(t*=2),l.bot&&(t*=.55));let o=a.id===`brute`||a.id===`boss`,u=this.z[e.idx];return(!o||t>90)&&(u.stun=Math.max(u.stun,c.t+(o?.18:i?.42:.2)*(1+.6*this.has(n,`heavy`)))),!o&&t>25&&(u.hitAt=0),s===`leg`&&(o?u.lame=c.t+2.5:!u.down&&(u.maim+=t)>a.hp*this.hard().hp*.4&&(u.down=!0)),t=Math.min(t,e.hp),e.hp-=t,e.hurtAt=c.t,l&&(l.dmgDone+=t,e.lastHitBy=n),e.hp<=.01&&(l&&i&&l.headshots++,this.fall(e,n,r??`zone`,i)),t}return t*=this.hard().hurt*.84**this.has(e.idx,`skin`)*(e.bot?.6:1),e.vest&&l&&(t*=.8),t=Math.min(t,e.hp),e.hp-=t,e.hurtAt=c.t,n>=0&&(e.lastHitBy=n),e.bot||c.say({k:`d`,to:e.idx,dx:Math.round((a-e.x)*100)/100,dz:Math.round((o-e.z)*100)/100,dmg:Math.round(t*10)/10}),e.hp<=.01&&(e.knock?c.end(e,n):c.knockDown(e,n,`zone`)),t}fall(e,t,n,r){if(e.mode!==4)return;let i=this.s,a=u1[e.zed],o=t>=0&&i.players[t].zed<0?i.players[t]:null;if(e.mode=5,e.hp=0,e.diedAt=i.t,o){o.kills++;let e=this.has(t,`leech`);e&&(o.hp=Math.min(100,o.hp+3*e))}if(i.fell(e,o?o.idx:-1,n,r),a.id===`bloat`&&(o||t===e.idx||n===`boom`)&&this.booms.push({x:e.x,y:e.y+.9,z:e.z,at:i.t+.28,by:t}),this.rest>0)return;let s=p1[this.stage]?.goal;if(s===`kill`&&a.id!==`nest`&&this.done++,s===`hunt`&&a.id===`brute`&&(t>=0||n!==`zone`)&&this.done++,s===`boss`&&a.id===`boss`&&(t>=0||n!==`zone`)&&this.done++,s===`nest`&&a.id===`nest`){this.done++;let t=this.pts.find(t=>Math.hypot(t.x-e.x,t.z-e.z)<2);t&&(t.st=2)}if(o&&i.loot.size<34&&i.rng()<(a.size>1.2?1:.1)){let t=o.guns[o.cur]??o.guns[0],n=i.rng()<.62&&t?[G[t.id].ammo,G[t.id].mag*2]:i.rng()<.6?[`firstaid`,1]:[`frag`,1];i.dropLoot(e.x,i.world.groundAt(e.x,e.z,e.y+.5),e.z,n[0],n[1])}}mate(e,t){let n=this.s,r=n.world,i=e.guns[0];e.cur=i&&(i.mag>0||(e.inv[G[i.id].ammo]??0)>0)?0:2;let a=e.y+1.55,o=n.players.filter(e=>e.zed>=0&&e.mode===4).map(t=>({q:t,d:Math.hypot(t.x-e.x,t.z-e.z)+Math.abs(t.y-e.y)})).filter(e=>e.d<48).sort((e,t)=>e.d-t.d).slice(0,8),s=o.find(t=>r.clear(e.x,a,e.z,t.q.x,t.q.y+1.3*u1[t.q.zed].size,t.q.z));if(s){let e=s.q;t.target!==e.idx&&(t.target=e.idx,t.sawAt=n.t+.18+(1-t.skill)*.35,t.lockAt=t.sawAt,t.errX=(n.rng()-.5)*.02,t.errY=(n.rng()-.5)*.02),t.lx=e.x,t.ly=e.y+(u1[e.zed].size-1)*1.1,t.lz=e.z,t.seenAt=n.t}else n.t-t.seenAt>.5&&(t.target=-1);let c=null,l=60;for(let t of this.crew)if(t!==e&&t.knock&&t.mode===4&&!this.crew.some(n=>n!==e&&n.reviving===t.idx)){let n=Math.hypot(t.x-e.x,t.z-e.z);n<l&&(l=n,c=t)}let u=o[0]?.d??99;if(c){if(l<2&&Math.abs(c.y-e.y)<1.4){if(u>3.2)return n.revive(e,c.idx)}else(!t.path.length||Math.hypot(t.path[t.path.length-1].x-c.x,t.path[t.path.length-1].z-c.z)>2)&&(t.path=this.nav.path(e.x,e.y,e.z,c.x,c.y,c.z));u>6&&(t.target=-1);return}if(t.path.length&&n.t<t.wander)return;let d=this.crew.filter(t=>t!==e&&!t.bot&&t.mode===4&&!t.knock).sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z))[0]??null,f=d?null:this.pts.filter(e=>e.st!==2).sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z))[0]??null,p=d??f;if(!p||Math.hypot(p.x-e.x,p.z-e.z)<(d?9:1.2)&&Math.abs(p.y-e.y)<2.5)return;t.wander=n.t+1.2;let m=e.idx*2.1,h=d?3.2:0,g=this.nav.node(p.x+Math.cos(m)*h,p.y,p.z+Math.sin(m)*h,!0),_=g>=0&&this.nav.open[g]?this.nav.at(g):p;t.goal=null,t.path=this.nav.path(e.x,e.y,e.z,_.x,_.y,_.z)}state(e){let t=p1[Math.min(this.stage,p1.length-1)],n=t.goal===`hold`||t.goal===`leave`;return{s:Math.min(this.stage,p1.length-1),rest:+(this.rest>0),left:this.rest>0?Math.ceil(this.rest):n?Math.ceil(this.total-this.done):-1,n:Math.floor(this.done),of:this.rest>0?t.n:this.total,al:this.alive(),hp:this.boss&&this.boss.mode===4?Math.max(1,Math.round(this.boss.hp/this.boss.hp0*100)):-1,pts:this.pts.flatMap(e=>[Math.round(e.x*100)/100,Math.round(e.y*100)/100,Math.round(e.z*100)/100,e.st,Math.round(e.p)]),pick:(e&&this.offers.get(e.idx))??[],mine:(e&&this.perks.get(e.idx))??[],kit:e?.kit??0}}},x1=[[0,1,1,0,2],[1,2,4,1,2],[0,3,7,0,9],[1,1,5,2,6],[0,4,2,0,0],[0,2,0,1,4],[1,0,3,3,9],[0,1,7,0,11]];function S1(e,t){let[n,r,i,a,o]=t<2?x1[Math.floor(e()*x1.length)]:[0,2,7,0,t===2?2:t===5?8:5];return n|r<<1|i<<4|a<<7|o<<10}var C1=e=>e<0?1:u1[e].size,w1=[{name:`กระบะ`,L:2.62,W:.94,H:1.8,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:31,accel:7.2,offroad:.72,hp:900,seats:[[.4,.55,.02,!0],[-.4,.55,.02,!0],[-.42,.74,1.35,!1],[.42,.74,1.95,!1]],bench:{h:.24,feet:.38,y:.08,w:.14,side:!0}},{name:`สองแถว`,L:2.66,W:.95,H:2.15,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:26,accel:6.2,offroad:.74,hp:980,seats:[[.4,.55,.02,!0],[-.4,.55,.02,!0],[-.52,.86,1.2,!1],[.52,.86,1.75,!1]],bench:{h:.27,feet:.36,y:-.03,w:.11,side:!0}},{name:`ซาเล้ง`,L:1.16,W:.86,H:1.1,axF:-.74,axR:.6,track:.55,wheel:.29,vmax:23,accel:6.8,offroad:.66,hp:480,open:!0,seats:[[.4,.2,.2,!0],[-.4,.47,.02,!1],[-.2,.47,.72,!1]],bench:{h:.24,feet:.34,y:.08,w:.13},hull:[[.24,.24,-1.02,.56,.8,.92],[-.8,.28,-.6,.12,.62,1.02]],wheels:[[.4,-.74],[.4,.6],[-.82,.34]],steer:1},{name:`เรือหางยาว`,L:4.15,W:.76,H:.95,axF:-2,axR:2,track:.5,wheel:.66,vmax:14.5,accel:4.4,offroad:1,hp:620,open:!0,boat:!0,seats:[[0,.17,2.75,!0],[.12,.17,-1.45,!1],[-.12,.17,-.1,!1],[.12,.17,1.25,!1]],bench:{h:.36,feet:.38,y:.08,w:.12},hull:[[-.72,-.25,-3.1,.72,.48,3.9]],wheels:[[0,3.72]],steer:1},{name:`ตุ๊กตุ๊ก`,L:1.5,W:.7,H:1.78,axF:-1.12,axR:.92,track:.56,wheel:.27,vmax:21,accel:6.4,offroad:.6,hp:520,open:!0,seats:[[0,.24,-.3,!0],[-.31,.3,.72,!1],[.31,.3,.72,!1]],bench:{h:.45,feet:.4,y:.09,w:.12},helm:{hip:[.43,-.17],foot:[.17,.15,.22],hand:[.29,.775,.33]},hull:[[-.62,.2,-1.1,.62,.86,1.35],[-.66,1.62,-.95,.66,1.78,1.35]],wheels:[[0,-1.12],[-.56,.92],[.56,.92]],steer:1},{name:`มอเตอร์ไซค์`,L:1.05,W:.34,H:1.05,axF:-.74,axR:.6,track:.16,wheel:.29,vmax:27,accel:8.4,offroad:.74,hp:340,open:!0,bike:!0,seats:[[0,.2,.1,!0],[0,.24,.52,!1]],bench:{h:.68,feet:.08,y:.12,w:.2},hull:[[-.18,.24,-1,.18,.84,.92]],wheels:[[0,-.74],[0,.6]],steer:1},{name:`รถพุ่มพวง`,L:2.62,W:.98,H:2.3,axF:-1.66,axR:1.44,track:.76,wheel:.4,vmax:20,accel:5,offroad:.7,hp:2600,seats:[]}],T1=new WeakMap;function E1(e){let t=T1.get(e);if(t)return t;let n=e.pois.find(e=>e.id===`port`),r=0,i=0,a=n.x+146,o=n.z+78;for(let t of[8,16,24])r+=e.heightAt(a+t,o)-e.heightAt(a-t,o),i+=e.heightAt(a,o+t)-e.heightAt(a,o-t);let s=Math.hypot(r,i)||1;r/=s,i/=s;let c=[];for(let t=0;t<12;t++){let n=(t-5.5)*4.3,s=Math.sin(t*2.3)*.09,[l,u]=[a-i*n,o+r*n];for(let t=-30;t<60;t+=.25){let n=l-r*t,a=u-i*t;if(!(e.heightAt(n+r*3.4,a+i*3.4)>-.24)){c.push({x:n,z:a,yaw:Math.atan2(-r,-i)+s});break}}}let l=c[Math.floor(c.length/2)]??{x:a,z:o},u={x:l.x+r*13.5,z:l.z+i*13.5,yaw:Math.atan2(r,i),lx:r,lz:i,boats:c};return T1.set(e,u),u}var e0=e=>e.wheels??[[-e.track,e.axF],[e.track,e.axF],[-e.track,e.axR],[e.track,e.axR]],t0=(e,t)=>w1[e].seats[t]?.[3]??!0;function n0(e,t,n,r=0,i=0,a=0,o=0){let s=w1[e];return!s.bench||t===0||r0(e,t)?null:{...s.bench,yaw:s.bench.side?n+Math.sign(s.seats[t][0])*Math.PI/2:n,pitch:r,roll:i,steer:a,speed:o,type:e,seat:t}}var r0=(e,t)=>!w1[e].open&&t0(e,t);function i0(e,t,n,r,i,a,o){return{id:e,type:t,paint:n,x:r,y:i,z:a,yaw:o,pitch:0,roll:0,vx:0,vz:0,vy:0,v:0,steer:0,air:!1,hp:w1[t].hp,dead:!1,flat:0,seats:w1[t].seats.map(()=>-1),by:-1,slip:0,still:0,noiseAt:-9,lastY:i}}function a0(e,t){let n=dt(t^32321),r=[],i=(t,n,i)=>{if(e.heightAt(t,n)<1.8)return!1;for(let e of r)if(Math.hypot(e.x-t,e.z-n)<24)return!1;let a=!0;for(let r of[-2.1,0,2.1]){let o=t-Math.sin(i)*r,s=n-Math.cos(i)*r,c=e.heightAt(o,s);e.forBoxes(o-1.5,s-1.5,o+1.5,s+1.5,t=>{let n=t*6;e.box[n]<o+1.5&&e.box[n+3]>o-1.5&&e.box[n+2]<s+1.5&&e.box[n+5]>s-1.5&&e.box[n+4]>c+.3&&e.box[n+1]<c+2&&(a=!1)}),e.forCyls(o-1.5,s-1.5,o+1.5,s+1.5,t=>{let n=t*6;Math.hypot(e.cyl[n]-o,e.cyl[n+1]-s)<e.cyl[n+2]+1.4&&(a=!1)})}return a},a=(t,a,o,s)=>{if(!i(t,a,o))return!1;let c=i0(r.length,s,Math.floor(n()*5),t,e.heightAt(t,a),a,o);return o0(e,c),r.push(c),!0};for(let t of e.pois){if(t.isle)continue;let r=t.id===`town`?5:t.id===`port`||t.id===`mill`?3:t.id===`mangrove`?1:2,i=e.roads.filter(e=>{let n=e.pts.length>>1;return Math.hypot(e.pts[n&-2]-t.x,e.pts[(n&-2)+1]-t.z)<t.r*1.6});for(let e=0;e<90&&r>0&&i.length;e++){let e=i[Math.floor(n()*i.length)],a=n(),s=t.id===`town`||t.id===`port`||t.id===`hospital`?a<.4?4:a<.62?1:a<.82?5:0:a<.45?5:+(a<.6);o(e,Math.floor(n()*(e.pts.length/2-4))+1,s)&&r--}}function o(e,t,r){let i=e.pts.length/2;if(i<5)return!1;t=V(t,1,i-3);let o=e.pts[t*2],s=e.pts[t*2+1],c=e.pts[t*2+2]-o,l=e.pts[t*2+3]-s,u=Math.hypot(c,l)||1,d=n()<.5?-1:1,f=Math.min(e.width,9)/2-.7,p=Math.atan2(-(c/u)*-d,-(l/u)*-d)+(n()-.5)*.16;return a(o+-l/u*d*f,s+c/u*d*f,p,r)}for(let[t,r]of[[`town`,2],[`fish`,2],[`prawn`,2],[`coco`,1],[`resort`,1],[`port`,1],[`rubber`,2],[`quarry`,1]]){let i=e.pois.find(e=>e.id===t);if(!i)continue;let o=r;for(let e=0;e<160&&o>0;e++){let e=n()*Math.PI*2,t=Math.sqrt(n())*i.r*.8;a(i.x+Math.cos(e)*t,i.z+Math.sin(e)*t,Math.floor(n()*4)*(Math.PI/2)+(n()-.5)*.4,2)&&o--}}let s=(t,i,a)=>{for(let e of r)if(Math.hypot(e.x-t,e.z-i)<16)return!1;let o=!0;for(let n of[-3.4,-1.7,0,1.7,3.4,5]){let r=t+Math.sin(a)*n,s=i+Math.cos(a)*n;e.heightAt(r,s)>-.55&&(o=!1),e.forBoxes(r-1.6,s-1.6,r+1.6,s+1.6,()=>o=!1),e.forCyls(r-1.6,s-1.6,r+1.6,s+1.6,()=>o=!1)}return o?(r.push(i0(r.length,3,Math.floor(n()*5),t,0,i,a)),!0):!1},c=(t,r,i)=>{let a=Math.cos(i),o=Math.sin(i);for(let i=0;i<260;i+=1.5){let c=t+a*i,l=r+o*i;if(Math.abs(c)>985||Math.abs(l)>985)return!1;if(e.heightAt(c,l)<-1.05&&e.heightAt(c+a*26,l+o*26)<-1.2)return s(c,l,Math.atan2(a,o)+(n()-.5)*1.1)}return!1};for(let[t,r,i]of[[`fish`,3,Math.PI/2],[`resort`,1,Math.PI],[`coco`,2,Math.PI/2],[`port`,1,0]]){let a=e.pois.find(e=>e.id===t),o=r;for(let e=0;e<60&&o>0;e++)c(a.x+(n()-.5)*a.r,a.z+(n()-.5)*a.r*.5,i+(n()-.5)*.9)&&o--}for(let t of e.pois)if(t.isle){let e=2;for(let r=0;r<40&&e>0;r++)c(t.x,t.z,n()*Math.PI*2)&&e--}for(let t of e.landings)n()<.45&&c(t.x,t.z,Math.atan2(t.sz-t.z,t.sx-t.x));for(let t of e.roads.slice(0,14)){let e=t.pts.length/2;for(let r=40+Math.floor(n()*40);r<e-30;r+=75+Math.floor(n()*60))o(t,r,n()<.4?5:0)}let l=E1(e).boats;for(let e=0;e<68;e++)l[e]?r.push(i0(r.length,3,e%5,l[e].x,0,l[e].z,l[e].yaw)):r.push(i0(r.length,e<64?3:w1.length-1,e%5,1010,-90,-1010+e,0));return r}function o0(e,t){let n=c0(e,t);t.y=n.y,t.pitch=n.pitch,t.roll=n.roll,t.lastY=n.y}var s0={y:0,pitch:0,roll:0,road:0};function c0(e,t){let n=w1[t.type],r=Math.cos(t.yaw),i=Math.sin(t.yaw),a=(n,a)=>e.groundAt(t.x+n*r+a*i,t.z-n*i+a*r,t.y+.42,.05),o=a(-n.track,n.axF),s=a(n.track,n.axF),c=a(-n.track,n.axR),l=a(n.track,n.axR),u=(o+s)/2,d=(c+l)/2,f=n.axR-n.axF;return s0.y=M(u,d,-n.axF/f),s0.pitch=Math.atan2(u-d,f),s0.roll=Math.atan2((s+l-o-c)/2,n.track*2),s0}function l0(e,t,n,r,i){let a=Math.cos(e.roll),o=Math.sin(e.roll),s=t*a-n*o,c=t*o+n*a,l=Math.cos(e.pitch),u=Math.sin(e.pitch),d=c*l-r*u,f=c*u+r*l,p=Math.cos(e.yaw),m=Math.sin(e.yaw);return i.x=e.x+s*p+f*m,i.y=e.y+d,i.z=e.z-s*m+f*p,i}var u0={gas:0,steer:0,brake:!1};function d0(e){let t=w1[e.type],n=e0(t),r=0,i=0;for(let a=0;a<n.length;a++)e.flat>>a&1&&(r++,i+=Math.sign(Math.round(n[a][0]*10))*(a<(t.steer??2)?1.3:.7));let a=e.hp/t.hp;return{pull:(a<.16?.62:a<.32?.78:a<.55?.92:1)*(1-.6*r/n.length),grip:1-.42*r/n.length,veer:V(i,-1.6,1.6)}}function f0(e,t,n,r,i,a,o,s){let c=w1[e.type];if(c.boat)return null;let l=Math.cos(e.yaw),u=Math.sin(e.yaw),d=(t-e.x)*l-(r-e.z)*u,f=(t-e.x)*u+(r-e.z)*l,p=i*l-o*u,m=i*u+o*l,h=n-e.y-c.wheel,g=null;return e0(c).forEach(([e,t],n)=>{let r=Math.abs(p)>.3?(e-Math.sign(p)*.09-d)/p:(t-Math.sign(m)*c.wheel*.9-f)/(m||1e-6);if(r<0||r>s||g&&g.t<r)return;let i=d+p*r-e,o=h+a*r,l=f+m*r-t;o*o+l*l<(c.wheel+.02)**2&&Math.abs(i)<.12&&(g={t:r,i:n})}),g}function p0(e,t,n,r,i){let a=w1[t.type];if(a.boat)return m0(e,t,a,n??u0,r,i);let o=!n,s=n??u0,c=t.flat||t.hp<a.hp*.55?d0(t):null,l=0,u=Math.max(1,Math.ceil(Math.abs(t.v)*i/.45)),d=i/u;for(let n=0;n<u;n++){let n=-Math.sin(t.yaw),i=-Math.cos(t.yaw),u=-i,f=n,p=t.vx*n+t.vz*i,m=t.vx*u+t.vz*f,h=+(e.maskAt(t.x,t.z,0)>.4),g=e.heightAt(t.x,t.z)<-.55,_=(h?1:.74)*(g?.4:1)*(c?.grip??1),v=a.vmax*(c?.pull??1)*(h?1:a.offroad)*(g?.16:1)*!t.dead;if(!t.air){let e=Math.sin(t.pitch)*9.8,n=t.dead?0:s.gas;n>.02?p+=p<-.5?13*_*d:a.accel*n*_*Math.max(0,1-(Math.max(0,p)/v)**2.2)*d:n<-.02&&(p-=p>.5?13*_*d*-n:a.accel*.62*-n*Math.max(0,1+p/8.5)*d),p-=e*d;let r=(o||s.brake?12:Math.abs(n)<.02?2.1:.35)+p*p/(a.vmax*a.vmax)*1.4+(Math.abs(p)>v?5:0);p=Math.abs(p)<r*d?0:p-Math.sign(p)*r*d,t.steer+=V(s.steer-t.steer,-3.6*d,3.6*d);let i=t.steer*M(.62,.13,V(Math.abs(p)/26,0,1))+(c?c.veer*.022*V(Math.abs(p)/9,0,1):0),l=p*Math.tan(i)/(a.axR-a.axF),u=8.6*_*(s.brake?1.5:1)/Math.max(3,Math.abs(p));l=V(l,-u,u),t.yaw-=l*d,m*=Math.exp(-(s.brake?2:h?8.5:5.2)*d)}t.vx=n*p+u*m,t.vz=i*p+f*m,t.v=p,t.slip=m,t.x+=t.vx*d,t.z+=t.vz*d,(Math.abs(t.x)>1008||Math.abs(t.z)>1008)&&(t.x=V(t.x,-1008,1008),t.z=V(t.z,-1008,1008),t.vx=t.vz=0),l=Math.max(l,h0(e,t,a,r)),t.v=-Math.sin(t.yaw)*t.vx-Math.cos(t.yaw)*t.vz}let f=c0(e,t),p=(f.y-t.lastY)/i;t.lastY=f.y,t.air||(f.y<t.y+Math.min(0,t.vy)*i-.09&&Math.abs(t.v)>7?t.air=!0:(t.y=f.y,t.vy=V(p,-9,7))),t.air&&(t.vy-=15*i,t.y+=t.vy*i,t.y<=f.y&&(t.vy<-8&&(l=Math.max(l,-t.vy*.75)),t.y=f.y,t.vy=0,t.air=!1));let m=1-Math.exp(-(t.air?1.4:13)*i);if(t.pitch+=((t.air?V(t.vy*.02,-.35,.3):f.pitch)-t.pitch)*m,a.bike){let e=-t.steer*V(Math.abs(t.v)/13,0,1)*.46-(Math.abs(t.v)<.6?o?-.14:-.08:0);t.roll+=(e-t.roll)*(1-Math.exp(-7*i))}else t.roll+=((t.air?t.roll*.96:f.roll)-t.roll)*m;return l}function m0(e,t,n,r,i,a){let o=0;if(t.dead)return t.v=t.vx=t.vz=t.slip=0,t.y=Math.max(Math.min(-1.2,t.y),t.y-.22*a),t.air=!(t.y<=-1.15),0;let s=Math.max(1,Math.ceil(Math.abs(t.v)*a/.45)),c=a/s;for(let a=0;a<s;a++){let a=-Math.sin(t.yaw),s=-Math.cos(t.yaw),l=-s,u=a,d=t.vx*a+t.vz*s,f=t.vx*l+t.vz*u,p=0;for(let r of[-n.L+.5,0,n.L-.5])p=Math.max(p,V((e.heightAt(t.x-a*r,t.z-s*r)+.42)/.34,0,1));let m=r.gas;m>.02?d+=n.accel*m*Math.max(0,1-(Math.max(0,d)/n.vmax)**2)*(1-.55*p)*c:m<-.02&&(d+=n.accel*.45*m*Math.max(0,1+d/4)*c),d*=Math.exp(-(.16+(r.brake?1.1:0)+p*2.4)*c),f*=Math.exp(-(1.5+p*3)*c),t.steer+=V(r.steer-t.steer,-2.4*c,2.4*c);let h=V(Math.abs(d)/5,0,1)*Math.sign(d||1)+Math.max(0,m)*.35;t.yaw-=t.steer*h*M(.95,.62,V(Math.abs(d)/n.vmax,0,1))*(1-.6*p)*c,t.vx=a*d+l*f,t.vz=s*d+u*f,t.slip=f,t.x=V(t.x+t.vx*c,-1008,1008),t.z=V(t.z+t.vz*c,-1008,1008);for(let r of[-n.L+.5,0,n.L-.5]){let n=t.x-a*r,i=t.z-s*r,o=e.heightAt(n,i);if(o<.02)continue;let c=e.heightAt(n+.8,i)-e.heightAt(n-.8,i),l=e.heightAt(n,i+.8)-e.heightAt(n,i-.8),u=Math.hypot(c,l)||1;t.x-=c/u*Math.min(.3,o),t.z-=l/u*Math.min(.3,o);let d=(t.vx*c+t.vz*l)/u;d>0&&(t.vx-=c/u*d,t.vz-=l/u*d)}o=Math.max(o,h0(e,t,n,i)*.7),t.v=-Math.sin(t.yaw)*t.vx-Math.cos(t.yaw)*t.vz}let l=1-Math.exp(-3*a),u=V(t.v/n.vmax,0,1);return t.pitch+=(.075*u*u-t.pitch)*l,t.roll+=(-t.steer*.13*u-t.roll)*l,t.y+=(.1*u-t.y)*l,t.vy=0,t.air=!1,t.lastY=t.y,o}function h0(e,t,n,r){let i=0,a=n.W+.04,o=(e,n,r,a)=>{t.x+=e*r,t.z+=n*r;let o=t.vx*e+t.vz*n;if(o<0){i=Math.max(i,-o),t.vx-=e*o*1.18,t.vz-=n*o*1.18;let r=-Math.sin(t.yaw),s=-Math.cos(t.yaw),c=r*n-s*e;t.yaw+=V(c*a*-o*.012,-.05,.05)}};for(let i of n.L>3?[a-n.L,(a-n.L)/2,0,(n.L-a)/2,n.L-a]:[a-n.L,0,n.L-a]){let s=()=>t.x+i*Math.sin(t.yaw),c=()=>t.z+i*Math.cos(t.yaw),l=s(),u=c(),d=t.y;e.forBoxes(l-a,u-a,l+a,u+a,t=>{let r=t*6,l=e.box;if(l[r+4]<d+.46||l[r+1]>d+n.H*.92)return;let u=s(),f=c(),p=V(u,l[r],l[r+3]),m=V(f,l[r+2],l[r+5]),h=u-p,g=f-m,_=Math.hypot(h,g);if(!(_>=a)){if(_>1e-4)o(h/_,g/_,a-_,i);else{let e=u-l[r],t=l[r+3]-u,n=f-l[r+2],s=l[r+5]-f,c=Math.min(e,t,n,s);c===e?o(-1,0,e+a,i):c===t?o(1,0,t+a,i):c===n?o(0,-1,n+a,i):o(0,1,s+a,i)}}}),e.forCyls(l-a,u-a,l+a,u+a,t=>{let r=t*6,l=e.cyl;if(l[r+4]<d+.4||l[r+3]>d+n.H)return;let u=s()-l[r],f=c()-l[r+1],p=Math.hypot(u,f),m=a*.92+l[r+2];p<m&&p>1e-4&&o(u/p,f/p,m-p,i)});for(let e of r){if(e.id===t.id||Math.hypot(e.x-t.x,e.z-t.z)>9||Math.abs(e.y-t.y)>2)continue;let n=w1[e.type],r=a+n.W+.04;for(let t of[.97-n.L,0,n.L-.97]){let n=s()-(e.x+t*Math.sin(e.yaw)),a=c()-(e.z+t*Math.cos(e.yaw)),l=Math.hypot(n,a);l<r&&l>1e-4&&o(n/l,a/l,r-l,i)}}}return i}function g0(e,t,n,r,i,a,o,s){let c=w1[e.type],l=t-e.x,u=r-e.z,d=-(l*i+(n-e.y-.9)*a+u*o),f=V(d,0,s);if(Math.hypot(l+i*f,n-e.y-.9+a*f,u+o*f)>c.L+.6)return-1;let p=Math.cos(e.yaw),m=Math.sin(e.yaw),h=l*p-u*m,g=l*m+u*p,_=i*p-o*m,v=i*m+o*p,y=n-e.y,b=-1;for(let[e,t,n,r,i,o]of c.hull??[[-c.W,.32,-c.L,c.W,1.16,c.L],[-c.W+.12,1.1,-.95,c.W-.12,c.H,1]]){let c=0,l=s;for(let[s,u,d,f]of[[h,_,e,r],[y,a,t,i],[g,v,n,o]]){if(Math.abs(u)<1e-7){(s<d||s>f)&&(l=-1);continue}let e=(d-s)/u,t=(f-s)/u;c=Math.max(c,Math.min(e,t)),l=Math.min(l,Math.max(e,t))}c<=l&&(b<0||c<b)&&(b=c)}return b}function _0(e,t,n){let r=w1[e.type],i=t-e.x,a=n-e.z,o=Math.cos(e.yaw),s=Math.sin(e.yaw);return Math.hypot(Math.max(0,Math.abs(i*o-a*s)-r.W),Math.max(0,Math.abs(i*s+a*o)-r.L))}function v0(e,t=0,n=0){let r=0;return e.seats.forEach((e,t)=>r|=e>=0?1<<t:0),r|=e.flat<<8,[e.id,Math.round(e.x*50),Math.round(e.y*50),Math.round(e.z*50),Math.round(e.yaw*1e3),Math.round(e.pitch*1e3),Math.round(e.roll*1e3),Math.round(e.v*20),Math.round(e.steer*100),e.dead?-1:Math.ceil(e.hp/w1[e.type].hp*100),e.seats[0],r,t?Math.max(0,Math.min(900,Math.round((n-t)*1e3))):0]}function y0(e,t){return{id:e[t],x:e[t+1]/50,y:e[t+2]/50,z:e[t+3]/50,yaw:e[t+4]/1e3,pitch:e[t+5]/1e3,roll:e[t+6]/1e3,v:e[t+7]/20,steer:e[t+8]/100,hp:e[t+9],driver:e[t+10],mask:e[t+11]&255,flat:e[t+11]>>8,age:e[t+12]/1e3}}function b0(e,t,n=.34){for(let r of e){let e=t.x-r.x,i=t.z-r.z;if(e*e+i*i>30||t.y>r.y+1.7||t.y<r.y-1.6)continue;let a=w1[r.type],o=Math.cos(r.yaw),s=Math.sin(r.yaw),c=e*o-i*s,l=e*s+i*o,u=a.W+n-Math.abs(c),d=a.L+n-Math.abs(l);u<=0||d<=0||(u<d?c+=Math.sign(c||1)*u:l+=Math.sign(l||1)*d,t.x=r.x+c*o+l*s,t.z=r.z-c*s+l*o)}}var Y=()=>new H,x0=Y(),S0=Y(),C0=Y(),w0=Y(),T0=Y(),E0=new mn,ev=new mn,tv=new mn,nv=new mn,rv=new ci(0,0,0,`YXZ`),iv=[0xffffff,0x9a3226,2774426],av=class{gunMat(e){let t=r(e),n=p[t.gun].id,i=`${n}:${t.aura}`,a=this.guns.get(i);return a||(this.guns.set(i,a=um()),this.adopt(a),pm(a,n,t.aura)),a}constructor(e,t,n){this.A=e,this.adopt=t,this.guns=new Map,this.gear=[],this.helmetGeo=[],this.helmetFar=[[],[]],this.bagGeo=[],this.ground=null,this.gait={},this.avatar=new me(e.avatar,t,n),iv.forEach(e=>{let r=new yr({color:e,roughness:.8,metalness:.02,vertexColors:!0});t(r);let i=r.onBeforeCompile;r.onBeforeCompile=(e,t)=>{i.call(r,e,t),e.uniforms.uCam3={value:n},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vGp;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vGp = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uCam3; varying vec3 vGp;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          vec2 gq = vec2(vGp.x + vGp.z * 0.8, vGp.y - vGp.z * 0.35); float weave = texture2D(uCam3, gq * 36.0).g, stain = texture2D(uCam3, gq * 3.1).r;
          diffuseColor.rgb *= (0.84 + 0.32 * weave) * (0.80 + 0.36 * stain);`)},r.customProgramCacheKey=()=>`br-gear2`,this.gear.push(r)});for(let e=0;e<4;e++)this.helmetGeo.push(ph(e)),this.helmetFar.forEach((t,n)=>t.push(fh(e,n+1))),this.bagGeo.push(hh(e,!1))}},ov=[`Spine`,`Spine1`,`Spine2`],sv=1.35,cv=0,lv=[`idle`,`walk`,`jog`,`sprint`,`crouch`,`sneak`,`swimIdle`,`swim`,`air`,`climb`],uv=[`walk`,`jog`,`sprint`,`sneak`],dv={walk:1.2,jog:4.3,sprint:6.4,sneak:1.15},fv=7.4,pv=[`drink`,`throw`,`pickup`,`punch`],mv=/Spine|Neck|Head|Shoulder|Arm|Hand/,hv=new H(0,1,0),gv=[`Spine`,`Spine1`,`Spine2`,`Neck`,`Head`,`LeftShoulder`,`RightShoulder`],_v=new O,vv=class{join(e){if(e===this.side)return;this.side=e,this.wornKind=[-1,-1,-1];let t=this.dress;t&&e!==-1&&(t.look=n(t.look,e),t.geo=this.K.avatar.geometry(t.look,t.helmet),t.mesh.geometry=t.geo[Math.min(2,Math.max(0,this.lod))])}constructor(e,t,n=-1){this.K=e,this.zed=n,this.root=new Tn,this.pivot=new Tn,this.act={},this.W={idle:1,walk:0,jog:0,sprint:0,crouch:0,sneak:0,swimIdle:0,swim:0,air:0,climb:0},this.over={drink:0,throw:0,pickup:0,punch:0},this.B={},this.gunId=null,this.body=[],this.hipYaw=0,this.turning=0,this.turnDir=0,this.turnPhase=0,this.turnStep=0,this.turnVel=0,this.low=1,this.crouch=0,this.gl=0,this.gr=0,this.glp=0,this.grp=0,this.glr=0,this.grr=0,this.prone=0,this.pronePrev=0,this.proneVel=0,this.swim=0,this.air=0,this.lastY=0,this.vy=0,this.wasGround=!0,this.landY=0,this.landV=0,this.stanceDip=0,this.stanceDipV=0,this.lastStance=0,this.bank=0,this.surge=0,this.accF=0,this.accR=0,this.lastVx=0,this.lastVz=0,this.lastV=0,this.lastYaw=0,this.dead=0,this.crouchPrev=0,this.crouchVel=0,this.isFemale=!1,this.recoil=0,this.gait=0,this.crawlT=0,this.bodyYaw=0,this.slope=0,this.roll=0,this.cradle=0,this.lame=0,this.strokeT=0,this.steps=0,this.phase=0,this.lean=0,this.gazeNow=0,this.rlT=-1,this.gesture=null,this.bones=null,this.hipAt=new H,this.muzzle=new H,this.first=!0,this.stride=new n1,this.rest={},this.runK=0,this.wayX=0,this.wayZ=-1,this.grade=0,this.pace=0,this.shove=0,this.shoveV=0,this.rear=0,this.spot=[0,1].map(()=>({y:NaN,from:0,p:0,r:0,ox:0,oy:0,seen:!1})),this.sag=0,this.gy=0,this.feet=[NaN,0,0,0],this.up=[0,0],this.lock=[0,1].map(()=>({down:!1,x:0,z:0,ox:0,oz:0})),this.backWalk=!1,this.footDown=0,this.vehPitch=0,this.vehRoll=0,this.rideLean=0,this.rideTuck=0,this.rideHeadYaw=0,this.side=-1,this.dress=null,this.reach=[0,0],this.size=1,this.auraIdx=0,this.auraFx=null,this.fresh=!1,this.busy=!1,this.posed=!0,this.jolt=new H,this.blow=0,this.blowDur=1,this.roar=0,this.side2=1,this.att=0,this.bits=null,this.lod=-1,this.wornKind=[-1,-1,-1],this.cloth=``,this.shade=!0,this.shadeKit=!0,this.rag=null,this.push=new H,this.vel=new H,this.toolMesh=null,this.isFemale=n<0&&r(t).sex===1,this.auraIdx=n<0?r(t).aura:0,n>=0&&this.root.scale.setScalar(this.size=u1[n].size),this.model=z(e.A.soldier.scene),this.model.traverse(e=>{e.name.startsWith(`mixamorig`)&&(this.B[e.name.replace(`mixamorig`,``).replace(`:`,``)]=e)});let i=e.avatar.body(t);for(let[e,t]of Object.entries(i.move))this.B[e]?.position.fromArray(t);this.model.scale.setScalar(i.scale),this.reach=i.hand;let a=e.avatar.geometry(t,!1),o=new ri(a[0],n>=0?e.avatar.zed:e.avatar.mat);o.bind(e.avatar.skeleton(t,this.B),new xt),o.boundingSphere=new ui(new H(0,1,0),2),o.castShadow=o.receiveShadow=!0,o.frustumCulled=!1,sd(o),this.model.add(o),this.body.push(o),this.dress={mesh:o,look:t,helmet:!1,geo:a},this.model.rotation.y=cv,this.pivot.add(this.model),this.root.add(this.pivot),this.mixer=new _r(this.model);for(let t of e.A.soldier.animations)this.act[t.name]=this.mixer.clipAction(t);n<0&&this.measureFrame(),e.axes||this.measureAxes();for(let e of lv)this.act[e].play(),this.act[e].setEffectiveWeight(+(e===`idle`));for(let t of pv){let n=e.A.soldier.animations.find(e=>e.name===t),r=new ye(t+`+`,n.duration,n.tracks.filter(e=>mv.test(e.name))),i=this.act[t]=this.mixer.clipAction(r);i.play(),i.timeScale=0,i.setEffectiveWeight(0)}this.gun=new F(new O,e.gunMat(t)),sd(this.gun),this.gun.castShadow=!0,this.gun.visible=!1,this.gun.frustumCulled=!1,this.auraIdx>0&&(this.auraFx=new em(!1),this.auraFx.setAura(this.auraIdx),this.gun.add(this.auraFx.group)),this.root.add(this.gun),this.helmet=new F(e.helmetGeo[1],e.gear[0]),this.bag=new F(e.bagGeo[1],e.gear[0]),this.vest=new ri(_v,e.gear[0]),this.vest.bind(o.skeleton,new xt),this.vest.boundingSphere=o.boundingSphere,this.vest.frustumCulled=!1,this.vest.receiveShadow=!0,this.model.add(this.vest),this.root.add(this.helmet,this.bag);for(let e of[this.helmet,this.bag,this.vest])e.visible=!1,e.castShadow=!0;this.setLod(0),this.thrift()}thrift(){let e=tn.prototype.updateWorldMatrix,t=tn.prototype.updateMatrixWorld,n=this,r=function(t,r){(!n.fresh||r)&&e.call(this,t,r)};for(let e of[this.root,this.pivot,this.model,...Object.values(this.B)])e.updateWorldMatrix=r;for(let e=this.B.Hips.parent;e&&e!==this.model;e=e.parent)e.updateWorldMatrix=r;for(let e of[`LeftHand`,`RightHand`]){let r=this.B[e];r.updateMatrixWorld=e=>{if(!n.busy)return t.call(r,e);r.updateMatrix(),r.matrixWorld.multiplyMatrices(r.parent.matrixWorld,r.matrix)}}let i=new xt;this.root.updateMatrixWorld=e=>{if(e)return t.call(this.root,!0);this.root.visible&&(this.root.updateMatrix(),this.posed||!i.equals(this.root.matrix))&&(this.posed=!1,i.copy(this.root.matrix),t.call(this.root,!0))}}footing(e,t,n,r,i,a,o){let s=this.K.ground,c=(e,c)=>V(s(t+(r*e-i*c)*a,n+(i*e+r*c)*a,o+.3)-o,-.7,.7),l=c(.02,0),u=c(.214,0),d=Math.abs(u-l)>.1;e.y=o+(d?Math.max(u,l):u),e.p=d?0:V(Math.atan2(u-l,.194*a),-.45,.45);let f=c(.1,.06)-c(.1,-.06);e.r=Math.abs(f)>.08?0:V(-Math.atan2(f,.12*a),-.32,.32)}measureFrame(){this.model.updateMatrixWorld(!0);let e=e=>this.B[e].getWorldPosition(Y()),[t,n,r,i,a]=[e(`Hips`),e(`LeftUpLeg`),e(`LeftLeg`),e(`LeftFoot`),e(`LeftToeBase`)];this.frame={thigh:n.distanceTo(r),shank:r.distanceTo(i),ankle:i.y,ball:i.z-a.z,ballY:a.y,heel:.055*this.model.scale.y,jx:Math.abs(n.x-t.x),jy:n.y-t.y,hip:t.y};for(let e of[`Hips`,`LeftFoot`,`RightFoot`,`LeftToeBase`,`RightToeBase`])this.rest[e]=this.B[e].getWorldQuaternion(new mn);for(let e of gv)this.rest[e]=this.B[e].quaternion.clone()}measureAxes(){this.model.updateMatrixWorld(!0);let e=(e,t,n)=>{let r=this.B[e];return r.getWorldQuaternion(E0).invert(),r.getWorldPosition(x0),this.B[t].getWorldPosition(S0),[S0.sub(x0).normalize().applyQuaternion(E0).clone(),n.clone().applyQuaternion(E0).normalize()]},t=new H(0,-1,0),[n,r]=e(`RightHand`,`RightHandMiddle1`,t),[i,a]=e(`LeftHand`,`LeftHandMiddle1`,t);this.K.axes={rf:n,rp:r,lf:i,lp:a};for(let e of uv){let t=this.act[e],n=t.getClip().duration;t.play();let r=[],i=[],a=0,o=1,s=0;for(let e=0;e<=48;e++){t.time=n*e/48*.9999,this.mixer.update(0),this.model.updateMatrixWorld(!0),s+=this.B.Hips.getWorldPosition(x0).y/49,this.B.LeftToeBase.getWorldPosition(x0),this.B.RightToeBase.getWorldPosition(S0),r.push(S0.z-x0.z);let c=x0.y<S0.y?1:2,l=c===1?x0.z:S0.z;e&&c===o&&i.push((l-a)*48/n),o=c,a=l}t.stop(),i.sort((e,t)=>e-t),this.K.gait[e]={dur:n,at:r.indexOf(Math.max(...r))/48,v:e===`sprint`?fv:Math.max(.3,i[Math.floor(i.length*.6)]),hip:s/(this.model.scale.y*this.size)}}}kick(){this.recoil=1,this.shoveV+=Math.min(2.4,(this.gunId?G[this.gunId].kickV:.01)*45)}flinch(e,t,n){this.jolt.set(e,0,t).multiplyScalar(n)}strike(e){this.blow=1e-4,this.blowDur=e,this.side2=-this.side2}bellow(){this.roar=1.5}shamble(e,t,n,r,i){let a=this.B,o=this.root.id,s=performance.now()*.001+o%97*1.37,c=u1[this.zed].id,l=c===`brute`||c===`boss`,u=V((i-2.6)/1.6,0,1),d=this.size;this.blow&&(this.blow+=t/this.blowDur,this.blow>=1&&(this.blow=0)),this.roar=Math.max(0,this.roar-t);let f=V(this.roar*2.2,0,1)*V((1.5-this.roar)*5,0,1),p=this.blow,m=p?vt.smoothstep(p,0,.34)-vt.smoothstep(p,.36,.52):0,h=p?vt.smoothstep(p,.36,.52)-vt.smoothstep(p,.62,1):0,g=Math.sin(this.gait*Math.PI*2),_=(l?.16:.24+o*7%10*.014)+u*.2+h*.42-m*.34-f*.55;this.spin(`Spine`,n,-_*.4),this.spin(`Spine1`,n,-_*.34),this.spin(`Spine2`,n,-_*.26);let v=(1-u)*(l?.05:.11);this.spin(`Spine`,r,g*v+(o%5-2)*.035),this.spin(`Spine2`,hv,Math.sin(s*.9)*.08+g*.1*u),this.spin(`Neck`,n,_*.55+Math.sin(s*1.7)*.05+f*.25),this.spin(`Head`,n,_*.3+f*.3),this.spin(`Head`,r,(o%7-3)*.09+Math.sin(s*.63)*.12),this.spin(`Head`,hv,Math.sin(s*.41)*.16*(1-u));for(let[e,t]of[[`Left`,-1],[`Right`,1]]){let i=t===this.side2?1:.55;a[e+`Arm`].getWorldPosition(x0);let c=Math.sin(s*(1.1+t*.17)+t)*.05,p=l?.2:.4-u*.08,g=(l?-.42:-.14-(t>0?.1:0)*(o%3-.4))+c,_=t*(l?.24:.03+o%4*.02);if(u>.05){let e=Math.sin(this.gait*Math.PI*2+(t>0?0:Math.PI));p=M(p,.16+e*.26,u*.8),g=M(g,-.26+Math.max(0,e)*.2,u*.8),_=M(_,t*.16,u*.8)}p+=-m*.18*i+h*.24*i,g+=m*.62*i-h*.3*i+f*.06,_+=t*(m*.12-h*.12*i)+t*f*.36,p-=f*.3;let v=Y().copy(x0).addScaledVector(n,_*d).addScaledVector(r,p*d);v.y+=g*d,this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,v,Y().copy(n).multiplyScalar(t*(.9+m)).addScaledVector(hv,-.7+m*.9));let y=this.K.axes;this.hand(e+`Hand`,e===`Left`?y.lf:y.rf,e===`Left`?y.lp:y.rp,Y().copy(r).addScaledVector(hv,-.55+m*1.2-h*.4),Y().copy(hv).multiplyScalar(-1).addScaledVector(r,-.4)),[`Index`,`Middle`,`Ring`,`Pinky`].forEach((t,n)=>{for(let r=1;r<=3;r++)a[`${e}Hand${t}${r}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),.32+(o+n*3+r)%4*.13+h*.4)})}}play(e,t){this.gesture={n:e,t:0,dur:t}}setGun(e,t=0){if(e===this.gunId&&t===this.att)return;if(this.gunId=e,this.att=t,this.gun.visible=!!e,!e){this.auraFx?.setGun(null);return}this.gun.geometry=this.gunGeo(e),this.auraFx?.setGun(e,lm(e)),this.auraFx&&(this.auraFx.group.visible=this.auraIdx>0&&this.lod<2);let n=t?cm(e,t):null;n&&!this.bits&&(this.bits=new F(n,this.gun.material),this.bits.frustumCulled=!1,this.gun.add(this.bits)),this.bits&&(this.bits.visible=!!n,n&&(this.bits.geometry=n))}aim(e,t,n){l_(e,t,n)}ik(e,t,n,r,i){u_(this.B[e],this.B[t],this.B[n],r,i)}hand(e,t,n,r,i){f_(this.B[e],t,n,r,i)}wear(e,t,n,r){let i=this.side<0?r:0;t.material=this.K.gear[this.side<0?0:1+this.side],this.wornKind[e]!==i&&(this.wornKind[e]=i,t.geometry=this.lod>0?e===1?this.K.helmetFar[Math.min(1,this.lod-1)][i]:id(n[i],this.lod===1?.03:.075):n[i])}wearCloth(e,t,n=!1){let[r,i]=this.side<0?[e||-1,t||-1]:[e?0:-1,t?0:-1];if(this.vest.visible=r>=0||i>=0,!this.vest.visible||!this.dress)return;let a=this.dress.look,o=`${a},${r},${i},${this.lod},${this.side}`;if(o===this.cloth)return;let s=dg(()=>this.K.avatar.torso(a),this.K.avatar.cut(a),r,i,V(this.lod,0,2),n);s!==void 0&&(this.cloth=o,this.vest.material=this.K.gear[this.side<0?0:1+this.side],this.vest.geometry=s??_v)}setLod(e){e!==this.lod&&(this.lod=e,this.posed=!0,this.dress&&(this.dress.mesh.geometry=this.dress.geo[Math.min(2,e)]),this.gunId&&(this.gun.geometry=this.gunGeo(this.gunId)),this.auraFx&&(this.auraFx.group.visible=!!this.gunId&&this.auraIdx>0&&e<2),this.wornKind=[-1,-1,-1])}prepare(){this.dress&&this.K.avatar.geometry(this.dress.look,!0),this.wearCloth(1,0,!0),this.vest.visible=!1;for(let e of[1,2,0]){this.setLod(e);for(let e of ld)this.gunGeo(e)}}gunGeo(e){let t=lm(e);return this.lod===2?id(t,.06):od(id(t,this.lod?.03:.004),.06)}setShadow(e,t=!0){if(e!==this.shade||t!==this.shadeKit){this.shade=e,this.shadeKit=t;for(let t of[...this.body,this.gun])t.castShadow=e;for(let n of[this.helmet,this.bag,this.vest])n.castShadow=e&&t}}hit(e,t,n){this.push.set(e,t,n)}update(e,t,n,r=!0){this.busy=!0,this.pose(e,t,n,r),this.busy=this.fresh=!1,this.posed=!0}pose(e,t,n,r){if(this.auraIdx>0&&xp(),e.mode===5&&this.K.ground&&r&&!this.first&&(this.rag||!this.dead)){if(this.setGun(null),this.rag||(this.root.updateMatrixWorld(!0),this.rag=new nd(this.B,this.K.ground,this.vel,this.push),this.push.set(0,0,0)),this.rag.asleep)return;this.rag.step(t),this.rag.apply((e,t,n)=>this.aim(e,t,n)),this.gearUp(e);return}this.rag=null,this.vel.set(e.vx,0,e.vz);let i=this.first,a=e=>i?1:1-Math.exp(-e*t),o=Math.hypot(e.vx,e.vz),s=e.mode===5;e.ride&&(e={...e,yaw:e.ride.yaw,vx:0,vz:0,pitch:0}),i&&(this.lastY=e.y,this.lastYaw=this.hipYaw=this.bodyYaw=e.yaw,this.lastV=o,this.lastVx=e.vx,this.lastVz=e.vz,this.wasGround=e.grounded,this.landY=this.landV=this.stanceDip=this.stanceDipV=this.accF=this.accR=this.crouchVel=this.proneVel=this.turnVel=this.turnStep=this.turnPhase=this.turnDir=0,this.footDown=this.vehPitch=this.vehRoll=this.rideLean=this.rideTuck=this.rideHeadYaw=0,this.crouch=this.crouchPrev=+(e.stance===1),this.prone=this.pronePrev=+(e.stance===2),this.lastStance=e.stance,this.gazeNow=e.gaze??0);let c=V((e.y-this.lastY)/Math.max(t,.004),-20,12),l=!e.ride&&!s;if(!i&&l&&e.grounded&&!this.wasGround&&!e.swim&&Math.min(this.vy,c)<-2.2){let e=-Math.min(this.vy,c);this.landV-=V(e-1.6,.3,7.5)}this.wasGround=e.grounded,this.vy+=(c-this.vy)*a(14),this.lastY=e.y;let u=Math.min(t,.05);this.landV+=(-110*this.landY-15*this.landV)*u,this.landY=V(this.landY+this.landV*u,-.42*(1-.5*this.crouch),.04),Math.abs(this.landY)<8e-4&&Math.abs(this.landV)<.004&&(this.landY=this.landV=0);let d=(e,t,n)=>t+(+!!e-t)*a(n),f=l;this.crouchPrev=this.crouch;let p=e.stance===1&&f&&!e.swim&&!e.sit;this.crouch=d(p,this.crouch,p?11.2:8.2),this.crouchVel+=(V((this.crouch-this.crouchPrev)/Math.max(t,.004),-6,6)-this.crouchVel)*a(12),this.pronePrev=this.prone;let m=e.stance===2&&f&&!e.swim;this.prone=d(m,this.prone,m?6.4:5.4),this.proneVel+=(V((this.prone-this.pronePrev)/Math.max(t,.004),-5,5)-this.proneVel)*a(10),!i&&f&&!e.swim&&!e.sit&&(this.crouchPrev<.76&&this.crouch>=.76&&p&&(this.stanceDipV-=.42),this.crouchPrev>.16&&this.crouch<=.16&&!p&&e.stance===0&&(this.stanceDipV+=.24),this.pronePrev<.84&&this.prone>=.84&&m&&(this.landV-=.22),this.lastStance===2&&e.stance!==2&&(this.stanceDipV-=.28),this.lastV>2.6&&o<1.1&&(this.lastV-o)/Math.max(t,.008)>7.5&&e.grounded&&this.prone<.2&&(this.stanceDipV-=V((this.lastV-o)*.16,.12,.45))),this.lastStance=e.stance,this.stanceDipV+=(-88*this.stanceDip-14.5*this.stanceDipV)*u,this.stanceDip=V(this.stanceDip+this.stanceDipV*u,-.075,.032),Math.abs(this.stanceDip)<6e-4&&Math.abs(this.stanceDipV)<.004&&(this.stanceDip=this.stanceDipV=0),this.swim=d(e.swim&&f,this.swim,5),this.air=d(f&&!e.grounded&&!e.swim&&Math.abs(this.vy)>1.2,this.air,e.grounded?32:11),this.dead+=(+!!s-this.dead)*(i?1:s?1-Math.exp(-7*t):1);let h=s||e.swim||!!e.ride||!!e.tiller||e.using||this.gesture?.n===`throw`||(e.climb??-1)>=0||!!e.cocked;this.setGun(s||e.ride||e.tiller?null:e.gun,e.att??0);let g=!!this.gunId&&!h,_=this.gunId===`pt9`,v=it(e.yaw,this.lastYaw)/Math.max(t,.004);this.lastYaw=e.yaw,this.turnVel+=(V(v,-8,8)-this.turnVel)*a(10);let y=-Math.sin(e.yaw),b=-Math.cos(e.yaw),x=o>.3?(e.vx*y+e.vz*b)/o:1,S=o>.3?(e.vx*-b+e.vz*y)/o:0;e.swim||o<=.35?this.backWalk=!1:x<-.35?this.backWalk=!0:x>-.15&&(this.backWalk=!1);let C=this.backWalk,w=g&&!_&&this.prone<.5?(e.ads?-.42:-.3)*(1-.65*V((o-4.8)/1.4,0,1)):0,T=o>.35,E=0;if(e.ride)this.hipYaw=e.ride.yaw,this.turning=0,this.turnStep=0;else if(T||this.prone>.3||!f){let t=T?e.swim?Math.atan2(-S,x):V(Math.atan2(-S*(C?-1:1),Math.abs(x)),-1.15,1.15)*(1-this.prone):0,n=e.yaw+t+(Math.abs(S)<.4?w*.3:0);this.hipYaw+=it(n,this.hipYaw)*a(e.swim?4:9),this.turning=0,this.turnStep+=(0-this.turnStep)*a(10)}else{let n=e.yaw+w*.55,r=it(n,this.hipYaw);if(e.rest&&Math.abs(this.turnVel)>2.2){let e=r*a(13);this.hipYaw+=e,E=e,this.turning=+(Math.abs(r)>.06),Math.abs(r)>.03&&(this.turnDir=r>0?-1:1)}else{let e=this.crouch>.45?.32:.38;if((Math.abs(r)>e||Math.abs(this.turnVel)>2.4)&&(this.turning=1),this.turning){this.turnDir=r>=0?-1:1;let e=V(Math.abs(r)*5.8+1.35,1.35,6.2);E=V(r,-e*t,e*t),this.hipYaw+=E,Math.abs(r-E)<.018&&Math.abs(this.turnVel)<.35&&(this.turning=0)}}let i=this.turnPhase;if(Math.abs(E)>5e-4)this.turnPhase=(this.turnPhase+Math.abs(E)*1.45)%1,Math.floor(i*2)!==Math.floor(this.turnPhase*2)&&this.steps++;else if(!this.turning){let e=this.turnPhase<.25?0:this.turnPhase<.75?.5:1;this.turnPhase=(this.turnPhase+(e-this.turnPhase)*a(10))%1}this.turnStep+=(+!!this.turning-this.turnStep)*a(11)}if(this.prone>.4&&f&&!e.swim){let n=it(e.yaw,this.bodyYaw),r=V(n,-2.3*t,2.3*t);this.bodyYaw+=r;let i=it(e.yaw,this.bodyYaw);Math.abs(i)>.85&&(this.bodyYaw=e.yaw-Math.sign(i)*.85),T||(this.crawlT=(this.crawlT+Math.abs(r)*.28)%1),this.hipYaw=this.bodyYaw}else this.bodyYaw=e.yaw;let D=it(this.hipYaw,e.yaw),O=this.prone,k=Math.sin(O*Math.PI),A=V(Math.max(this.crouch,k*.92),0,1),j=(T&&f?o:0)/this.size,N=V(j/.9,0,1),ee=V((j-2.4)/1.3,0,1),te=V((j-5.1)/.9,0,1),P=A,ne=(1-this.swim)*(1-this.air),re={idle:ne*(1-P)*(1-N*(1-this.prone)),walk:ne*(1-P)*N*(1-ee)*(1-this.prone),jog:ne*(1-P)*N*ee*(1-te)*(1-this.prone),sprint:ne*(1-P)*N*te*(1-this.prone),crouch:ne*P*(1-N),sneak:ne*P*N,swimIdle:this.swim*(1-V(o/1.2,0,1)),swim:this.swim*V(o/1.2,0,1),air:this.air*(1-this.swim),climb:0},ie=e.climb??-1;if(ie>=0){for(let e of lv)re[e]=0;re.climb=1}let ae=0;for(let e of lv)ae+=this.W[e]+=(re[e]-this.W[e])*a(ie>=0||this.W.climb>.05?18:12);let oe=this.K.gait,se=0,ce=0,le=0;for(let e of uv){let t=this.W[e];se+=t*V(j/dv[e],.62,e===`walk`?1.75:e===`sneak`?2.3:1.5)/oe[e].dur,le+=t*oe[e].v*oe[e].dur,ce+=t}se=ce>.01?se/ce:0;let ue=ce>.01&&se>0&&T?V(o/(le/ce*se),.6,1.9):1,de=this.zed<0&&r&&f&&!e.swim&&!e.sit&&ie<0;this.runK+=((de&&!e.ads&&P<.5?vt.smoothstep(j,1.9,2.4):0)-this.runK)*a(7);let fe=de&&f&&!this.turning?j:0;this.pace+=(fe-this.pace)*a(fe>this.pace?16:T?12:7),de&&T&&O<.3&&(se=e1(this.pace,this.runK,P)*(1+.3*Math.min(.5,Math.abs(this.grade))+.012*e.bag));let pe=e.swim?this.strokeT:O>.3?this.crawlT:this.gait;this.gait=(this.gait+t*se*(C?-1:1)+1)%1,e.swim&&(this.strokeT=(this.strokeT+t*V(o/2.6,0,1))%1);let me=e.swim?this.strokeT:O>.3?(this.crawlT+t*o*1.05)%1:this.gait;Math.floor(pe*2)!==Math.floor(me*2)&&this.steps++;for(let e of lv){let t=this.act[e];t.setEffectiveWeight(this.W[e]/Math.max(.001,ae));let n=oe[e];e===`climb`?(t.timeScale=0,ie>=0&&(t.time=Math.min(.999,ie)*t.getClip().duration)):n?(t.timeScale=0,t.time=(this.gait+n.at)%1*n.dur*.9999):t.timeScale=e===`swim`?V(o/1.7,.7,1.35):e===`swimIdle`?1.1:1}e.cocked?this.gesture={n:`throw`,t:Math.min(.27,(this.gesture?.n===`throw`?this.gesture.t:0)+t),dur:.9}:this.gesture&&(this.gesture.t+=t)>this.gesture.dur&&(this.gesture=null);for(let t of pv){let n=this.act[t],r=t===`drink`?e.using&&!s:this.gesture?.n===t,i=this.over[t]=d(!!r,this.over[t],10);n.setEffectiveWeight(i<.01?0:i*9);let a=n.getClip().duration;t===`drink`?n.time=i<.01?0:(.5-.5*Math.cos(performance.now()*.0016))*a*.72:this.gesture?.n===t&&(n.time=Math.min(.999,this.gesture.t/this.gesture.dur)*a)}let he=this.bones??=Object.values(this.B).map(e=>({bn:e,q:e.quaternion.clone()}));if(!i){for(let e of he)e.bn.quaternion.copy(e.q);this.B.Hips.position.copy(this.hipAt)}this.mixer.update(t);for(let e of he)e.q.copy(e.bn.quaternion);this.hipAt.copy(this.B.Hips.position);let ge=de&&!this.turning&&this.prone<.3&&this.air<.5?(this.W.walk+this.W.jog+this.W.sprint+this.W.sneak)/Math.max(.001,ae)*(1-this.prone)*(1-this.air):0,_e=ge*(1-P);if(_e>.01)for(let e of gv)this.B[e].quaternion.slerp(this.rest[e],_e*.45);if(T){let t=(C?-1:1)*e.vx/o,n=(C?-1:1)*e.vz/o;if(i)this.wayX=t,this.wayZ=n;else{let e=a(12),r=this.wayX+(t-this.wayX)*e,i=this.wayZ+(n-this.wayZ)*e,o=Math.hypot(r,i);o>1e-4?(this.wayX=r/o,this.wayZ=i/o):(this.wayX=t,this.wayZ=n)}}this.grade+=((T&&e.grounded&&o>.8?V(this.vy/o,-.6,.6):0)-this.grade)*a(5),this.root.position.set(e.x,e.y,e.z),this.root.rotation.y=this.prone>.4?this.bodyYaw:e.yaw;let ve=1/Math.max(t,.008),ye=V((e.vx-this.lastVx)*ve,-26,26),be=V((e.vz-this.lastVz)*ve,-26,26);this.lastVx=e.vx,this.lastVz=e.vz,this.lastV=o;let xe=ye*y+be*b,Se=ye*-b+be*y,Ce=ne*(1-this.prone);this.accF+=(V(xe*.016,-.2,.2)*Ce-this.accF)*a(7.5),this.accR+=(V(Se*.016,-.2,.2)*Ce-this.accR)*a(7.5),this.bank+=(V(-v*o*.02+this.accR*.55,-.2,.2)*Ce-this.bank)*a(6.5),this.surge+=(V(this.accF*.8,-.17,.17)*Ce-this.surge)*a(7.5);let we=this.proneVel>=0?vt.smoothstep(this.prone,.14,.96):V(this.prone,0,1)**.85,Te=-1.5*we-(s?1.52*this.dead:0),Ee=this.prone>.05&&r&&!!this.K.ground&&!s,et=0;if(Ee){let t=-Math.sin(this.root.rotation.y),n=-Math.cos(this.root.rotation.y),r=(r,i)=>V(this.K.ground(e.x+t*r-n*i,e.z+n*r+t*i,e.y)-e.y,-.7,.7),i=r(.75,0),o=r(-.85,0);this.slope+=(V(Math.atan2(i-o,1.6),-.6,.6)-this.slope)*a(8),this.roll+=(V(Math.atan2(r(0,.3)-r(0,-.3),.6),-.5,.5)-this.roll)*a(8),et=-Math.sin(this.slope)*.9}else this.slope=this.roll=0;let tt=0,nt=0,rt=14;if(e.ride)tt=V(e.ride.pitch??0,-.7,.7),nt=V(e.ride.roll??0,-.75,.75),rt=18;else if(e.sit){let t=e.sit,n=t.type===void 0?null:w1[t.type],r=n?.bench?.side&&t.seat!==void 0&&n.seats[t.seat]?t.yaw-Math.sign(n.seats[t.seat][0])*Math.PI*.5:t.yaw,i=it(this.root.rotation.y,r),a=Math.cos(i),o=Math.sin(i),s=t.type===5?.9:.82,c=V(t.pitch??0,-.65,.65)*s,l=V(t.roll??0,-.72,.72)*s;tt=c*a-l*o,nt=c*o+l*a,rt=11}else if(e.tiller&&(e.tiller.pitch!==void 0||e.tiller.roll!==void 0)){let t=it(this.root.rotation.y,e.tiller.yaw??this.root.rotation.y),n=Math.cos(t),r=Math.sin(t),i=V(e.tiller.pitch??0,-.6,.6)*.85,a=V(e.tiller.roll??0,-.65,.65)*.85;tt=i*n-a*r,nt=i*r+a*n,rt=10}if(this.vehPitch+=(tt-this.vehPitch)*a(rt),this.vehRoll+=(nt-this.vehRoll)*a(rt),e.ride?(this.pivot.rotation.set(this.vehPitch,0,this.vehRoll),this.pivot.position.set(0,0,0),this.model.rotation.y=cv):(this.pivot.rotation.set(Te-this.surge*.22+this.slope*this.prone+this.vehPitch,0,-this.bank*.24+this.roll*this.prone+this.vehRoll),this.pivot.position.set(0,et*this.prone+.1*we-.06*k*(1-this.crouch)+.12*this.dead+sv*this.swim,.9*we+.14*k+.8*this.dead),this.model.rotation.y=cv+D*(1-this.prone)),this.root.updateMatrixWorld(!0),this.fresh=!0,this.first=!1,s){this.gearUp(e);return}if(!n&&!this.crouch&&!e.ride){g?this.placeGunFar(e):this.gunId&&this.sling(),this.gearUp(e);return}let F=this.B;if(e.ride){this.ridePose(e,t,y,b),this.gearUp(e);return}let I=Y().set(-b,0,y),at=Y().set(y,0,b),ot=r&&!!e.plant&&!!this.K.ground&&e.grounded&&!e.swim&&this.prone<.3,L=this.prone,st=e.sit?0:(this.W.idle+this.W.crouch)/Math.max(.001,ae),ct=e.sit?0:this.W.idle/Math.max(.001,ae)*(g?1:.65),[lt,R]=[this.W.jog/Math.max(.001,ae),this.W.sprint/Math.max(.001,ae)],ut=e.sit?0:lt+R,dt=this.root.rotation.y,ft=Y().set(Math.cos(dt),0,-Math.sin(dt)),z=Y().set(-Math.sin(dt),0,-Math.cos(dt)),pt=performance.now()*.001,mt=!T&&!this.turning&&L<.08&&!e.swim&&!e.sit&&this.zed<0?Math.sin(pt*.72+this.root.id*1.9)*st*(1-P*.65)*(e.ads?.18:1):0;if(L>.02)this.crawl(ft,z,e,o,C,t);else if(r&&(ot||ct>.05||P>.05||this.turnStep>.02||ut>.05||Math.abs(ue-1)>.05||Math.abs(this.landY)>.002||Math.abs(this.stanceDip)>.002)&&this.air<.5&&!e.swim){let n=F.LeftFoot.getWorldPosition(Y()),r=F.RightFoot.getWorldPosition(Y()),i=F.Hips.getWorldPosition(Y());if(T&&ge<.98){let t=e.vx/o,a=e.vz/o;for(let e of[n,r]){let n=(e.x-i.x)*t+(e.z-i.z)*a;e.x+=t*n*(ue-1),e.z+=a*n*(ue-1)}}let s=this.hipYaw,c=-Math.sin(s),l=-Math.cos(s),u=Math.cos(s),d=-Math.sin(s);if(ct>.05){let t=(this.isFemale?.106:.128)*this.size,a=(g&&!_?e.ads?.185:.155:.055)*this.size;for(let[e,o]of[[n,-1],[r,1]])e.x=M(e.x,i.x+o*(u*t-d*a),.82*ct),e.z=M(e.z,i.z+o*(d*t+u*a),.82*ct);i.y+=(g?e.ads?.006:.016:.012)*ct*this.size}let f=!T&&!e.sit?P*(this.W.crouch/Math.max(.001,ae)):0;if(f>.05){let e=(this.isFemale?.098:.116)*this.size,t=.185*this.size;n.x=M(n.x,i.x-u*e+c*t,.68*f),n.z=M(n.z,i.z-d*e+l*t,.68*f),r.x=M(r.x,i.x+u*e-c*t,.68*f),r.z=M(r.z,i.z+d*e-l*t,.68*f)}if(ut>.05){let e=(oe.jog.hip*lt+oe.sprint.hip*R)/ut,t=this.model.scale.y*this.size,n=(i.y-this.root.position.y)/t-e;i.y+=(-n*(.62*lt+.4*R)+.014*ut)*t}let p=this.stride;if(ge>.01){let a=this.size,o=this.pace,s=.34*P*this.model.scale.y+(e.ads?.03:0)*(1-P)+.16*Math.abs(Math.min(0,this.grade))+.05*Math.max(0,this.grade),c=this.gait+this.lame*.05*(1-Math.cos(this.gait*Math.PI*2));p.set(this.frame,{v:o,run:this.runK,low:P,drop:s},c%1);let[l,f]=[this.wayX,this.wayZ],m=M(M(.075,.045,this.runK),.11,P)*a,h=this.root.position;T&&(this.rear=p.foot[0].down&&(!p.foot[1].down||Math.abs(p.foot[0].at)<Math.abs(p.foot[1].at))?0:1);for(let[i,o,s]of[[0,n,-1],[1,r,1]]){let n=T?ge:V(ge*2-(this.rear===i?0:1),0,1),r=p.foot[i],c=this.lock[i],g=h.x+l*r.at*a+u*s*m,_=h.z+f*r.at*a+d*s*m;if(r.down){c.down||(c.x=g+c.ox,c.z=_+c.oz),c.ox=c.x-g,c.oz=c.z-_;let e=Math.hypot(c.ox,c.oz),n=T?.08:.28;if(e>n){let r=(n+(e-n)*Math.exp(-10*t))/e;c.ox*=r,c.oz*=r,c.x=g+c.ox,c.z=_+c.oz}}else{let e=Math.exp(-8*t);c.ox*=e,c.oz*=e}let v=this.spot[i];ot?(v.y!==v.y&&(v.y=v.from=this.K.ground(o.x,o.z,e.y)),r.down?((!c.down||Math.abs(v.y-e.y)>.7)&&this.footing(v,c.x,c.z,l,f,a,e.y),v.from=v.y,v.seen=!1):(c.down||!v.seen)&&(c.down&&(v.from=v.y),r.u>.35&&(v.seen=!0),this.footing(v,g,_,l,f,a,e.y))):v.y=NaN,c.down=r.down,o.x=M(o.x,h.x+l*r.x*a+u*s*m+c.ox,n),o.z=M(o.z,h.z+f*r.x*a+d*s*m+c.oz,n),o.y=M(o.y,h.y+r.y*a,n)}i.x=M(i.x,h.x+u*p.hip.side*a,ge),i.z=M(i.z,h.z+d*p.hip.side*a,ge),i.y=M(i.y,h.y+p.hip.y*a,ge)}let m=this.feet,h=de&&!this.turning&&ge>.004&&(!T||ge<.9)&&m[0]===m[0];for(let[e,i]of[[0,n],[1,r]]){let n=h?Math.hypot(i.x-m[e*2],i.z-m[e*2+1])/Math.max(t,.004):0;m[e*2]=i.x,m[e*2+1]=i.z,this.up[e]+=(Math.min(.07,n*.035)*this.size-this.up[e])*a(n>.3?22:12),i.y+=T&&this.stride.foot[e].down?0:this.up[e]}let v=t=>ot?V(this.K.ground(t.x,t.z,e.y)-e.y,-.38,.38):0,y=ot&&T&&ge>.5;if(y){let t=(t,n)=>{let r=p.foot[t],i=this.spot[t];if(r.down)return i.y-e.y;let a=r.u*r.u*(3-2*r.u),o=M(i.from,i.y,i.y>i.from?Math.min(1,a*1.35):a);return i.y-i.from>.14&&(o=Math.max(o,this.K.ground(n.x+this.wayX*.14,n.z+this.wayZ*.14,e.y)+.02-r.y+this.frame.ankle)),o-e.y},i=e.y-this.gy,[o,s]=[V(t(0,n),-.38,.38),V(t(1,r),-.38,.38)];this.gl+=(o-(this.gl-i))*a(22)-i,this.gr+=(s-(this.gr-i))*a(22)-i}else this.gl+=(v(n)-this.gl)*a(16),this.gr+=(v(r)-this.gr)*a(16);this.gy=e.y;let b=t=>{if(!ot)return[0,0];if(y){let e=this.spot[t===n?0:1];return[e.p,e.r]}let r=V(this.K.ground(t.x+c*.11,t.z+l*.11,e.y)-e.y,-.5,.5),i=V(this.K.ground(t.x-c*.11,t.z-l*.11,e.y)-e.y,-.5,.5),a=V(this.K.ground(t.x+u*.06,t.z+d*.06,e.y)-e.y,-.5,.5),o=V(this.K.ground(t.x-u*.06,t.z-d*.06,e.y)-e.y,-.5,.5);return[V(Math.atan2(r-i,.22),-.38,.38),V(Math.atan2(o-a,.12),-.32,.32)]},[x,S]=b(n),[C,w]=b(r);if(this.glp+=(x-this.glp)*a(y?30:14),this.glr+=(S-this.glr)*a(y?30:14),this.grp+=(C-this.grp)*a(y?30:14),this.grr+=(w-this.grr)*a(y?30:14),y){let e=this.frame;for(let[t,i,a,o]of[[0,n,this.glp,this.glr],[1,r,this.grp,this.grr]]){let n=p.foot[t],r=this.spot[t],[s,c]=[Math.sin(a),Math.cos(a)],l=n.down?n.x-n.at-e.heel-e.ball:-e.ball,f=n.down?n.y-e.ballY:e.ankle-e.ballY,[m,h]=[l*c-f*s-l,l*s+f*c-f];n.down&&(r.ox=m,r.oy=h);let g=n.down?1:n.u,_=this.size*ge,v=M(r.ox,m,g)*_,y=Math.sin(o)*e.ankle*_;i.x+=this.wayX*v+u*y,i.z+=this.wayZ*v+d*y,i.y+=M(r.oy,h,g)*_}}let E=this.turnPhase,D=E<.5?Math.sin(E*2*Math.PI):0,O=E>=.5?Math.sin((E-.5)*2*Math.PI):0,k=(this.turnDir<=0?D:O)*this.turnStep,A=(this.turnDir>0?D:O)*this.turnStep,j=(P>.45?.052:.072)*this.size,N=(A-k)*-.024*this.size,ee=mt*(this.isFemale?.014:.01)*this.size,te=V(-this.crouchVel*.016,0,.048)*Math.sin(this.crouch*Math.PI)*this.size,ne=V(this.crouchVel*.012,0,.036)*Math.sin(this.crouch*Math.PI)*this.size,re=-.018*(k+A)*this.size;if(i.x+=u*(N+ee)+c*(te-ne+this.landY*.34),i.z+=d*(N+ee)+l*(te-ne+this.landY*.34),i.y+=Math.min(0,this.gl,this.gr)*(1-ge)+Math.max(0,Math.min(this.gl,this.gr))-.05*Math.max(0,ue-1)+this.landY+this.stanceDip+re,ge>.01){let e=0,t=(this.frame.thigh+this.frame.shank)*.996*this.size;for(let[a,o,s,c]of[[0,n,this.gl,-1],[1,r,this.gr,1]]){if(!p.foot[a].down)continue;let n=this.frame.jx*this.size,r=(o.x-i.x-u*c*n)**2+(o.z-i.z-d*c*n)**2;e=Math.min(e,o.y+s+Math.sqrt(Math.max(.01,t*t-r))-(i.y+this.frame.jy*this.size))}e=Math.max(e,-.18*this.size),this.sag+=(e-this.sag)*a(e<this.sag?16:9),i.y+=this.sag*ge}else this.sag=0;F.Hips.parent.worldToLocal(i),F.Hips.position.copy(i);let ie=F.LeftFoot.getWorldQuaternion(new mn),se=F.RightFoot.getWorldQuaternion(new mn);if(ge>.01){let e=w0.set(u,0,d).clone(),t=T0.set(c,0,l).clone(),n=new mn().setFromAxisAngle(hv,s-p.hip.turn).multiply(this.rest.Hips);n.premultiply(E0.setFromAxisAngle(t,p.hip.roll)).premultiply(E0.setFromAxisAngle(e,-M(.04,.09,this.runK)*(1-P)));let r=F.Hips.getWorldQuaternion(new mn);this.turnTo(`Hips`,r.slerp(n,_e));for(let[t,r,i,a]of[[0,`Left`,ie,-1],[1,`Right`,se,1]])n.setFromAxisAngle(hv,s-a*.1).multiply(this.rest[r+`Foot`]).premultiply(E0.setFromAxisAngle(e,p.foot[t].pitch)),i.slerp(n,ge)}else this.lock[0].down=this.lock[1].down=!1;if(F.Hips.updateMatrixWorld(!0),n.y+=this.gl+k*j,r.y+=this.gr+A*j,this.turnStep>.01){let e=.042*this.size*this.turnDir;n.x+=c*k*-e*.5-u*k*.024*this.size,n.z+=l*k*-e*.5-d*k*.024*this.size,r.x+=c*A*e*.5+u*A*.024*this.size,r.z+=l*A*e*.5+d*A*.024*this.size}let ce=Y(),le=Y().set(u,0,d),fe=Y().set(c,0,l),pe=T?.5*ge:0,me=M(c,this.wayX,pe),he=M(l,this.wayZ,pe);for(let[e,t,i,a,o,c,l]of[[`Left`,n,ie,-1,this.glp,this.glr,k],[`Right`,r,se,1,this.grp,this.grr,A]]){ce.set(me,.22,he).addScaledVector(w0.set(u,0,d),a*(.06+.17*P)),this.ik(e+`UpLeg`,e+`Leg`,e+`Foot`,t,ce);let n=-l*.22;if((Math.abs(o+n)>.005||Math.abs(c)>.005)&&(i.premultiply(E0.setFromAxisAngle(le,o+n)),i.premultiply(E0.setFromAxisAngle(fe,c))),this.turnTo(e+`Foot`,i),ge>.01){let t=p.foot[a<0?0:1];i.setFromAxisAngle(hv,s-a*.1).multiply(this.rest[e+`ToeBase`]).premultiply(E0.setFromAxisAngle(le,t.pitch+t.toe+o));let n=F[e+`ToeBase`].getWorldQuaternion(new mn);this.turnTo(e+`ToeBase`,n.slerp(i,ge))}}}else this.gl=this.gr=this.glp=this.glr=this.grp=this.grr=0;e.sit&&this.seat(e.sit);let ht=L>.5?0:V(e.pitch,-1.1,1.1)*(1-this.swim);this.lean+=((e.lean??0)-this.lean)*a(11),this.gazeNow+=(V(e.gaze??0,-.55,.55)-this.gazeNow)*a(8);let gt=V((-this.landY-Math.min(0,this.stanceDip))*1.9,0,.72),B=V(this.crouchVel*.038,0,.16),_t=V(-this.crouchVel*.042,0,.18)*Math.sin(this.crouch*Math.PI)-V(this.stanceDip*.9,0,.045),yt=this.proneVel<-.15?-V(-this.proneVel*.08,0,.22)*k:V(this.proneVel*.04,0,.1)*k,bt=(e.rest&&!e.ads&&L<.3&&!P?-.045:(g?(e.ads?.1*(1-P):.02)+.08*ee*N*(1-te*1.6)*(1-_e)-.14*P:-.08*P)+_e*(M(.02+.012*j,.045+.019*j,this.runK)+V(this.grade*.42,-.08,.22)+.018*e.bag))+this.surge*.85+gt+B+_t+yt,xt=!e.swim&&L<.3&&!e.sit&&!e.rest?V(this.turnVel*.095,-.3,.3):0,St=L<.3&&this.swim<=.4?V(-w+this.gazeNow+xt,-.82,.82):0;if(!e.swim){let t=V((w-D)*(1-L),-.68,.68),n=this.bank*.78*(1-L),r=T&&!e.sit&&L<.2&&this.zed<0?Math.sin(this.gait*Math.PI*2)*N*(1-te*.4)*(1-_e):0,i=this.stride,o=_e*(i.hip.turn-i.chest*(g?.3:1)),s=-_e*i.hip.roll*.85,c=r*(this.isFemale?.036:.022),l=r*(g?.025:.055),u=mt*(this.isFemale?.028:.018);if(ov.forEach((e,r)=>{let i=[l*.5,-l*.25,-l*.45][r],a=[c-u,-c*.5+u*.45,-c*.4+u*.55][r];this.spin(e,hv,t*[.26,.34,.4][r]+St*[0,.1,.16][r]+i+o*[.2,.35,.45][r]),this.spin(e,I,(ht*.62-bt)*[.26,.34,.4][r]);let d=(this.lean*.62+n)*[.25,.35,.4][r]+a+s*[.45,.35,.2][r];Math.abs(d)>.002&&this.spin(e,at,d)}),e.sit){let t=e.sit,n=t.type===void 0?null:w1[t.type],r=n?.bench?.side&&t.seat!==void 0&&n.seats[t.seat]?t.yaw-Math.sign(n.seats[t.seat][0])*Math.PI*.5:t.yaw,i=Y().set(-Math.sin(r),0,-Math.cos(r)),o=Y().set(Math.cos(r),0,-Math.sin(r)),s=V(Math.abs(t.speed??0)/14,0,1),c=t.type===5?V((t.steer??0)*s*.14-(t.roll??0)*.18,-.26,.26):V(-(t.steer??0)*s*.14,-.18,.18);this.rideLean+=(c-this.rideLean)*a(7);let l=t.type===5&&!e.ads?V((Math.abs(t.speed??0)-6)/18,0,1)*.16:0;this.rideTuck+=(l-this.rideTuck)*a(6),ov.forEach((e,t)=>{let n=[.28,.34,.38][t];Math.abs(this.rideLean)>.002&&this.spin(e,i,this.rideLean*n),this.rideTuck>.002&&this.spin(e,o,-this.rideTuck*n)})}else if(e.tiller){let t=e.tiller.steer??0,n=e.tiller.roll??0,r=V(-t*.15-n*.2,-.24,.24);this.rideLean+=(r-this.rideLean)*a(6.5),ov.forEach((e,t)=>{let n=[.28,.34,.38][t];Math.abs(this.rideLean)>.002&&this.spin(e,at,this.rideLean*n),t>0&&this.spin(e,hv,-.16*n)})}else this.rideLean+=(0-this.rideLean)*a(8),this.rideTuck+=(0-this.rideTuck)*a(8);if(g&&L<.5&&!e.rest){F.LeftArm.getWorldPosition(S0),F.RightArm.getWorldPosition(x0);let t=V(it(e.yaw+w-_e*this.stride.chest*.35,Math.atan2(S0.z-x0.z,x0.x-S0.x)),-.75,.75)*(T?.78*N:0)*(1-L);this.spin(`Spine1`,hv,t*.48),this.spin(`Spine2`,hv,t*.52)}}if(L>.3){let t=this.crawlT*Math.PI*2,n=V(o/.6,0,1)*L,r=k*.28;for(let[t,n]of[[`Spine`,.03],[`Spine1`,.08],[`Spine2`,.12],[`Neck`,.45+r*.4],[`Head`,.42+r*.6+V(e.pitch,-.3,.6)*.5]])this.spin(t,ft,n*L);let i=V(it(e.yaw,dt),-.68,.68);this.spin(`Spine1`,z,Math.sin(t)*.11*n),this.spin(`Spine2`,hv,Math.sin(t)*.17*n),this.spin(`Neck`,hv,-Math.sin(t)*.1*n+i*.38),this.spin(`Head`,hv,i*.62)}else if(this.swim>.4)this.spin(`Head`,I,.35*V(o/1.2,0,1));else{let t=g&&!_&&e.ads?1:0,n=V(St*.32,-.32,.32),r=V(St*.42,-.45,.45),i=ht*.16+bt*.55+k*.18-t*.04,a=ht*.22+bt*.32+k*.22-t*.06;this.spin(`Neck`,hv,n),this.spin(`Neck`,I,i),this.spin(`Head`,hv,r),this.spin(`Head`,I,a),t&&(this.spin(`Neck`,at,.08),this.spin(`Head`,at,.12)),e.rest&&!e.ads&&(this.spin(`LeftShoulder`,I,.06),this.spin(`RightShoulder`,I,.06))}let Ct=e.tired??0;if(L<.3&&!e.swim&&this.zed<0){let e=1-te*.55,t=Math.sin(performance.now()*.00176+this.root.id*1.13)*(1-Ct*.7)*e;this.spin(`Spine1`,I,t*.01),this.spin(`Spine2`,I,t*.014),this.spin(`LeftShoulder`,at,-t*.009),this.spin(`RightShoulder`,at,t*.009),this.spin(`Neck`,I,-t*.012),this.spin(`Head`,I,-t*.008)}if(Ct>.02&&L<.3&&!e.swim){let e=Math.sin(performance.now()*.0066+this.root.id),t=1-te*.6;this.spin(`Spine`,I,-Ct*(.07+.02*e)*t),this.spin(`Spine2`,I,Ct*.045*e*t),this.spin(`LeftShoulder`,at,-Ct*(.05+.05*e)*t),this.spin(`RightShoulder`,at,Ct*(.05+.05*e)*t),this.spin(`Neck`,I,-Ct*.05*e)}if(this.lame+=((e.limp&&!e.swim&&L<.4?V(o/2,0,1):0)-this.lame)*(1-Math.exp(-6*t)),this.lame>.02){let e=Math.max(0,Math.sin(this.gait*Math.PI*2));this.spin(`Spine`,at,this.lame*(e*.17-.03)),this.spin(`Spine`,I,-this.lame*(.07+e*.08)),this.spin(`Neck`,at,-this.lame*e*.1)}if(this.shoveV+=(-190*this.shove-21*this.shoveV)*u,this.shove=V(this.shove+this.shoveV*u,-.03,.13),this.shove>8e-4&&g){let e=this.shove*(1-.7*L);this.spin(`Spine`,I,e*.3),this.spin(`Spine1`,I,e*.4),this.spin(`Spine2`,I,e*.3),_||this.spin(`Spine2`,hv,-e*.7),this.spin(`Neck`,I,-e*.55),this.spin(`Head`,I,-e*.35)}let wt=this.jolt.length();if(wt>.01){let e=w0.set(this.jolt.z/wt,0,-this.jolt.x/wt).clone();this.spin(`Spine1`,e,wt*.16),this.spin(`Spine2`,e,wt*.2),this.spin(`Head`,e,-wt*.14),this.jolt.multiplyScalar(Math.exp(-8*t))}if(_e>.01&&!g&&!e.using&&!this.gesture)for(let e of[`LeftArm`,`RightArm`])this.spin(e,I,-.2*_e*(1-this.runK));if(this.zed>=0&&!e.swim&&L<.4)this.shamble(e,t,I,at,o);else if(g)this.holdGun(e,t,ee*N,I,w);else if(this.gunId&&this.sling(),e.tiller){let t=Y().set(e.tiller.x,e.tiller.y,e.tiller.z);this.ik(`RightArm`,`RightForeArm`,`RightHand`,t,Y().copy(I).add(w0.set(-y*.6,-.4,-b*.6)));let n=this.K.axes;this.hand(`RightHand`,n.rf,n.rp,Y().set(-y,-.25,-b),Y().copy(I).multiplyScalar(-.7).addScaledVector(hv,-.6));for(let e of[`Index`,`Middle`,`Ring`,`Pinky`])for(let t=1;t<=3;t++)F[`RightHand${e}${t}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),.92)}else if(L>.4&&!e.using)for(let[e,t]of[[`Left`,-1],[`Right`,1]]){F[e+`Arm`].getWorldPosition(x0);let n=Math.sin(this.crawlT*Math.PI*2+(t>0?Math.PI:0))*V(o,0,1),r=Y().copy(x0).addScaledVector(ft,t*.04).addScaledVector(z,.3+n*.2);r.y=this.root.position.y+.05+Math.max(0,n)*.05,this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,r,Y().copy(ft).multiplyScalar(t).addScaledVector(hv,-.6))}else if(r&&ut>.05&&!e.swim&&!e.sit&&!e.using&&!this.gesture&&L<.3&&this.air<.5){let e=Math.cos(this.gait*Math.PI*2-.35),t=.46+.34*te;for(let[n,r]of[[`Left`,-1],[`Right`,1]]){let i=F[n+`Arm`].getWorldPosition(Y()),a=F[n+`ForeArm`].getWorldPosition(Y()),o=F[n+`Hand`].getWorldPosition(Y()),[s,c]=[i.distanceTo(a),a.distanceTo(o)],l=e*r,u=-.24+t*l+(l<0?.12*l:0),d=u+1.52+.3*l;a.copy(i).addScaledVector(hv,-Math.cos(u)*s).addScaledVector(at,Math.sin(u)*s).addScaledVector(I,r*(.15+.03*Math.abs(l))*s);let f=Y().copy(hv).multiplyScalar(-Math.cos(d)).addScaledVector(at,Math.sin(d)).addScaledVector(I,-r*(.16+.2*Math.max(0,l))).normalize(),p=Y().copy(a).addScaledVector(f,c),m=V(ut*1.15,0,1)*(1-P);if(o.lerp(p,m),this.ik(n+`Arm`,n+`ForeArm`,n+`Hand`,o,Y().copy(a).sub(i.add(p).multiplyScalar(.5))),m>.5){let e=this.K.axes;this.hand(n+`Hand`,n===`Left`?e.lf:e.rf,n===`Left`?e.lp:e.rp,f,Y().copy(I).multiplyScalar(-r).addScaledVector(hv,-.25));for(let e of[`Index`,`Middle`,`Ring`,`Pinky`])for(let t=1;t<=3;t++)F[`${n}Hand${e}${t}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),.62+t*.1)}}}else if(!e.swim&&!e.sit&&!e.using&&!this.gesture&&L<.3&&P>.08&&!T){let e=P*(1-L)*V(1-o/.6,0,1),t=F.Hips.getWorldPosition(Y()),n=this.K.axes;for(let[r,i]of[[`Left`,-1],[`Right`,1]]){let a=F[r+`Hand`].getWorldPosition(Y()),o=Y().copy(t).addScaledVector(I,i*(this.isFemale?.21:.24)*this.size).addScaledVector(at,(i<0?.26:.21)*this.size).addScaledVector(hv,(i<0?.07:.03)*this.size);if(a.lerp(o,e*.85),this.ik(r+`Arm`,r+`ForeArm`,r+`Hand`,a,Y().copy(I).multiplyScalar(i*.72).addScaledVector(at,-.55).addScaledVector(hv,-.55)),e>.35){this.hand(r+`Hand`,r===`Left`?n.lf:n.rf,r===`Left`?n.lp:n.rp,Y().copy(at).addScaledVector(hv,-.25),Y().copy(I).multiplyScalar(-i).addScaledVector(hv,-.45));for(let e of[`Index`,`Middle`,`Ring`,`Pinky`])for(let t=1;t<=3;t++)F[`${r}Hand${e}${t}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),.42)}}}this.gearUp(e)}spin(e,t,n){Math.abs(n)<5e-4||(this.B[e].getWorldQuaternion(ev).premultiply(E0.setFromAxisAngle(t,n)),this.turnTo(e,ev))}turnTo(e,t){let n=this.B[e];n.parent.getWorldQuaternion(E0).invert(),n.quaternion.copy(E0.multiply(t)),n.updateMatrixWorld(!0)}crawl(e,t,n,r,i,a){let o=this.B,s=this.prone,c=V(r/.7,0,1);this.crawlT=(this.crawlT+a*r*1.05*(i?-1:1)+1)%1;let l=this.crawlT*Math.PI*2,u=this.root.position.y,d=e=>this.K.ground?u+V(this.K.ground(e.x,e.z,n.y)-n.y,-.7,.7):u;this.spin(`Hips`,t,Math.sin(l)*.17*c*s),this.spin(`Hips`,hv,Math.cos(l)*.12*c*s);for(let[n,r]of[[`Left`,-1],[`Right`,1]]){let i=Math.max(0,Math.sin(l+(r>0?Math.PI:0)))*c;o[n+`Foot`].getWorldPosition(S0),o[n+`UpLeg`].getWorldPosition(x0);let a=Y().copy(x0).addScaledVector(t,-.86+i*.5).addScaledVector(e,r*(.17+i*.16));a.y=d(a)+.09+i*.03,a.lerp(S0,1-s),this.ik(n+`UpLeg`,n+`Leg`,n+`Foot`,a,Y().copy(e).multiplyScalar(r).addScaledVector(hv,-.12));let u=o[n+`Foot`];u.getWorldPosition(x0),o[n+`ToeBase`].getWorldPosition(S0),this.aim(u,o[n+`ToeBase`],Y().copy(x0).addScaledVector(t,-.1).addScaledVector(e,r*.09).addScaledVector(hv,-.05).lerp(S0,1-s))}}sling(){let e=this.B.Spine2;e.getWorldQuaternion(ev),e.getWorldPosition(x0);let t=this.bag.visible;x0.add(w0.set(t?.2:.02,.2,t?-.2:-.19).applyQuaternion(ev)),this.gun.position.copy(this.root.worldToLocal(x0)),ev.multiply(E0.setFromAxisAngle(w0.set(0,0,1),t?.08:.42)).multiply(E0.setFromAxisAngle(w0.set(1,0,0),-Math.PI/2)).multiply(E0.setFromAxisAngle(w0.set(0,0,1),Math.PI/2)),this.root.getWorldQuaternion(E0).invert(),this.gun.quaternion.copy(E0.multiply(ev))}seat(e){let t=this.B,n=e.yaw+V(it(this.hipYaw,e.yaw),-.8,.8);this.pivot.getWorldQuaternion(E0);let r=Y().set(0,1,0).applyQuaternion(E0).normalize(),i=Y().set(-Math.sin(n),0,-Math.cos(n));i.addScaledVector(r,-i.dot(r)).normalize();let a=Y().crossVectors(i,r).normalize(),o=(e,t,n)=>Y().copy(this.root.position).addScaledVector(a,e).addScaledVector(i,n).addScaledVector(r,t),s=e.type===5,c=o(0,e.h,s?-.02:-.04);t.Hips.parent.worldToLocal(c),t.Hips.position.copy(c),t.Hips.updateMatrixWorld(!0);let l=s?.45:.7,u=s?.34:.25;for(let[t,n]of[[`Left`,-1],[`Right`,1]])this.ik(t+`UpLeg`,t+`Leg`,t+`Foot`,o(n*e.w,e.y,e.feet),Y().copy(i).addScaledVector(r,l).addScaledVector(a,n*u))}ridePose(e,t,n,r){let i=this.B,a=e.ride,o=a.type===5,s=a.speed??0,c=a.accel??0,l=a.roll??0,u=a.steer,d=e=>t<=0?1:1-Math.exp(-e*t);this.pivot.getWorldQuaternion(E0);let f=Y().set(1,0,0).applyQuaternion(E0).normalize(),p=Y().set(0,1,0).applyQuaternion(E0).normalize(),m=Y().set(0,0,-1).applyQuaternion(E0).normalize(),h=(e,t,n)=>Y().copy(this.root.position).addScaledVector(f,e).addScaledVector(p,t).addScaledVector(m,n),g=o&&Math.abs(s)<1.3?1:0;this.footDown+=(g-this.footDown)*d(g?7:10);let _=w1[a.type].helm,v=h(0,_?_.hip[0]:.66,_?_.hip[1]:-.12);i.Hips.parent.worldToLocal(v),i.Hips.position.copy(v),i.Hips.updateMatrixWorld(!0);let y=V(Math.abs(s)/14,0,1);for(let[e,t]of[[`Left`,-1],[`Right`,1]]){let n=_?h(t*_.foot[0],_.foot[1],_.foot[2]):h(t*.19,.19,.06);if(o&&t<0&&this.footDown>.005){let e=h(-.34,.04,.04);if(this.K.ground){let t=this.K.ground(e.x,e.z,this.root.position.y+.2);e.y=Math.max(t+.08,Math.min(e.y,t+.14))}n.lerp(e,this.footDown),n.addScaledVector(p,Math.sin(this.footDown*Math.PI)*.05)}let r=o?V((t*u*.65+t*-l*1.15)*y,0,1):0,i=o&&t<0?this.footDown*.35:0,a=Y().copy(m).addScaledVector(p,.35).addScaledVector(f,t*(.35+r*.62+i));this.ik(e+`UpLeg`,e+`Leg`,e+`Foot`,n,a)}let b=o?.21:.12,x=o?V((Math.abs(s)-10)/16,0,1)*.26:0,S=o?V(c*.018,-.14,.12):V(c*.012,-.09,.08);this.rideTuck+=(b+x+S-this.rideTuck)*d(7);let C=o?V(-l*.36+u*y*.16,-.32,.32):V(u*y*.14,-.18,.18);this.rideLean+=(C-this.rideLean)*d(8),ov.forEach((e,t)=>{let n=[.28,.34,.38][t];this.spin(e,f,-this.rideTuck*n),Math.abs(this.rideLean)>.002&&this.spin(e,m,this.rideLean*n)});let w=V(-u*(o?.32:.24)+(o?l*.18:0),-.45,.45);this.rideHeadYaw+=(w-this.rideHeadYaw)*d(10);let T=this.rideTuck*.72,E=o?V(-(-this.vehRoll*.74+this.rideLean*.68),-.48,.48):V(-(-this.vehRoll*.55+this.rideLean*.5),-.32,.32);this.spin(`Neck`,p,this.rideHeadYaw*.42),this.spin(`Neck`,f,T*.48),this.spin(`Neck`,m,E*.4),this.spin(`Head`,p,this.rideHeadYaw*.58),this.spin(`Head`,f,T*.52),this.spin(`Head`,m,E*.6);let D=-u*.42,O=Math.cos(D),k=Math.sin(D),A=Y().copy(m).multiplyScalar(O).addScaledVector(f,-k).normalize(),j=_?_.hand[0]:.31,M=_?_.hand[1]:.885,N=_?_.hand[2]:.44,ee=this.K.axes;for(let[e,t]of[[`Left`,-1],[`Right`,1]]){let n=t<0?a.leftGrip:a.rightGrip,r;if(n)r=Y().set(n.x,n.y,n.z);else{let e=t*j,n=-.06;r=h(e*O-n*k,M,N+.06+e*k+n*O)}let o=Y().copy(f).multiplyScalar(t*.82).addScaledVector(p,-.62).addScaledVector(m,-.18);this.ik(e+`Arm`,e+`ForeArm`,e+`Hand`,r,o);let l=t>0?V(c*.06+V(Math.abs(s)/25,0,1)*.24,0,.45):0,u=Y().copy(A).addScaledVector(p,-.35+l*.72).normalize(),d=Y().copy(p).multiplyScalar(-1).addScaledVector(A,-.35-l*.62).normalize();this.hand(e+`Hand`,t<0?ee.lf:ee.rf,t<0?ee.lp:ee.rp,u,d);for(let t of[`Index`,`Middle`,`Ring`,`Pinky`])for(let n=1;n<=3;n++)i[`${e}Hand${t}${n}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),.95)}}gearUp(e){let t=this.B;if(this.dress&&this.dress.helmet!==!!e.helmet&&(this.dress.helmet=!!e.helmet,this.dress.geo=this.K.avatar.geometry(this.dress.look,this.dress.helmet),this.dress.mesh.geometry=this.dress.geo[Math.min(2,Math.max(0,this.lod))]),this.wearCloth(e.vest,e.bag),this.fist(e),e.helmet){this.helmet.visible=!0,this.wear(1,this.helmet,this.K.helmetGeo,e.helmet),t.Head.getWorldQuaternion(E0),t.Head.getWorldPosition(x0);let n=this.side<0?e.helmet:0;x0.add(w0.set(0,[.11,.108,.11,.112][n],.016).applyQuaternion(E0)),this.helmet.scale.setScalar([.87,.9,.87,.86][n]),this.root.worldToLocal(x0),this.helmet.position.copy(x0),this.root.getWorldQuaternion(ev).invert(),this.helmet.quaternion.copy(ev.multiply(E0))}else this.helmet.visible=!1;if(e.bag){this.bag.visible=!0,this.wear(2,this.bag,this.K.bagGeo,e.bag);let n=[.86,.82,.86,.92][e.bag]??.86,r=this.K.avatar.body(this.dress.look).scale,i=this.vest.skeleton,a=this.K.avatar.D.meta.bones,o=cg(()=>this.K.avatar.torso(this.dress.look),this.K.avatar.cut(this.dress.look)),s=[.073,.05,.073,.125][e.bag]+(e.vest?.022:.004);t.Spine2.updateWorldMatrix(!0,!1),x0.set(0,0,0);for(let e of[`Spine1`,`Spine2`]){let t=a.indexOf(e);w0.set(0,o[0],o[1]+s/r).applyMatrix4(i.boneInverses[t]).applyMatrix4(i.bones[t].matrixWorld),x0.addScaledVector(w0,.5)}t.Spine1.getWorldQuaternion(E0),t.Spine2.getWorldQuaternion(ev),E0.slerp(ev,.5),E0.multiply(ev.setFromAxisAngle(w0.set(1,0,0),o[2])),this.root.worldToLocal(x0),this.bag.position.copy(x0),this.bag.scale.setScalar(n),this.root.getWorldQuaternion(ev).invert(),this.bag.quaternion.copy(ev.multiply(E0))}else this.bag.visible=!1}fist(e){if(!e.mel||this.gunId||e.mode!==4||e.swim||e.ride||e.using){this.toolMesh&&(this.toolMesh.visible=!1);return}let t=this.toolMesh??=(()=>{let e=new F(new O,this.gun.material);return e.castShadow=!0,this.root.add(e),e})();t.visible=!0,t.geometry=Cg(e.mel);let n=this.B.RightHand;n.updateWorldMatrix(!0,!1),n.getWorldQuaternion(E0);let r=w0.copy(this.K.axes.rf).applyQuaternion(E0).normalize(),i=T0.copy(this.K.axes.rp).applyQuaternion(E0).normalize(),a=Y().crossVectors(r,i).normalize(),o=Y().copy(r),s=Y().crossVectors(o,a);n.getWorldPosition(x0).addScaledVector(r,.085).addScaledVector(i,.026),t.position.copy(this.root.worldToLocal(x0)),ev.setFromRotationMatrix(new xt().makeBasis(o,a,s)),this.root.getWorldQuaternion(E0).invert(),t.quaternion.copy(E0.multiply(ev));for(let e of[`Index`,`Middle`,`Ring`,`Pinky`])for(let t=1;t<=3;t++)this.B[`RightHand${e}${t}`]?.quaternion.setFromAxisAngle(w0.set(0,0,1),1.15)}placeGunFar(e){this.gunId&&(this.gun.position.set(.12,1.32*(1-this.prone)+.3*this.prone,-.3-this.prone*.4),this.gun.rotation.set(e.pitch,0,0),this.muzzle.copy(this.gun.position).add(w0.set(0,0,-.7)).applyMatrix4(this.root.matrixWorld))}holdGun(e,t,n,r,i){let a=this.B,o=this.K,s=this.gunId,c=s===`pt9`,l=G[s].kickV;this.recoil*=Math.exp(-13*t);let u=this.prone,d=Math.hypot(e.vx,e.vz);this.cradle+=(+(u>.6&&d>.22&&!e.ads&&this.recoil<.1&&!e.reloading)-this.cradle)*(1-Math.exp(-8*t));let f=u>.5||e.ads?0:e.rest?.92:V(.3+n*.62,0,1);this.low+=((this.recoil>.15?0:f)-this.low)*(1-Math.exp(-(this.recoil>.15?30:9)*t));let p=this.low;this.rlT=e.reloading?this.rlT<0?0:this.rlT+t*1e3/G[s].reload:-1;let m=e.reloading?V(this.rlT,0,1):0,h=(e,t)=>vt.smoothstep(m,e,t),g=h(0,.12)-h(.88,1),_=this.gait*Math.PI*2,v=Math.sin(_)*n*p,y=Math.cos(_*2)*n,b=Math.sin(performance.now()*.0013+this.root.id)*(1-n),x=V(e.pitch,-1.2,1.2);rv.set(x*(1-p*.6)-p*(c?.48:.46)+g*.32+this.recoil*(.02+l*2.2)+b*.008*(1-u)+y*.03*p,e.yaw+p*(c?.1:.58)+v*.12,g*-.42+p*.13+v*.08),tv.setFromEuler(rv),nv.setFromEuler(rv.set(x*(1-u*.4),e.yaw,0)),a.RightArm.getWorldPosition(x0),a.LeftArm.getWorldPosition(S0);let S=C0.addVectors(x0,S0).multiplyScalar(.5).clone(),C=Y();if(c)C.copy(S).add(w0.set(.05,.04-p*.24,-.44+p*.12+this.recoil*.03).applyQuaternion(nv));else{let e=Y().copy(x0).lerp(S,.28),t=Y().copy(S).add(w0.set(.13,0,-.02).applyQuaternion(nv));e.lerp(t,.38),C.copy(e).add(w0.set(.042-p*.02,.055-p*.14+y*.014*p,-.275-p*.02+this.recoil*(.022+l)).applyQuaternion(nv)),C.y=M(C.y,this.root.position.y+.3,u)}if(this.cradle>.01&&!c){let t=Math.sin(this.crawlT*Math.PI*2),n=this.root.rotation.y,r=w0.set(-Math.sin(n),0,-Math.cos(n)),i=Y().copy(S).addScaledVector(r,.27+.1*t).addScaledVector(T0.set(Math.cos(n),0,-Math.sin(n)),.17);i.y=(o.ground?this.root.position.y+V(o.ground(i.x,i.z,e.y)-e.y,-.7,.7):this.root.position.y)+.15+.035*Math.abs(Math.cos(this.crawlT*Math.PI*2)),C.lerp(i,this.cradle),tv.slerp(E0.setFromEuler(rv.set(.06,n+1.12+.42*t,-.35)),this.cradle)}let w=nm[s],T=V(p,0,1),E=Y().set(M(.58,.34,T),M(.14,.06,T),M(-.8,-.94,T)).applyQuaternion(tv).normalize(),D=e=>e.set(w.l[0],w.l[1]-(c?.028:.03),w.l[2]).applyQuaternion(tv).add(C).addScaledVector(E,M(-.082,-.062,T)+this.reach[1]);if(!e.reloading&&this.cradle<.05){let e=S0.distanceTo(a.LeftForeArm.getWorldPosition(w0))+w0.distanceTo(a.LeftHand.getWorldPosition(T0)),t=D(T0).sub(S0),n=t.length()-e*.97;n>0&&C.addScaledVector(t.normalize(),-Math.min(n,.22))}this.gun.position.copy(C),this.root.worldToLocal(this.gun.position),this.root.getWorldQuaternion(ev).invert(),this.gun.quaternion.copy(ev.multiply(tv)),this.muzzle.copy(om(s,this.att,w0)).applyQuaternion(tv).add(C);let O=(e,t,n,r)=>Y().set(e[0]+t,e[1]+n,e[2]+r).applyQuaternion(tv).add(C),k=Y().set(0,-1,0),A=p*n*(1-u),j=Y().copy(r).multiplyScalar(.76+u*.32-.46*A).addScaledVector(k,.85),N=Y().copy(r).multiplyScalar(-.42-u*.35+.26*A).addScaledVector(k,.95),ee=Y().set(-.08,.24,-.96).applyQuaternion(tv);this.ik(`RightArm`,`RightForeArm`,`RightHand`,O(w.r,.024,-.032,.068).addScaledVector(ee,this.reach[0]),j),this.hand(`RightHand`,o.axes.rf,o.axes.rp,ee,Y().set(-1,-.08,.1).applyQuaternion(tv));let te=D(Y());if(g>.01){let t=O([0,-.15,w.r[2]-.13],-.03,-.05,.07),n=a.Hips.getWorldPosition(Y()).addScaledVector(r,-.2).add(w0.set(-Math.sin(e.yaw+i)*.12,.1,-Math.cos(e.yaw+i)*.12)),o=O([-.05,.03,w.r[2]-.08],-.03,-.02,.07);te.lerp(t,h(.02,.14)).lerp(n,h(.2,.36)-h(.42,.6)).lerp(o,h(.68,.78)-h(.86,.94)),m>.9&&te.lerp(D(Y()),h(.9,1))}this.ik(`LeftArm`,`LeftForeArm`,`LeftHand`,te,N),this.hand(`LeftHand`,o.axes.lf,o.axes.lp,E,Y().set(-.12,.98,.1).applyQuaternion(tv));for(let e of[`Left`,`Right`])for(let t of[`Index`,`Middle`,`Ring`,`Pinky`])for(let n=1;n<=3;n++){let r=a[`${e}Hand${t}${n}`];r&&r.quaternion.setFromAxisAngle(w0.set(0,0,1),e===`Right`?t===`Index`?.55:1:[.62,1.05,.72][n-1])}}dispose(){this.auraFx?.dispose(),this.mixer.stopAllAction(),this.body.forEach(e=>e.skeleton.dispose()),this.root.removeFromParent()}},yv=[{name:`ไปตรงนี้`,hue:`#ffe08a`,d:`M7 21V4M7 5h11l-3.2 4L18 13H7`},{name:`ศัตรู`,hue:`#ff6b4d`,d:`M12 5.500a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M12 2.500v6M12 15.500v6M2.500 12h6M15.500 12h6`},{name:`มีของ`,hue:`#7fd6a0`,d:`M4 8.500 12 4.500l8 4v8l-8 4-8-4zM4 8.500l8 4 8-4M12 12.500v8`},{name:`ระวัง`,hue:`#ffb04a`,d:`M12 4 21.500 20H2.500zM12 10v4.500M12 17.200v.300`},{name:`มีรถ`,hue:`#8fc7ff`,d:`M3.500 16.500v-4l2.300-5.500h12.400l2.300 5.500v4zM3.500 12.500h17M6.500 16.500v2.500M17.500 16.500v2.500`},{name:`รวมพล`,hue:`#d9b8ff`,d:`M12 2.500v6.500M9.500 6.500 12 9l2.500-2.500M12 21.500V15M9.500 17.500 12 15l2.500 2.500M2.500 12H9M6.500 9.500 9 12l-2.500 2.500M21.500 12H15M17.500 9.500 15 12l2.500 2.500`}],bv=e=>{let t=Math.floor(Number(e));return t>=0&&t<yv.length?t:0},xv={side:6,goal:40,time:480,back:4,safe:2.4},Sv=[{id:`assault`,name:`จู่โจม`,note:`ปืนเล็กกล 5.56 คุมง่าย ยิงได้ทุกระยะ`,gun:`ac5`,att:xd.comp|xd.grip,scope:2,nade:{frag:1,smoke:1}},{id:`raider`,name:`บุกเร็ว`,note:`ปืนกลมือซองยาว 45 นัด เหมาะในบังเกอร์`,gun:`sl9`,att:0,scope:2,nade:{flash:2,frag:1}},{id:`heavy`,name:`หนัก`,note:`ปืนกลเบา 75 นัด ต้องย่อหรือหมอบถึงจะนิ่ง`,gun:`lm5`,att:xd.grip,scope:2,nade:{frag:2}},{id:`breach`,name:`ทะลวง`,note:`ลูกซองปั๊ม ระยะประชิดล้มในนัดสองนัด`,gun:`sg12`,att:0,scope:0,nade:{flash:1,fire:1}},{id:`marks`,name:`แม่นปืน`,note:`ปืนซุ่มยิงกึ่งอัตโนมัติ กล้อง 4 เท่า`,gun:`dm7`,att:0,scope:4,nade:{smoke:2}},{id:`sniper`,name:`ซุ่มยิง`,note:`ปืนซุ่มยิงลูกเลื่อน ยิงช้าแต่แรงที่สุด`,gun:`sn8`,att:0,scope:8,nade:{smoke:1}}],Cv=new WeakMap;function wv(e){let t=Cv.get(e);if(t)return t;let n={x:[],z:[],e:[]},r=[];e.roads.forEach((e,t)=>{let i=e.pts.length/2,a=-1;for(let o=0;o<i;o+=4){let s=Math.min(o,i-1),c=n.x.length;if(n.x.push(e.pts[s*2]),n.z.push(e.pts[s*2+1]),n.e.push([]),r.push(t),a>=0){let e=Math.hypot(n.x[c]-n.x[a],n.z[c]-n.z[a]);n.e[c].push([a,e]),n.e[a].push([c,e])}a=c}});for(let e=0;e<n.x.length;e++)for(let t=e+1;t<n.x.length;t++){if(r[e]===r[t])continue;let i=Math.hypot(n.x[e]-n.x[t],n.z[e]-n.z[t]);i<11&&(n.e[e].push([t,i+2]),n.e[t].push([e,i+2]))}return Cv.set(e,n),n}function Tv(e,t,n,r,i){let a=wv(e),o=(e,t)=>{let n=0,r=1e9;for(let i=0;i<a.x.length;i++){let o=(a.x[i]-e)**2+(a.z[i]-t)**2;o<r&&(r=o,n=i)}return n},s=o(t,n),c=o(r,i),l=new Float64Array(a.x.length).fill(1e9),u=new Int32Array(a.x.length).fill(-1),d=[[0,s]];for(l[s]=0;d.length;){let e=0;for(let t=1;t<d.length;t++)d[t][0]<d[e][0]&&(e=t);let[t,n]=d[e];if(d[e]=d[d.length-1],d.pop(),n===c)break;if(!(t>l[n]))for(let[e,r]of a.e[n])t+r<l[e]&&(l[e]=t+r,u[e]=n,d.push([l[e],e]))}let f=[];for(let e=c;e>=0;e=u[e])f.push({x:a.x[e],z:a.z[e]});return f.reverse(),f.map((e,t)=>{let n=f[Math.max(0,t-1)],r=f[Math.min(f.length-1,t+1)],i=Math.hypot(r.x-n.x,r.z-n.z)||1;return{x:e.x+(r.z-n.z)/i*1.7,z:e.z-(r.x-n.x)/i*1.7}})}function Ev(e){let t=dt(e^15470)();return t<.45?`clear`:t<.66?`golden`:t<.81?`mist`:`rain`}var ey={clear:1,golden:.95,mist:.55,rain:.75,night:.5},ty=[{calm:95,warn:48,n:6,dps:.55},{calm:45,warn:42,n:4,dps:.95},{calm:36,warn:38,n:3,dps:1.7},{calm:30,warn:36,n:3,dps:2.6},{calm:26,warn:34,n:3,dps:3.7},{calm:24,warn:32,n:2,dps:4.8}],ny={calm:30,close:62,dps:5.4},ry=.32,iy={first:.22,full:22},ay=e=>iy.first+(1-iy.first)*V(e/iy.full,0,1),oy=.5,sy=(e,t,n)=>{if(e.ring!==void 0)return Math.hypot(t-e.x,n-e.z)>e.ring;let r=pn(t,n);return e.shut>>r&1?!0:e.k>=1?!1:e.k<=.001||!!(e.shut>>pn(e.x+(t-e.x)/e.k,e.z+(n-e.z)/e.k)&1)},cy=new WeakMap;function ly(e){let t=cy.get(e);if(t)return t;let n=_n.length,r=new Int8Array(16384).fill(-1),i={near:Array.from({length:n},()=>[]),land:Array(n).fill(0),spots:Array.from({length:n},()=>[])};for(let t=0;t<128;t++)for(let n=0;n<128;n++){let a=(n+.5)*16-1024,o=(t+.5)*16-1024,s=e.heightAt(a,o);if(s<.4||ti(a,o,3))continue;let c=pn(a,o);r[t*128+n]=c,i.land[c]++,s>2.4&&s<40&&i.spots[c].push([a,o])}let a=new Map;for(let e=0;e<127;e++)for(let t=0;t<127;t++){let n=r[e*128+t];if(!(n<0)){for(let i of[r[e*128+t+1],r[(e+1)*128+t]])if(i>=0&&i!==n){let e=Math.min(n,i)*64+Math.max(n,i);a.set(e,(a.get(e)??0)+1)}}}for(let[e,t]of a)t>=5&&(i.near[e>>6].push(e&63),i.near[e&63].push(e>>6));return cy.set(e,i),i}var uy=class{constructor(e,t){this.w=e,this.rng=dt(t^20979);let n=ly(e),r=_n.length,i=_n.map((e,t)=>t).filter(e=>!_n[e].sea&&n.near[e].length>1&&n.spots[e].length>90);this.eye=i[Math.floor(this.rng()*i.length)],this.plan=Array(r).fill(ty.length);let a=new Set(_n.map((e,t)=>t)),o=_n[this.eye],s=_n.map(e=>Math.hypot(e.x-o.x,e.z-o.z)+this.rng()*330+(e.sea?5e3:0));ty.forEach((e,t)=>{let r=t===ty.length-1?a.size-1:e.n;for(;r-->0&&a.size>1;){let e=[...a].filter(e=>e!==this.eye&&this.holds(a,e,n)).sort((e,t)=>s[t]-s[e])[0]??[...a].find(e=>e!==this.eye);this.plan[e]=t,a.delete(e)}}),this.z={shut:0,soon:0,phase:0,t:ty[0].calm,dps:ty[0].dps,k:1,x:0,z:0}}holds(e,t,n){if(_n[t].sea)return!0;let r=new Set([this.eye]),i=[this.eye];for(;i.length;)for(let a of n.near[i.pop()])a!==t&&e.has(a)&&!r.has(a)&&(r.add(a),i.push(a));for(let n of e)if(n!==t&&!_n[n].sea&&!r.has(n))return!1;return!0}step(e){let t=this.z;if(t.phase<ty.length){if(t.t-=e,t.t>0)return;let n=ty[t.phase];if(!t.soon){for(let e=0;e<this.plan.length;e++)this.plan[e]===t.phase&&(t.soon|=1<<e);t.t=n.warn;return}if(t.shut|=t.soon,t.soon=0,t.dps=n.dps,t.phase++,t.phase<ty.length)t.t=ty[t.phase].calm;else{let e=ly(this.w).spots[this.eye],n=_n[this.eye],r=1e9;for(let[i,a]of e){let e=Math.hypot(i-n.x,a-n.z)*(.5+this.rng())+(this.w.clear(i,this.w.heightAt(i,a)+1.2,a,i,this.w.heightAt(i,a)+12,a)?0:400);e<r&&pn(i,a)===this.eye&&(r=e,t.x=i,t.z=a)}t.t=ny.calm+ny.close}}else t.t<=0?t.dps=Math.min(24,t.dps+ry*e):(t.t=Math.max(0,t.t-e),t.t<ny.close&&(t.dps=ny.dps,t.k=V(t.t/ny.close,0,1)))}dry(e,t){let n=this.z;if(sy(n,e,t))return 0;let r=this.plan[pn(e,t)];if(r>=ty.length){if(n.phase<ty.length)return 900;let r=0,i=n.k;for(let a=0;a<7;a++){let a=(r+i)/2;sy({...n,k:a},e,t)?r=a:i=a}return Math.max(0,n.t-i*ny.close)}let i=n.t+(n.soon?0:ty[n.phase].warn);for(let e=n.phase+1;e<=r;e++)i+=ty[e].calm+ty[e].warn;return i}haven(e,t,n,r){let i=this.z,a=ly(this.w);if(i.phase>=ty.length){let e=a.spots[this.eye],t=Math.max(0,i.k*.8-.05),n=e[Math.floor(r()*e.length)]??[i.x,i.z];return{x:i.x+(n[0]-i.x)*t+(r()-.5)*6,z:i.z+(n[1]-i.z)*t+(r()-.5)*6}}let o=this.eye,s=1e9;for(let c=0;c<this.plan.length;c++){if(this.plan[c]<Math.min(ty.length,i.phase+n)||!a.spots[c].length)continue;let l=Math.hypot(_n[c].x-e,_n[c].z-t)*(.8+r()*.4);l<s&&(s=l,o=c)}let c=a.spots[o][0]??[_n[o].x,_n[o].z],l=1e9;for(let n=0;n<5;n++){let n=a.spots[o][Math.floor(r()*a.spots[o].length)],i=Math.hypot(n[0]-e,n[1]-t);i<l&&(l=i,c=n)}return{x:c[0],z:c[1]}}},dy={[pr.wood]:.13,[pr.metal]:.03,[pr.goods]:.16,[pr.steel]:.065},fy={[pr.wood]:.27,[pr.metal]:.07,[pr.goods]:.32,[pr.plaster]:.06,[pr.steel]:.125},py={[pr.wood]:.42,[pr.metal]:.11,[pr.goods]:.5,[pr.plaster]:.15,[pr.steel]:.16},my={ac5:fy,ac7:py,rf5:fy,dm7:py,sn8:{[pr.wood]:.6,[pr.metal]:.18,[pr.goods]:.75,[pr.plaster]:.23,[pr.brick]:.16,[pr.steel]:.25},sm9:dy,sl9:dy,sg12:{[pr.wood]:.06,[pr.goods]:.08},pt9:dy,lm5:fy,hm7:py},hy={};function gy(e,t,n,r,i,a){if(n.kind!==1)return null;let o=my[t][n.mat];if(!o)return null;let s=o+.012,c=n.x+r*s,l=n.y+i*s,u=n.z+a*s,d=e.raycast(c,l,u,-r,-i,-a,s,hy,!0);if(!d)return null;let f=s-d.t;return f>o?null:{x:n.x+r*(f+.01),y:n.y+i*(f+.01),z:n.z+a*(f+.01),keep:.9-f/o*.45,t:f}}var _y=(e,t,n,r)=>e.kind!==2&&e.mat!==pr.wood&&e.mat!==pr.goods&&Math.abs(t*e.nx+n*e.ny+r*e.nz)<.24,vy={arm:.56,leg:.5},yy={drip:.45,clot:16,floor:15,most:2,leg:24,arm:18,sore:7,open:15,limp:4.1},by=.95,xy=.9,Sy=1.52,Cy=(e,t,n)=>e.clear(t.x,t.y+.72,t.z,n.x,n.y+.72,n.z);function wy(e,t,n,r,i){let a=i.y+1.45;if(e.clear(i.x,a,i.z,t,n+xy,r))return null;let o=i.x-t,s=i.z-r,c=Math.hypot(o,s)||1;if(e.clear(i.x,a,i.z,t,n+Sy,r))return{x:t,y:n,z:r,low:!0,px:t,pz:r,side:0};for(let l of[1,-1]){let u=t-s/c*by*l,d=r+o/c*by*l,f=e.groundAt(u,d,n+.5,.2);if(!(Math.abs(f-n)>.45||!Ce(e,u,f,d,1.6,.28)||!e.clear(i.x,a,i.z,u,f+1.35,d)))return{x:t,y:n,z:r,low:!1,px:u,pz:d,side:l}}return null}function Ty(e,t,n,r,i,a,o){let s=n[0],c=Math.hypot(s.x-t.x,s.z-t.z),l=a()*6.283,u=null,d=1e9,f=(r,l,f)=>{if(e.heightAt(r,l)<.15||o?.(r,l))return;let p=e.groundAt(r,l,t.y+1.1,.22);if(Math.abs(p-t.y)>1.4+f*.18)return;let m=Math.hypot(s.x-r,s.z-l);if(m<6)return;let h=f*1.1+Math.abs(m-(c-i))*.55+a()*2.5;if(h>=d||!Ce(e,r,p,l,1.25,.34-.04))return;let g=wy(e,r,p,l,s);if(!(!g||f>.6&&!Cy(e,t,g))){for(let t=1;t<n.length;t++)e.clear(n[t].x,n[t].y+1.45,n[t].z,r,p+xy,l)&&(h+=9);h<d&&(d=h,u=g)}};f(t.x,t.z,0);let p={t:0,x:0,y:0,z:0,nx:0,ny:0,nz:0,kind:0,mat:0},m=r>9?18:12;for(let n=0;n<m;n++){let i=l+n/m*6.283,a=Math.cos(i),o=Math.sin(i);if(!e.raycast(t.x,t.y+.55,t.z,a,0,o,r,p,!0)||p.kind===0)continue;let c=p.x-s.x,u=p.z-s.z,d=Math.hypot(c,u)||1;for(let e of p.kind===2?[.75,1.1]:[.5,1.2]){let n=p.x+c/d*e+p.nx*.2,r=p.z+u/d*e+p.nz*.2;f(n,r,Math.hypot(n-t.x,r-t.z))}let h=p.x+p.nx*.45+p.nz*1.6*(n&1?1:-1),g=p.z+p.nz*.45-p.nx*1.6*(n&1?1:-1);f(h,g,Math.hypot(h-t.x,g-t.z))}return u}var Ey=e=>e>2.6?0:.3*(1-e/2.6)+.05,e2=(e,t)=>Math.max(0,e-t*(.22+e*.25)),t2=e=>1+V(e,0,1)*1.7;function n2(e,t,n,r,i,a){let o=i&&n<e.heightAt(t,r)+.35?e.brush(t,r):0,s=1-V(a/1.6,0,1);return i===2?(.42-.24*Math.min(1.2,o))*(1-.3*s):i===1?(.74-.2*Math.min(1.3,o))*(1-.18*s):1-.14*s}var r2=16,i2=128,a2=new WeakMap;function o2(e){let t=a2.get(e);if(t)return t;let n=new Float32Array(16384);for(let t=0;t<i2;t++)for(let r=0;r<i2;r++){let i=1,a=0,o=1e9,s=-1e9;for(let n=0;n<3;n++)for(let c=0;c<3;c++){let l=(r+.17+n*.33)*r2-1024,u=(t+.17+c*.33)*r2-1024,d=e.heightAt(l,u);d<-.8&&a++,o=Math.min(o,d),s=Math.max(s,d),e.forCyls(l,u,l,u,t=>{e.cyl[t*6+5]===3&&e.cyl[t*6+2]>4&&Math.hypot(e.cyl[t*6]-l,e.cyl[t*6+1]-u)<e.cyl[t*6+2]+2&&(i=1e4)})}i+=Math.max(0,(s-o)/r2-.35)*14,a&&(i+=a>5?40:a*3),n[t*i2+r]=i}return a2.set(e,n),n}var s2=new Float32Array(16384),c2=new Int32Array(16384),l2=new Int32Array(16384),u2=new Int32Array(16384),d2=0;function f2(e,t,n,r,i){let a=o2(e),o=e=>V(Math.floor((e+1024)/r2),0,127),s=o(n)*i2+o(t),c=o(i)*i2+o(r);if(s===c||p2(a,t,n,r,i))return[];d2++;let l=c%i2,u=Math.floor(c/i2),d=[],f=[],p=(e,t)=>{let n=d.length;for(d.push(e),f.push(t);n>0;){let e=n-1>>1;if(f[e]<=f[n])break;[d[e],d[n]]=[d[n],d[e]],[f[e],f[n]]=[f[n],f[e]],n=e}},m=()=>{let e=d[0],t=d.pop(),n=f.pop();if(d.length){d[0]=t,f[0]=n;let e=0;for(;;){let t=e*2+1,n=e;if(t<d.length&&f[t]<f[n]&&(n=t),t+1<d.length&&f[t+1]<f[n]&&(n=t+1),n===e)break;[d[n],d[e]]=[d[e],d[n]],[f[n],f[e]]=[f[e],f[n]],e=n}}return e};l2[s]=d2,s2[s]=0,c2[s]=-1,p(s,0);let h=!1;for(;d.length;){let e=m();if(u2[e]===d2)continue;if(u2[e]=d2,e===c){h=!0;break}let t=e%i2,n=Math.floor(e/i2);for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){if(!i&&!r||t+i<0||n+r<0||t+i>=i2||n+r>=i2)continue;let o=e+r*i2+i;if(u2[o]===d2||i&&r&&(a[e+i]>1e3||a[e+r*i2]>1e3))continue;let s=s2[e]+(i&&r?1.414:1)*(a[o]+a[e])*.5;(l2[o]!==d2||s<s2[o])&&(l2[o]=d2,s2[o]=s,c2[o]=e,p(o,s+Math.hypot(t+i-l,n+r-u)))}}if(!h)return[];let g=[];for(let e=c;e>=0;e=c2[e])g.push({x:(e%i2+.5)*r2-1024,z:(Math.floor(e/i2)+.5)*r2-1024});g.reverse();let _=[],v={x:t,z:n};for(let e=1;e<g.length-1;e++)p2(a,v.x,v.z,g[e+1].x,g[e+1].z)||(_.push(g[e]),v=g[e]);return _}function p2(e,t,n,r,i){let a=Math.hypot(r-t,i-n),o=Math.ceil(a/7);for(let a=1;a<o;a++){let s=V(Math.floor((t+(r-t)*a/o+1024)/r2),0,127);if(e[V(Math.floor((n+(i-n)*a/o+1024)/r2),0,127)*i2+s]>3.2)return!1}return!0}var m2=28,h2=new WeakMap,g2=e=>{let t=h2.get(e);return t||h2.set(e,t=new _2(e)),t},_2=class{constructor(e){this.maps=new Map,this.todo=[],this.w=e,this.houses=e.buildings.filter(e=>e.type!==`prop`&&e.prefab.nav.length>0)}inside(e,t,n){for(let r of this.houses)if(Math.abs(e-r.x)<r.hw+.3&&Math.abs(n-r.z)<r.hd+.3&&t>r.y-.6)return r;return null}path(e,t,n,r,i){let a=this.maps.get(e),o=e.prefab.nav.map(t=>{let[n,r]=this.w.rot(t.out[0],t.out[1],e.q);return{x:e.x+n,z:e.z+r}});if(!a){let t=Math.max(e.hw+1.5,...o.map(t=>Math.abs(t.x-e.x)+1.5)),n=Math.max(e.hd+1.5,...o.map(t=>Math.abs(t.z-e.z)+1.5));if(a=new o1(this.w,e.x,e.z,Math.ceil(Math.max(t,n)),o[0],[t,n],!0),this.maps.set(e,a),this.todo.push(a),this.maps.size>m2){for(let[e,t]of this.maps)if(t!==a&&t.ready){this.maps.delete(e);break}}}if(!a.ready)return null;let s=e=>Math.hypot(e.x-t,e.z-r)+Math.hypot(e.x-i.x,e.z-i.z);for(let e of o.sort((e,t)=>s(e)-s(t)).slice(0,3)){let i=a.path(t,n,r,e.x,this.w.heightAt(e.x,e.z),e.z);if(i.length)return i}return[]}step(e){if(!this.todo.length)return;let t=performance.now()+e;for(;this.todo.length&&performance.now()<t;)(!this.todo[0].job||this.todo[0].job.next().done)&&this.todo.shift()}},X={wait:0,ground:4,dead:5},v2=[`ตามมา`,`ขอความช่วยเหลือ`,`ศัตรูอยู่ใกล้`,`รับทราบ`],y2=100;function b2(e,t=0){let n=e.cur<3?e.guns[e.cur]:null,r=e.stance|(e.ads?4:0)|(e.reloadAt?8:0)|(e.useAt?16:0)|(e.swim?32:0)|e.mode<<6|(e.grounded?512:0)|(e.lean<0?1024:e.lean>0?2048:0)|(e.knock?4096:0)|(e.reviving>=0?8192:0)|(e.climb?16384:0)|(e.cocked?32768:0)|(e.puff?65536:0)|(e.legAt>t&&e.legAt>0?131072:0)|(e.bleed&&!e.knock?262144:0);return[e.idx,Math.round(e.x*y2),Math.round(e.y*y2),Math.round(e.z*y2),Math.round(e.yaw*1e3),Math.round(e.pitch*1e3),r,n?vf(n.id)|(n.att??0)<<5:e.cur===3&&e.mel?vf(e.mel):-1,e.vest|e.helmet<<2|e.bag<<4,Math.ceil(e.hp),e.veh<0?0:e.veh*8+e.seat+1,e.at?V(Math.round((t-e.at)*1e3),0,900):0]}function x2(e,t){let n=e[t+6],r=e[t+8];return{age:e[t+11]/1e3,climb:!!(n&16384),cocked:!!(n&32768),puff:!!(n&65536),limp:!!(n&131072),drip:!!(n&262144),idx:e[t],x:e[t+1]/y2,y:e[t+2]/y2,z:e[t+3]/y2,yaw:e[t+4]/1e3,pitch:e[t+5]/1e3,stance:n&3,ads:!!(n&4),reloading:!!(n&8),using:!!(n&16),swim:!!(n&32),mode:n>>6&7,grounded:!!(n&512),lean:n&1024?-1:n&2048?1:0,knock:!!(n&4096),gun:e[t+7]>=0&&ud(_f[e[t+7]&31])?_f[e[t+7]&31]:null,mel:e[t+7]>=0&&vd(_f[e[t+7]&31])?_f[e[t+7]&31]:null,att:e[t+7]>=0?e[t+7]>>5:0,vest:r&3,helmet:r>>2&3,bag:r>>4&3,hp:e[t+9],veh:e[t+10]?e[t+10]-1>>3:-1,seat:e[t+10]?e[t+10]-1&7:0}}var S2=`เสือดำ.ขุนเดช.น้องมายด์.หมูกรอบ.พี่บอย.ลุงพล.กระทิง.แม่นปืน191.สายซุ่ม.ไอ้ขวัญ.มะระ.ทองดี.NongPloy.KhunSuk.Tiger99.SomTum.Mhee.BangRak.PadThai.TukTuk.Songkran.Kwan.Nemo.Falcon.Rider.Cobra.Ranger.ChaYen.Muay.Phoenix.Pakdee.Singto.ฟ้าคราม.เจ้าขุน.นายฮ้อย.ต้นกล้า.เมฆา.ข้าวโพด.ปลาทู.หนุ่มสุพรรณ.ใบเตย.บ่าวอีสาน.JaoSua.ThongThai.NightOwl.Viper.Mango.DuriaN.Kraken.Storm`.split(`.`),C2=14.5,w2=40,T2=3.2,E2={easy:{cut:.42,wild:6,calm:3.4,gang:1,react:.7,head:1},normal:{cut:.6,wild:3.6,calm:2.6,gang:2,react:.4,head:1.25},hard:{cut:.85,wild:1.5,calm:1.4,gang:3,react:.1,head:1.8}},e4=class{constructor(e,t){this.t=0,this.phase=`lobby`,this.players=[],this.loot=new Map,this.taken=[],this.dropped=[],this.storm=null,this.fleet=[],this.wish=new Map,this.nades=[],this.bullets=[],this.closed=new Set,this.vans=[],this.vehicles=[],this.events=[],this.startAt=0,this.endAt=0,this.lootId=1e5,this.nadeId=1,this.nextVan=1e9,this.lootGrid=new Map,this.noise=[],this.score=[0,0],this.horde=null,this.key=(e,t)=>Math.floor((e+1024)/16)*200+Math.floor((t+1024)/16),this.sight=1,this.duelAt=-9,this.duelK=.17,this.fires=[],this.smokes=[],this.roofAt=new Float64Array(256).fill(-9),this.roofOn=new Uint8Array(256),this.field=t.game===`tdm`,this.world=e,this.out=g2(e),this.opt=t,this.rng=dt(t.seed),this.countdown=t.lobby,this.sight=ey[Ev(t.seed)];let n=t.game===`zom`;if(!this.field&&!n)for(let n of Cf(e,t.seed))this.addLoot(n);this.zone={shut:0,soon:0,phase:0,t:1e6,dps:0,k:1,x:0,z:0,ring:1e5},n?(this.horde=new b1(this),Object.assign(this.zone,{x:l1.x,z:l1.z,ring:l1.r,dps:9})):this.field||(this.vehicles=a0(e,t.seed),this.storm=new uy(e,t.seed),this.zone=this.storm.z)}addLoot(e){this.loot.set(e.id,e);let t=this.key(e.x,e.z),n=this.lootGrid.get(t);n?n.push(e.id):this.lootGrid.set(t,[e.id])}removeLoot(e){let t=this.loot.get(e);if(!t)return;this.loot.delete(e);let n=this.lootGrid.get(this.key(t.x,t.z));n&&n.splice(n.indexOf(e),1),e<1e5?this.taken.push(e):this.dropped=this.dropped.filter(t=>t.id!==e),this.events.push({k:`lt`,id:e})}lootNear(e,t,n,r){for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let o=this.lootGrid.get(this.key(e+i*16,t+a*16));if(o)for(let i of o){let a=this.loot.get(i);Math.hypot(a.x-e,a.z-t)<n&&r(a)}}}dropLoot(e,t,n,r,i,a,o,s,c){let l={id:this.lootId++,x:Math.round(e*100)/100,y:Math.round(t*100)/100,z:Math.round(n*100)/100,item:r,n:i,mag:a,scope:o,...s?{att:s}:{}};this.addLoot(l),this.dropped.push(l),this.events.push({k:`ld`,l:c?{...l,f:c}:l})}addPlayer(e,t,n,r,i=0,a=-1){let o=this.players.length;this.field&&(r??=this.thinSide()),this.horde&&(r??=0);let s={idx:o,id:e,name:t,bot:n,team:r??o,look:i,x:0,y:0,z:0,vx:0,vy:0,vz:0,grounded:!0,stance:0,swim:!1,yaw:0,pitch:0,mode:X.wait,hp:100,boost:0,mel:null,calm:0,vest:0,vestDur:0,helmet:0,helmetDur:0,bag:0,guns:[null,null,null],cur:3,inv:{},ads:!1,lean:0,kills:0,dmgDone:0,headshots:0,reloadAt:0,useAt:0,useItem:null,lastShot:-9,lastLoud:-9,shotSeq:0,airY:0,rtt:80,hist:new Float64Array(240),hp0:0,histN:0,veil:1,veilAt:0,lastHitBy:-1,diedAt:0,place:0,connected:!0,radioAt:-9,landAt:0,away:!1,ai:null,lastIn:0,bud:6,at:0,co:NaN,bleed:0,clotAt:0,legAt:0,armAt:0,wet:0,mt:0,mx:0,mz:0,fixAt:-9,veh:-1,seat:0,snaps:0,hitCar:-9,climb:!1,cocked:!1,puff:!1,zed:a,kit:0,backAt:0,safe:0,hurtAt:-99,deaths:0,knockHow:`zone`,knock:!1,knocks:0,knockBy:-1,reviving:-1,reviveAt:0},c=E1(this.world),l=this.players.filter(e=>e.team===s.team&&e.mode===X.wait),u=this.players.length?s.team*5%11-5:0,d=l.length?0:u*3.9+(this.rng()-.5)*2,f=l.length?0:(this.rng()-.6)*6,p=l.length*1.9+s.team;if(s.x=(l[0]?.x??c.x-c.lz*d+c.lx*f)+(l.length?Math.cos(p)*1.9:0),s.z=(l[0]?.z??c.z+c.lx*d+c.lz*f)+(l.length?Math.sin(p)*1.9:0),s.y=this.world.groundAt(s.x,s.z,this.world.heightAt(s.x,s.z)+2),s.yaw=c.yaw+(n?(this.rng()-.5)*2.6:0),this.field&&this.stand(s),this.horde){let e=o*1.6;s.x=l1.x+Math.cos(e)*2.4,s.z=l1.z+Math.sin(e)*2.4,s.y=this.world.heightAt(s.x,s.z)}return n&&(s.ai=this.newBrain()),this.players.push(s),a<0&&this.events.push({k:`ros`,list:this.roster()}),s}roster(){return this.players.map(e=>this.horde?[e.idx,e.name,e.team,+!!e.bot,e.look,e.kills,0,e.zed+1]:this.field?[e.idx,e.name,e.team,+!!e.bot,e.look,e.kills,e.deaths]:[e.idx,e.name,e.team,+!!e.bot,e.look])}newBrain(){let e=this.opt.level===`easy`?.18:this.opt.level===`normal`?.45:.75;return{skill:V(e+(this.rng()-.5)*.3,.05,1),trail:[],bound:null,laid:-9,goal:null,path:[],target:-1,seenAt:0,sawAt:0,lx:0,ly:0,lz:0,think:this.rng(),flee:!1,exit:!1,outAt:0,need:0,needAt:0,tries:0,side:1,jamAt:-99,hold:0,strafe:1,blind:0,strafeAt:0,burst:0,burstAt:0,stuck:0,px:0,pz:0,looted:0,lootGoal:0,wander:0,errX:0,errY:0,alert:0,heading:0,drive:null,car:-1,noCar:35+this.rng()*80,route:[],rev:0,jam:0,jams:0,order:null,close:0,lockAt:0,post:null,press:0,nerve:this.rng(),cover:null,cs:0,cu:0,cyc:0,coverAt:0,coverOk:0,round:null,hush:null,hushAt:0}}hold(e){e.away=!0,e.at=0,e.ads=!1,e.reviving=-1,e.vx=e.vz=0,e.veh>=0&&this.exit(e,!0)}resume(e){e.away=!1,e.lastIn=this.t,e.airY=e.y,e.snaps=0}takeover(e,t,n,r){e.veh>=0&&this.exit(e,!0),e.bot=!1,e.ai=null,e.id=t,e.name=n,e.look=r,e.connected=!0,e.kills=e.dmgDone=e.headshots=0,e.vx=e.vz=0,e.ads=!1,e.reviving=-1,e.useItem=null,e.useAt=0,this.resume(e),this.events.push({k:`ros`,list:this.roster()})}disconnect(e){e.connected=!1,e.away=!1,(this.field||this.horde)&&this.phase===`play`?(e.bot=!0,e.ai=this.newBrain(),e.id=`bot`+e.idx,e.name=S2[Math.floor(this.rng()*S2.length)],e.connected=!0,e.kills=e.deaths=e.dmgDone=e.headshots=0,this.events.push({k:`ros`,list:this.roster()})):this.phase===`lobby`?(e.mode=X.dead,e.hp=0):e.mode!==X.dead&&this.kill(e,-1,`zone`)}thinSide(){let e=[0,0];for(let t of this.players)(t.mode!==X.dead||this.phase!==`lobby`)&&(e[t.team&1]+=t.bot?.01:1);return e[0]<=e[1]?0:1}stand(e){let t=-1e9,n=st(e.team)[0];for(let r of st(e.team)){let i=this.rng()*6;for(let t of this.players){if(t===e||t.mode===X.dead)continue;let n=Math.hypot(t.x-r.x,t.z-r.z);t.team===e.team?n<2&&(i-=30):i-=Math.max(0,40-n)}i>t&&(t=i,n=r)}e.x=e.mx=n.x+(this.rng()-.5)*.8,e.z=e.mz=n.z+(this.rng()-.5)*.8,e.y=e.airY=this.world.groundAt(e.x,e.z,li.y+1),e.yaw=n.yaw,e.pitch=0}arm(e){let t=Sv[e.kit]??Sv[0];e.guns=[{id:t.gun,mag:tf(t.gun,t.att),scope:t.scope,att:t.att},null,{id:t.second??`pt9`,mag:7,scope:0,att:0}],e.cur=0,e.inv={...t.nade,gauze:2,tape:1},this.supply(e),e.vest=2,e.vestDur=mf[2],e.helmet=1,e.helmetDur=hf[1],e.bag=0}supply(e){for(let t of e.guns)t&&(e.inv[G[t.id].ammo]=Math.max(e.inv[G[t.id].ammo]??0,G[t.id].mag*(t.id===`sg12`||t.id===`sn8`?6:5)))}enlist(e){this.stand(e),this.arm(e),Object.assign(e,{mode:X.ground,hp:100,boost:0,stance:0,vx:0,vy:0,vz:0,grounded:!0,swim:!1,ads:!1,lean:0,reloadAt:0,useAt:0,useItem:null,knock:!1,lastHitBy:-1,backAt:0,safe:this.t+xv.safe,hurtAt:-99,histN:0,bleed:0,legAt:0,armAt:0,bud:6,lastIn:this.t,fixAt:-9,landAt:this.t,lastShot:-9,lastLoud:-9}),e.ai&&Object.assign(e.ai,{target:-1,path:[],goal:null,post:null,stuck:0,cover:null,cs:0,press:0,coverAt:0,round:null,hush:null,think:this.rng()*.2}),this.events.push({k:`sp`,p:e.idx,x:Z(e.x),y:Z(e.y),z:Z(e.z),yaw:Z(e.yaw)})}standUp(e,t,n,r,i){this.arm(e),Object.assign(e,{x:t,y:n,z:r,mx:t,mz:r,airY:n,yaw:i,pitch:0,mode:X.ground,hp:100,boost:0,stance:0,vx:0,vy:0,vz:0,grounded:!0,swim:!1,ads:!1,lean:0,reloadAt:0,useAt:0,useItem:null,knock:!1,reviving:-1,lastHitBy:-1,backAt:0,safe:this.t+xv.safe,hurtAt:-99,histN:0,bleed:0,legAt:0,armAt:0,bud:6,lastIn:this.t,fixAt:-9,landAt:this.t,lastShot:-9,at:0}),e.ai&&Object.assign(e.ai,{target:-1,path:[],goal:null,post:null,stuck:0,cover:null,cs:0,press:0,coverAt:0,round:null,hush:null,think:this.rng()*.2}),this.events.push({k:`sp`,p:e.idx,x:Z(t),y:Z(n),z:Z(r),yaw:Z(i)})}refill(e){for(let t of e.guns)t&&(e.inv[G[t.id].ammo]=Math.max(e.inv[G[t.id].ammo]??0,G[t.id].mag*(t.id===`sg12`||t.id===`sn8`?10:8)))}say(e){this.events.push(e)}fell(e,t,n,r){let i=t>=0?this.players[t]:null;this.events.push({k:`k`,a:t,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:vf(n===`frag`?`frag`:n),head:+!!r,dist:i?Math.round(Math.hypot(i.x-e.x,i.z-e.z)):0})}end(e,t){this.kill(e,t,`zone`)}closeNight(e,t){if(this.phase!==`end`){this.phase=`end`,this.endAt=this.t;for(let n of this.players)n.bot||(n.place=t,this.events.push({k:`r`,to:n.idx,place:t,kills:n.kills,dmg:Math.round(n.dmgDone),time:Math.round(this.t-this.startAt),hs:n.headshots,win:+!!e}))}}startTown(){let e=new Set(this.players.map(e=>e.name));if(this.opt.bots)for(;this.players.filter(e=>e.mode!==X.dead).length<l1.crew;){let t=S2[Math.floor(this.rng()*S2.length)];e.has(t)&&(t+=Math.floor(this.rng()*90+10)),e.add(t);let n=this.addPlayer(`bot`+this.players.length,t,!0,0,i(this.rng));n.kit=[0,2,3,0,1][Math.floor(this.rng()*5)],n.ai.skill=Math.max(.55,n.ai.skill)}this.phase=`play`,this.startAt=this.t,this.horde.begin(),this.events.push({k:`ros`,list:this.roster()})}timeLeft(){return Math.max(0,xv.time-(this.t-this.startAt))}startField(){let e=new Set(this.players.map(e=>e.name));if(this.opt.bots)for(let t of[0,1])for(;this.players.filter(e=>e.team===t&&e.mode!==X.dead).length<xv.side&&this.players.length<60;){let n=S2[Math.floor(this.rng()*S2.length)];e.has(n)&&(n+=Math.floor(this.rng()*90+10)),e.add(n);let r=this.addPlayer(`bot`+this.players.length,n,!0,t,i(this.rng));r.kit=[0,0,1,2,2,3,4,5][Math.floor(this.rng()*8)]}this.phase=`play`,this.startAt=this.t;for(let e of this.players)e.mode!==X.dead&&this.enlist(e)}stepField(e){for(let t of this.players)t.mode===X.dead?t.backAt&&this.t>=t.backAt&&this.enlist(t):(t.hp<100&&this.t-t.hurtAt>6&&(t.hp=Math.min(100,t.hp+12*e)),ai(t.team,t.x)&&this.supply(t));(this.score[0]>=xv.goal||this.score[1]>=xv.goal||this.timeLeft()<=0)&&this.endField()}endField(){this.phase=`end`,this.endAt=this.t;let e=this.score[0]===this.score[1]?-1:this.score[0]>this.score[1]?0:1;for(let t of this.players)t.bot||(t.place=t.team===e?1:2,this.result(t,t.team===e))}fieldThink(e,t){if(t.path.length||t.post&&this.t<t.post.until)return;let n=this.players.filter(t=>t.team!==e.team&&t.mode===X.ground),r=n.length?n.sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z))[Math.floor(this.rng()*Math.min(3,n.length))]:null,i=r&&this.rng()<.45,a=null,o=-1e9;for(let t of Et){let n=Math.hypot(t.x-e.x,t.z-e.z);if(n<5)continue;let s=this.rng()*26-n*.25;s-=i?Math.abs(Math.hypot(t.x-r.x,t.z-r.z)-14)*.9:t.side===e.team?0:9;for(let n of this.players)n!==e&&n.team===e.team&&n.mode===X.ground&&Math.hypot(n.x-t.x,n.z-t.z)<4&&(s-=22);s>o&&(o=s,a=t)}if(!a)return;t.goal=null,t.path=ee(this.world).path(e.x,e.z,a.x,a.z,1+Math.floor(this.rng()*50));let s=a.side===e.team;t.post={x:s?a.lx:a.x*2-a.lx,z:s?a.lz:a.z*2-a.lz,until:0}}start(){if(this.phase===`lobby`){if(this.field)return this.startField();if(this.horde)return this.startTown();this.fill(this.opt.size),this.launch(),this.phase=`sail`,this.startAt=this.t,this.nextVan=this.t+135}}fill(e){if(this.phase!==`lobby`||this.field||this.horde)return;let t=new Set(this.players.map(e=>e.name));if(this.opt.bots){let n=this.opt.squad??1,r=new Map;for(let e of this.players)e.mode!==X.dead&&r.set(e.team,(r.get(e.team)??0)+1);let a=Math.max(-1,...this.players.map(e=>e.team))+1,o=Math.min(255,e+this.players.filter(e=>e.mode===X.dead).length),s=()=>{for(let[e,t]of r)if(t<n&&!this.closed.has(e))return r.set(e,t+1),e;return r.set(a,1),a++};for(;this.players.length<o;){let e=S2[Math.floor(this.rng()*S2.length)];t.has(e)&&(e+=Math.floor(this.rng()*90+10)),t.add(e);let r=n>1?s():void 0;this.addPlayer(`bot`+this.players.length,e,!0,r,i(this.rng))}}}launch(){let e=this.world,t=e.landings,n=Array(t.length).fill(0),r=new Map;for(let e of this.players)e.mode!==X.dead&&r.set(e.team,[...r.get(e.team)??[],e]);let i=new Map;for(let[e,a]of this.wish)r.has(e)&&t[a]&&(i.set(e,a),n[a]++);let a=t.map(t=>e.pois.reduce((e,n)=>e+(n.isle?0:n.hot*Math.max(0,1-Math.hypot(n.x-t.x,n.z-t.z)/520)),.18));for(let e of r.keys())if(!i.has(e)){let t=a.map((e,t)=>e/(1+n[t]*n[t]*1.4)),r=this.rng()*t.reduce((e,t)=>e+t,0),o=0;for(;o<t.length-1&&(r-=t[o])>0;)o++;i.set(e,o),n[o]++}let o=Array(t.length).fill(0),s=this.vehicles.length-64-4,c=0;for(let[n,a]of r){let r=t[i.get(n)],l=this.vehicles[s+c],u=Math.hypot(r.x-r.sx,r.z-r.sz),d=(r.x-r.sx)/u,f=(r.z-r.sz)/u,p=o[i.get(n)]++,m=(p%2?1:-1)*Math.ceil(p/2)*13,h=Math.min(u,262)-p%3*9,g=r.x-d*h-f*m,_=r.z-f*h+d*m,v=h*.5;for(;v<h+60&&e.heightAt(g+d*(v+3.4),_+f*(v+3.4))<-.28;)v+=.5;!l||c>=64?a.forEach((e,t)=>this.stepOff(e,g+d*(v+5+t),_+f*(v+5+t),Math.atan2(-d,-f))):(c++,Object.assign(l,{x:g,y:0,z:_,yaw:Math.atan2(-d,-f),vx:d*C2,vz:f*C2,v:C2,still:0}),a.forEach((e,t)=>{let n=Math.min(t,l.seats.length-1);l.seats[n]=e.idx,Object.assign(e,{mode:X.ground,hp:100,veh:l.id,seat:n,yaw:l.yaw,pitch:0,cur:3}),this.place(e),this.events.push({k:`fix`,to:e.idx,x:e.x,y:e.y,z:e.z})}),this.fleet.push({v:l,x:g,z:_,dx:d,dz:f,len:v,s:0}))}}landIn(e){let t=e&&this.fleet.find(t=>t.v.id===e.veh);if(!t)return 0;let n=12.1/.42,r=Math.max(0,t.len-t.s);return Math.ceil(Math.max(0,r-n)/C2+Math.log((2.4+.42*Math.min(r,n))/2.4)/.42)}stepOff(e,t,n,r){let i=Math.max(-1.35,this.world.groundAt(t,n,60));Object.assign(e,{mode:X.ground,hp:e.mode===X.wait?100:e.hp,veh:-1,seat:0,x:t,y:i,z:n,mx:t,mz:n,vx:0,vy:0,vz:0,airY:i,yaw:r,stance:0,grounded:!0,landAt:this.t,safe:this.t+1.5}),e.ai&&this.ashore(e,e.ai),this.events.push({k:`fix`,to:e.idx,x:Z(t),y:Z(i),z:Z(n)},{k:`ash`,to:e.idx})}ashore(e,t){if(this.leader(e))return;let n=this.world.pois[0],r=-1;for(let t of this.world.pois){let i=Math.hypot(t.x-e.x,t.z-e.z);if(t.isle||i>620)continue;let a=(t.hot+.25)*(1.1-i/620)*(.35+this.rng());a>r&&(r=a,n=t)}let i=this.rng()*6.28,a=Math.sqrt(this.rng())*n.r*.75;t.goal=this.dry(n.x+Math.cos(i)*a,n.z+Math.sin(i)*a),e.idx%6==0&&(t.noCar=0)}stepFleet(e){for(let t of this.fleet){let n=t.v,r=t.len-t.s,i=n.dead?0:Math.min(C2,2.4+r*.42);t.s+=i*e;let a=Math.sin(this.t*.9+n.id*2.1)*.035*Math.min(1,r/30);n.x=t.x+t.dx*t.s,n.z=t.z+t.dz*t.s,n.vx=t.dx*i,n.vz=t.dz*i,n.v=i,n.steer=-a*9,n.yaw=Math.atan2(-t.dx,-t.dz)+a,n.pitch=.075*(i/C2)**2,n.roll=a*1.4,n.y=i/C2*.1,n.still=0;let o=n.seats.filter(e=>e>=0).map(e=>this.players[e]);for(let e of o)this.place(e);t.s<t.len&&!n.dead||(n.vx=n.vz=n.v=n.steer=0,n.seats.fill(-1),o.forEach((e,r)=>{let i=(r%2?1:-1)*.9,a=e=>[n.x+t.dx*e-t.dz*i,n.z+t.dz*e+t.dx*i],[o,s]=a(8.6+(r>>1)*1.5),c=this.world.groundAt(o,s,60,.35);(Math.abs(c-this.world.heightAt(o,s))>.15||!Ce(this.world,o,c+.05,s,1.8,.35))&&([o,s]=a(5.4+(r>>1)*1.5)),this.stepOff(e,o,s,n.yaw)}))}this.fleet=this.fleet.filter(e=>e.s<e.len&&!e.v.dead),!this.fleet.length&&this.phase===`sail`&&(this.phase=`play`)}alive(){let e=0;for(let t of this.players)t.mode!==X.dead&&e++;return e}teams(){let e=new Set;for(let t of this.players)t.mode!==X.dead&&e.add(t.team);return e.size}input(e,t,n=this.t){if(e.mode===X.dead||t.length<7||t.some(e=>typeof e!=`number`||!Number.isFinite(e)))return;let[r,i,a,o,s,c,l]=t;e.yaw=o,e.pitch=V(s,-1.55,1.55),e.stance=(c&3)>2?0:c&3,e.ads=!!(c&4),e.swim=!!(c&32),e.grounded=!!(c&512),e.climb=!!(c&4096),e.cocked=!!(c&8192),e.puff=!!(c&16384),e.knock&&(e.stance=2),e.lean=e.stance===2?0:c&1024?-1:c&2048?1:0;let u=n,d=V(u-e.lastIn,.02,1.2);if(e.lastIn=u,e.id!==`me`){let t=u-l;Math.abs(t-e.co)<1.5?e.co+=t<e.co?(t-e.co)*.5:(t-e.co)*.004:e.co=t,e.at=V(l+e.co,Math.max(e.at,u-.6),u)}if(e.veh>=0){e.seat===0&&this.phase!==`sail`&&this.driven(e,t,d);return}let f=Math.hypot(r-e.x,a-e.z),p=i-e.y<9*d+1.2;if(e.bud=Math.min(14,e.bud+9*d),f>e.bud+.6||!p||Math.abs(r)>1015||Math.abs(a)>1015||this.field&&(Math.abs(r-li.x)>li.hw+1||Math.abs(a-li.z)>li.hd+1))u-e.fixAt>.3&&this.events.push({k:`fix`,to:e.idx,x:e.x,y:e.y,z:e.z}),u-e.fixAt>.3&&(e.fixAt=u);else{if(e.bud=Math.max(0,e.bud-f),u-e.mt>.1){let t=u-e.mt;e.vx=t<1.5?(r-e.mx)/t:0,e.vz=t<1.5?(a-e.mz)/t:0,e.mt=u,e.mx=r,e.mz=a}e.x=r,e.z=a,e.y=Math.max(i,this.world.heightAt(r,a)-.2),e.mode===X.ground&&this.fallCheck(e),e.useAt&&Math.hypot(e.vx,e.vz)>3.4&&this.cancelUse(e),e.reviving>=0&&Math.hypot(e.vx,e.vz)>1.6&&(e.reviving=-1)}}radio(e,t){let n=t.t===`ping`&&(t.pin===1||t.pin===2)?t.pin:void 0;if(this.t-e.radioAt<(n?.12:.5))return;e.radioAt=this.t;let r=this.players.filter(t=>t.team===e.team&&t.mode!==X.dead);if(t.t===`ping`){if(![t.x,t.y,t.z].every(e=>typeof e==`number`&&Number.isFinite(e))||Math.abs(t.x)>1024||Math.abs(t.z)>1024)return;let i=bv(t.e);for(let a of r)if(!a.bot)this.events.push({k:`pg`,to:a.idx,a:e.idx,x:Z(t.x),y:Z(V(t.y,-5,400)),z:Z(t.z),e:i,...n?{pin:n}:{}});else if(n!==2&&i!==3&&a.ai&&!e.bot&&a.mode===X.ground&&Math.hypot(a.x-t.x,a.z-t.z)<420){if(i===1)a.ai.lx=t.x,a.ai.ly=t.y,a.ai.lz=t.z,a.ai.alert=this.t,a.ai.heading=Math.atan2(-(t.x-a.x),-(t.z-a.z));else{let e=this.dry(t.x+Math.cos(a.idx*2.4)*2.4,t.z+Math.sin(a.idx*2.4)*2.4);a.ai.order={...e,until:this.t+45}}}return}let i=Math.floor(Number(t.i));if(!(i>=0&&i<v2.length))return;let a=-1;for(let t of r)t.bot?t.ai&&!e.bot&&i<2&&(t.ai.order=null,t.ai.close=this.t+40,t.ai.lootGoal=0,a<0&&(a=t.idx)):this.events.push({k:`say`,to:t.idx,a:e.idx,i});a>=0&&this.events.push({k:`say`,to:e.idx,a,i:3})}botDuel(){if(this.field)return .8;if(this.t-this.duelAt>2){this.duelAt=this.t;let e=1+(this.opt.size-1)*(1-V((this.t-this.startAt-45)/530,0,1))**.95;this.duelK=V(.17*(this.alive()/e)**5,.045,.6)}return this.duelK}wild(e,t,n){if(n.bot)return 1;let r=E2[this.opt.level],i=0;for(let r of this.players)r.ai&&r!==e&&r.ai.target===n.idx&&r.team!==n.team&&r.mode===X.ground&&!r.knock&&this.t-r.lastShot<2.2&&(r.ai.lockAt<t.lockAt||r.ai.lockAt===t.lockAt&&r.idx<e.idx)&&i++;return 1+r.wild*Math.exp(-Math.max(0,this.t-t.lockAt)/r.calm)+(i>=r.gang?5:0)}unarmedArrival(e){if(e.guns[0]||e.guns[1]||e.guns[2])return!1;let t=this.opt.level===`easy`?30:this.opt.level===`normal`?16:5;return this.t-e.landAt<t}fallCheck(e){if(e.grounded||e.swim){let t=e.airY-e.y;t>5.2&&!e.swim&&(this.damage(e,(t-4.6)*9.5,-1,null,!1,e.x,e.z),e.legAt=Math.max(e.legAt,this.t+yy.leg*(this.field?.4:1))),e.airY=e.y}else e.airY=Math.max(e.airY,e.y)}act(e,t){if(t&&typeof t==`object`){if(t.t===`perk`)return this.horde?.take(e,t.i);if(t.t===`kit`){if(!(this.field||this.horde)||!Sv[t.i])return;if(e.kit=t.i,this.horde){e.mode===X.ground&&!e.knock&&this.horde.rest>0&&this.phase===`play`&&this.arm(e);return}e.mode===X.ground&&this.phase===`play`&&ai(e.team,e.x)&&this.t-e.hurtAt>4&&this.arm(e)}else if(e.mode!==X.dead){if(t.t===`beach`){if(this.phase!==`lobby`||this.field||this.horde||!this.world.landings[t.i])return;this.wish.set(e.team,t.i)}else{if(t.t===`ping`||t.t===`say`)return this.radio(e,t);if(e.mode===X.ground&&(!this.field&&!this.horde||t.t!==`drop`&&t.t!==`detach`&&t.t!==`doff`&&t.t!==`enter`)){if(e.knock)t.t===`giveup`&&this.kill(e,e.knockBy,`zone`);else switch(e.reviving>=0&&t.t!==`revive`&&(e.reviving=-1),t.t){case`revive`:this.revive(e,t.id);break;case`fire`:Array.isArray(t.o)&&Array.isArray(t.d)&&t.o.length===3&&t.d.length>=3&&t.d.length<=36&&[...t.o,...t.d].every(e=>Number.isFinite(e))&&this.fire(e,t.o,t.d,t.at);break;case`reload`:this.reload(e);break;case`slot`:[0,1,2,3].includes(t.i)&&(t.i===3||e.guns[t.i])&&(e.cur=t.i,e.reloadAt=0,this.cancelUse(e));break;case`pick`:this.pick(e,t.id,t.i);break;case`order`:this.order(e);break;case`punch`:this.punch(e);break;case`doff`:this.doff(e,t.g);break;case`drop`:this.dropItem(e,t.item,t.n);break;case`use`:this.use(e,t.item);break;case`scope`:Cd(t.item)?this.attach(e,t.item,!1,t.i):this.attachScope(e,t.item,!1,t.i);break;case`detach`:this.detach(e,t.i,t.a,t.out===1);break;case`cancel`:this.cancelUse(e);break;case`enter`:this.enter(e,t.id);break;case`exit`:this.exit(e);break;case`seat`:this.nextSeat(e);break;case`horn`:e.veh>=0&&e.seat===0&&!w1[this.vehicles[e.veh].type].boat&&this.t>=(e.hornAt??0)&&(e.hornAt=this.t+.28,this.events.push({k:`hn`,id:e.veh}));break;case`throw`:{let n=sf[t.kind];if(!n||!(e.inv[n]>0)||!Array.isArray(t.v)||t.v.length!==3||!t.v.every(e=>Number.isFinite(e))||this.busySeat(e))return;let r=Math.hypot(...t.v),i=r>24?24/r:1;this.take(e,n,1),this.throwNade(e,t.kind,[t.v[0]*i,t.v[1]*i,t.v[2]*i])}}}}}}}enter(e,t){let n=this.vehicles[t];if(!n||n.dead||e.knock||e.veh>=0||e.mode!==X.ground||e.swim&&!w1[n.type].boat||_0(n,e.x,e.z)>2.6||Math.abs(n.y-e.y)>2.2||n.seats.some(t=>t>=0&&this.players[t].team!==e.team))return;let r=n.seats.indexOf(-1);r<0||(n.seats[r]=e.idx,e.veh=t,e.seat=r,e.stance=1,e.ads=!1,e.reloadAt=0,this.cancelUse(e),this.place(e))}nextSeat(e){let t=e.veh>=0?this.vehicles[e.veh]:null;if(t)for(let n=1;n<t.seats.length;n++){let r=(e.seat+n)%t.seats.length;if(!(t.seats[r]>=0)){t.seats[e.seat]=-1,t.seats[r]=e.idx,e.seat=r,e.ads=!1,this.place(e);return}}}exit(e,t=!1){let n=e.veh>=0?this.vehicles[e.veh]:null;if(!n)return;let r=w1[n.type],i=this.world,a=r.seats[e.seat][0]>=0?1:-1,o=[[a*(r.W+.6),r.seats[e.seat][2]],[-a*(r.W+.6),r.seats[e.seat][2]],[0,r.L+.7],[0,-r.L-.7],[a*(r.W+.6),1.8],[-a*(r.W+.6),1.8]],s={x:0,y:0,z:0},c=!1;for(let[t,r]of o){l0(n,t,.9,r,s);let a=i.groundAt(s.x,s.z,n.y+1.1),o=i.clear(n.x,n.y+1.3,n.z,s.x,Math.max(s.y,a+.6),s.z);if(o&&i.forBoxes(s.x-.3,s.z-.3,s.x+.3,s.z+.3,e=>{let t=e*6;i.box[t]<s.x+.3&&i.box[t+3]>s.x-.3&&i.box[t+2]<s.z+.3&&i.box[t+5]>s.z-.3&&i.box[t+4]>a+.5&&i.box[t+1]<a+1.6&&(o=!1)}),o){e.x=s.x,e.z=s.z,e.y=Math.max(a,-1.35),c=!0;break}}c||(e.y=n.y+r.H),n.seats[e.seat]=-1,e.veh=-1,e.seat=0,e.stance=0,e.airY=e.y;let l=Math.hypot(n.vx,n.vz);e.vx=e.vz=e.vy=0,this.events.push({k:`fix`,to:e.idx,x:Z(e.x),y:Z(e.y),z:Z(e.z)}),l>8&&!t&&this.damage(e,(l-7)*4.5,-1,null,!1,e.x,e.z)}busySeat(e){return e.veh>=0&&t0(this.vehicles[e.veh].type,e.seat)}place(e){let t=this.vehicles[e.veh],n=w1[t.type].seats[e.seat];l0(t,n[0],n[1],n[2],e),e.vx=t.vx,e.vz=t.vz,e.grounded=!0,e.swim=!1,e.stance=1,e.airY=e.y}driven(e,t,n){let r=this.vehicles[e.veh];if(t.length<13||r.dead)return;let[,,,,,,,i,a,o,s,c,l,u,d,f]=t,p=w1[r.type],m=Math.hypot(i-r.x,o-r.z),h=p.boat?0:this.world.groundAt(i,o,a+1);if(m>p.vmax*1.45*n+2.2||a-r.y>12*n+1.5||a>h+14||Math.abs(i)>1012||Math.abs(o)>1012){this.events.push({k:`vf`,to:e.idx,id:r.id,x:r.x,y:r.y,z:r.z,yaw:r.yaw});return}let g=Math.abs(r.v);r.x=i,r.y=Math.max(a,this.world.heightAt(i,o)-.3),r.z=o,r.yaw=s,r.pitch=V(c,-1.2,1.2),r.roll=V(l,-1.2,1.2),r.v=V(u,-12,p.vmax*1.4),r.steer=V(d,-1,1),r.slip=V(f||0,-20,20),r.vx=-Math.sin(s)*r.v,r.vz=-Math.cos(s)*r.v,r.lastY=r.y,r.still=0,this.crash(r,g-Math.abs(r.v))}crash(e,t){if(!(t<7)&&(this.hurtVehicle(e,(t-5)*(t-5)*2.2,-1),t>12))for(let n of e.seats.slice())n>=0&&this.damage(this.players[n],(t-11)*3.6,-1,null,!1,e.x,e.z)}hurtVehicle(e,t,n){e.dead||(e.hp-=t,e.still=0,n>=0&&(e.by=n),e.hp<=0&&this.explode(e))}explode(e){e.dead=!0,e.hp=0,this.events.push({k:`vx`,id:e.id,x:Z(e.x),y:Z(e.y),z:Z(e.z)}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.by,r:420});let t=e.seats.filter(e=>e>=0);for(let n of t){let t=this.players[n];this.exit(t,!0),t.mode!==X.dead&&this.damage(t,500,e.by,`boom`,!1,e.x,e.z)}for(let n of this.players){if(n.mode!==X.ground||t.includes(n.idx))continue;let r=Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z);r<8&&this.world.clear(e.x,e.y+1.4,e.z,n.x,n.y+1,n.z)&&this.damage(n,140*(1-Math.max(0,r-3)/5.2),e.by,`boom`,!1,e.x,e.z)}for(let t of this.vehicles)t!==e&&!t.dead&&Math.hypot(t.x-e.x,t.z-e.z)<7&&this.hurtVehicle(t,420,e.by)}stepVehicles(e){for(let t of this.vehicles){if(t.y<-50||this.fleet.some(e=>e.v===t))continue;let n=t.seats[0]>=0?this.players[t.seats[0]]:null;if(t.dead&&Math.abs(t.v)<.1&&!t.air)continue;if((!n||n.bot)&&(Math.abs(t.v)>.05||t.air||Math.abs(t.slip)>.05||n)){let r=Math.abs(t.v);p0(this.world,t,n?.ai?n.ai.drive:null,this.vehicles,e),this.crash(t,r-Math.abs(t.v)),t.still=0}if(t.dead)continue;t.still+=e;let r=w1[t.type];if(t.hp<r.hp*.16&&this.hurtVehicle(t,r.hp*.032*e,-1),t.dead)continue;if(this.world.heightAt(t.x,t.z)<-1&&t.y<-.85&&(t.hp-=r.hp*.3*e,t.hp<=0)){t.dead=!0;for(let e of t.seats.slice())e>=0&&this.exit(this.players[e],!0);continue}for(let e of t.seats)e>=0&&this.players[e].mode!==X.dead&&this.place(this.players[e]);let i=Math.hypot(t.vx,t.vz);if(n&&i>4&&this.t-t.noiseAt>.5&&(t.noiseAt=this.t,this.noise.push({x:t.x,z:t.z,t:this.t,p:n.idx,r:90})),i>4.5)for(let e of this.players){if(e.mode!==X.ground||e.veh>=0||Math.abs(e.y-t.y)>1.6||Math.abs(e.x-t.x)>4||Math.abs(e.z-t.z)>4||_0(t,e.x,e.z)>.26||this.t-(e.hitCar||-9)<.8)continue;let r=n?n.idx:t.by,a=r>=0&&r<this.players.length?this.players[r]:null;if(!(a&&e.team===a.team&&e!==a)){if(e.hitCar=this.t,this.damage(e,(i-3)*9,r,`car`,!1,t.x,t.z),e.mode===X.ground){let n=e.x-t.x,r=e.z-t.z,a=Math.hypot(n,r)||1,o=V(i*.72,4.5,13);e.vx=t.vx*.65+n/a*o*.55,e.vz=t.vz*.65+r/a*o*.55,e.vy=Math.max(e.vy,V(i*.32,2.2,5.2)),e.grounded=!1;let s=e.x,c=e.z;Ee(this.world,e,0,0,0,!1,.12),e.bot||(e.bud=Math.min(14,e.bud+Math.hypot(e.x-s,e.z-c)+2),e.airY=e.y,this.events.push({k:`fix`,to:e.idx,x:Z(e.x),y:Z(e.y),z:Z(e.z)}))}t.vx*=.93,t.vz*=.93,t.v*=.93}}}}load(e){let t=0;for(let n in e.inv)t+=of[n].w*(e.inv[n]||0);return t}give(e,t,n){let r=of[t].w,i=r>0?Math.floor((lf[e.bag]-this.load(e))/r+1e-6):n,a=Math.min(n,Math.max(0,i));return a>0&&(e.inv[t]=(e.inv[t]||0)+a),a}take(e,t,n){let r=Math.min(n,e.inv[t]||0);return e.inv[t]=(e.inv[t]||0)-r,e.inv[t]||delete e.inv[t],r}pick(e,t,n){let r=this.loot.get(t);if(!r||e.veh>=0||Math.hypot(r.x-e.x,r.z-e.z)>3.4||Math.abs(r.y-e.y)>2.6)return!1;let i=r.item;if(ud(i)){let a={id:i,mag:r.mag??G[i].mag,scope:r.scope??0,att:r.att??0},o;o=G[i].slot===2?2:n===0||n===1?n:e.guns[0]?e.guns[1]?+(e.cur===1):1:0;let s=e.guns[o];e.guns[o]=a,this.removeLoot(t),s&&(this.moveParts(e,s,a),this.dropLoot(r.x,r.y,r.z,s.id,1,s.mag,s.scope,s.att));for(let t of Sd)e.inv[t]>0&&this.attach(e,t,!0);for(let t of[`scope8`,`scope4`,`scope2`])!a.scope&&e.inv[t]>0&&this.attachScope(e,t,!0);return(e.cur===3||e.cur===o)&&(e.cur=o),e.reloadAt=0,!0}if(vd(i))return e.bot&&e.mel?!1:(this.removeLoot(t),e.mel&&this.dropLoot(r.x,r.y,r.z,e.mel,1),e.mel=i,!0);let a=/^(vest|helmet|bag)(\d)$/.exec(i);if(a){let n=Number(a[2]),i=a[1],o=e[i];if(o>=n&&e.bot||i===`bag`&&n<o&&this.load(e)>lf[n])return!1;let s=i===`vest`?e.vestDur:i===`helmet`?e.helmetDur:void 0,c=i===`vest`?mf[n]:i===`helmet`?hf[n]:0;return e[i]=n,i===`vest`&&(e.vestDur=r.mag??c),i===`helmet`&&(e.helmetDur=r.mag??c),this.removeLoot(t),o&&this.dropLoot(r.x,r.y,r.z,`${i}${o}`,1,s),!0}let o=this.give(e,i,r.n);return o?(o>=r.n?this.removeLoot(t):(this.removeLoot(t),this.dropLoot(r.x,r.y,r.z,i,r.n-o)),i.startsWith(`scope`)&&this.attachScope(e,i,!0),Cd(i)&&this.attach(e,i,!0),!0):(e.bot||this.events.push({k:`msg`,to:e.idx,m:`กระเป๋าเต็ม`}),!1)}moveParts(e,t,n){t.scope&&!n.scope&&G[n.id].scopeMax>=t.scope&&(n.scope=t.scope,t.scope=0);for(let r of Sd)(t.att??0)&xd[r]&&Ed(n.id,r)&&!((n.att??0)&xd[r])&&!ef(r,n.att??0)&&(n.att=(n.att??0)|xd[r],this.strip(e,t,r))}strip(e,t,n){t.att=(t.att??0)&~xd[n];let r=t.mag-tf(t.id,t.att);if(r>0){t.mag-=r;let n=G[t.id].ammo;e.inv[n]=(e.inv[n]||0)+r}}attach(e,t,n=!1,r){if(e.inv[t]>0)for(let i of r===void 0?[e.cur,0,1,2]:[r]){let r=i<3?e.guns[i]:null;if(!r||!Ed(r.id,t)||(r.att??0)&xd[t])continue;let a=ef(t,r.att??0);if(!(a&&n)){this.take(e,t,1),a&&(this.strip(e,r,a),e.inv[a]=(e.inv[a]||0)+1),r.att=(r.att??0)|xd[t];return}}}order(e){e.reloadAt||([e.guns[0],e.guns[1]]=[e.guns[1],e.guns[0]],e.cur<2&&e.guns[1-e.cur]&&(e.cur=1-e.cur))}doff(e,t){if(![`vest`,`helmet`,`bag`].includes(t)||!e[t])return;if(t===`bag`&&this.load(e)>lf[0]){this.events.push({k:`msg`,to:e.idx,m:`ของในเป้มากเกินกว่าจะถอด`});return}let[n,r,i]=this.spot(e);this.dropLoot(n,r,i,`${t}${e[t]}`,1,t===`vest`?e.vestDur:t===`helmet`?e.helmetDur:void 0,void 0,void 0,this.hand(e)),e[t]=0}hand(e){return[Z(e.x-Math.sin(e.yaw)*.35),Z(e.y+ae[e.stance]*.72),Z(e.z-Math.cos(e.yaw)*.35)]}spot(e){let t=e.yaw+(this.rng()-.5)*.9,n=1.05+this.rng()*.75,r=e.y+.7;for(;n>.3&&!this.world.clear(e.x,r,e.z,e.x-Math.sin(t)*(n+.25),r,e.z-Math.cos(t)*(n+.25));)n-=.25;let i=e.x-Math.sin(t)*n,a=e.z-Math.cos(t)*n;return[Z(i),Z(this.world.groundAt(i,a,e.y+.6)),Z(a)]}detach(e,t,n,r=!1){let i=[0,1,2].includes(t)?e.guns[t]:null,a;if(i&&!e.reloadAt){if(n===`scope`){if(!i.scope)return;a=`scope${i.scope}`,i.scope=0}else{if(!Cd(n)||!((i.att??0)&xd[n]))return;a=n,this.strip(e,i,n)}if(r){let[t,n,r]=this.spot(e);this.dropLoot(t,n,r,a,1,void 0,void 0,void 0,this.hand(e))}else this.give(e,a,1)||this.dropLoot(e.x,this.world.groundAt(e.x,e.z,e.y+.6),e.z,a,1)}}attachScope(e,t,n=!1,r){if(typeof t!=`string`||!t.startsWith(`scope`)||!(e.inv[t]>0))return;let i=Number(t.slice(5)),a=r===void 0?n?[0,1]:[e.cur,0,1]:[r];for(let r of a){let a=r<2?e.guns[r]:null;if(!a||G[a.id].scopeMax<i||a.scope===i||n&&a.scope>=i)continue;let o=a.scope;this.take(e,t,1),a.scope=i,o&&(e.inv[`scope${o}`]=(e.inv[`scope${o}`]||0)+1);return}}dropItem(e,t,n=1e9){let[r,i,a]=this.spot(e);if(t===3){e.mel&&this.dropLoot(r,i,a,e.mel,1,void 0,void 0,void 0,this.hand(e)),e.mel=null;return}if(typeof t==`number`){let n=e.guns[t];if(!n)return;e.guns[t]=null,e.cur===t&&(e.cur=e.guns[0]?0:e.guns[1]?1:e.guns[2]?2:3),this.dropLoot(r,i,a,n.id,1,n.mag,n.scope,n.att,this.hand(e));return}if(!(t in of))return;let o=this.take(e,t,Math.max(1,Math.floor(Number(n)||1)));o&&this.dropLoot(r,i,a,t,o,void 0,void 0,void 0,this.hand(e))}reload(e){let t=e.cur<3?e.guns[e.cur]:null;!t||e.reloadAt||t.mag>=tf(t.id,t.att)||!(e.inv[G[t.id].ammo]>0)||(this.cancelUse(e),e.reloadAt=this.t+(t.id===`sg12`?hd.first:G[t.id].reload/1e3*(t.mag>0?.85:1))*this.fumble(e))}fumble(e){return .75**(this.horde?.has(e.idx,`hands`)??0)*(e.armAt>this.t&&e.calm<this.t?1.18:1)}use(e,t){let n=of[t];if(!n?.use||!(e.inv[t]>0)||e.useAt)return;let r=e.bleed>0||e.legAt>this.t||e.armAt>this.t;(t!==`gauze`&&t!==`firstaid`||!r)&&(t===`tape`?!(e.vest&&e.vestDur<mf[e.vest]||e.helmet&&e.helmetDur<hf[e.helmet]):(n.heal||n.slow)&&t!==`coconut`&&e.hp+(n.heal?0:e.boost)>=100)?e.bot||this.events.push({k:`msg`,to:e.idx,m:t===`tape`?`ไม่มีเกราะหรือหมวกที่ต้องซ่อม`:`เลือดเต็มแล้ว`}):(e.reloadAt=0,e.useItem=t,e.useAt=this.t+n.use/1e3)}cancelUse(e){e.useAt=0,e.useItem=null}fire(e,t,n,r){let i=e.cur<3?e.guns[e.cur]:null;if(!i||e.useAt||this.busySeat(e))return;let a=G[i.id];if(i.mag<=0||(e.reloadAt&&i.id===`sg12`&&(e.reloadAt=0),e.reloadAt)||this.t-e.lastShot<a.delay/1e3*(e.bot?1:.8)-.012)return;let o=e.y+ae[e.stance];Math.hypot(t[0]-e.x,t[1]-o,t[2]-e.z)>3.2&&(t=[e.x,o,e.z]),!e.bot&&!this.world.clear(e.x,o,e.z,t[0],t[1],t[2])&&(t=[e.x,o,e.z]),e.lastShot=this.t,e.safe=0;let s=((i.att??0)&xd.supp)!==0;s||(e.lastLoud=this.t),i.mag--;let c=Math.min(a.pellets,Math.floor(n.length/3)),l=e.bot?0:typeof r==`number`&&Number.isFinite(r)?V(this.t-r,0,.45):V(e.rtt/2e3+.1,0,.35),u=[];for(let r=0;r<c;r++){let o=Math.hypot(n[r*3],n[r*3+1],n[r*3+2])||1,s=n[r*3]/o,c=n[r*3+1]/o,d=n[r*3+2]/o;u.push(Math.round(s*1e4)/1e4,Math.round(c*1e4)/1e4,Math.round(d*1e4)/1e4),this.bullets.push({o:e.idx,x:t[0],y:t[1],z:t[2],vx:s*a.vel,vy:c*a.vel,vz:d*a.vel,t:0,gun:i.id,rewind:l,ox:t[0],oy:t[1],oz:t[2],k:1,w:0})}this.events.push({k:`s`,p:e.idx,w:vf(i.id),o:[Z(t[0]),Z(t[1]),Z(t[2])],d:u,...s?{q:1}:{}}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.idx,r:(i.id===`sm9`||i.id===`sl9`?130:i.id===`hm7`?420:330)*(s?.3:1)})}posAt(e,t){if(t<.02||e.histN<2)return e;let n=this.t-t;for(let t=1;t<Math.min(e.histN,w2);t++){let r=(e.histN-t)%w2*6,i=(e.histN-t-1+320)%w2*6,a=e.hist;if(a[i]<=n&&a[r]>=n){let e=(n-a[i])/Math.max(1e-6,a[r]-a[i]);return{x:M(a[i+1],a[r+1],e),y:M(a[i+2],a[r+2],e),z:M(a[i+3],a[r+3],e),stance:a[r+4],yaw:a[r+5]}}}return e}stepBullets(e){let t=[];for(let n of this.bullets){let r=n.x+n.vx*e,i=n.y+n.vy*e-4.9*e*e,a=n.z+n.vz*e,o=r-n.x,s=i-n.y,c=a-n.z,l=Math.hypot(o,s,c),u=o/l,d=s/l,f=c/l,p=this.world.raycast(n.x,n.y,n.z,u,d,f,l),m=p?p.t:l,h=null,g=!1,_,v=this.players[n.o];for(let e of this.players){if(e.idx===n.o||e.mode!==X.ground||e.team===v.team)continue;let t=this.posAt(e,n.rewind),r=t.x-n.x,i=t.z-n.z,a=C1(e.zed),o=V(r*u+(t.y+.9*a-n.y)*d+i*f,0,m),s=Math.hypot(n.x+u*o-t.x,n.y+d*o-t.y-.9*a,n.z+f*o-t.z);if(e.ai&&s<2.6&&o>0&&!this.horde&&(e.ai.press=Math.min(1,e.ai.press+Ey(s))),s>1.5*a)continue;let c=-Math.sin(t.yaw),l=-Math.cos(t.yaw),p;if(t.stance===2)p=this.testBody(n,u,d,f,m,t.x+c*.62,t.y+.3,t.z+l*.62,.17,t.x+c*.4,t.y+.2,t.z+l*.4,t.x-c*.8,t.y+.14,t.z-l*.8,.22,t.y-1);else{let r=re[t.stance]*a,i=(t.stance===1?.12:e.zed>=0?.2:.03)*a,o=-l*e.lean,s=c*e.lean;p=this.testBody(n,u,d,f,m,t.x+c*i+o*.4,t.y+r-.2*a-(e.zed>=0?.06*a:0),t.z+l*i+s*.4,.17*a,t.x,t.y+.12,t.z,t.x+o*.26+c*i*.5,t.y+r-.5*a,t.z+s*.26+l*i*.5,.27*a,t.y+r*.46)}p&&p.t<m&&(m=p.t,h=e,g=p.head,_=p.part)}let y=null,b=-1,x=m;for(let e of this.vehicles){if(e.id===v.veh)continue;let t=e.x-e.vx*n.rewind,r=e.z-e.vz*n.rewind;if(Math.abs(t-n.x)>l+4||Math.abs(r-n.z)>l+4)continue;let i=g0({x:t,y:e.y,z:r,yaw:e.yaw,type:e.type},n.x,n.y,n.z,u,d,f,x);i>=0&&i<x&&!(h&&h.veh===e.id&&n.y+d*m>e.y+1.02)&&(x=i,y=e,b=-1);let a=f0({x:t,y:e.y,z:r,yaw:e.yaw,type:e.type},n.x,n.y,n.z,u,d,f,Math.min(m,x+.3));a&&(x=Math.min(x,a.t),y=e,b=a.i)}if(y){let e=G[n.gun];b>=0&&!y.dead?(!(y.flat>>b&1)&&this.rng()<(e.pellets>1?.25:.7)&&(y.flat|=1<<b,y.still=0,this.events.push({k:`ty`,id:y.id,i:b,x:Z(n.x+u*x),y:Z(n.y+d*x),z:Z(n.z+f*x)})),this.hurtVehicle(y,e.dmg*.25*n.k,n.o)):this.hurtVehicle(y,e.dmg*n.k*+!y.dead,n.o)}else if(h){let e=G[n.gun],t=Math.hypot(n.x+u*m-n.ox,n.z+f*m-n.oz),r=n.gun===`sg12`?V(1.1-t/55,.2,1):n.gun===`sn8`||n.gun===`dm7`?V(1.05-t/1600,.7,1):V(1.08-t/620,.5,1),i=v.bot&&!h.bot?Math.min(e.head,E2[this.opt.level].head):e.head,a=e.dmg*r*n.k*(g?i:_?h.zed>=0?.75:vy[_]:1),o=this.damage(h,a,n.o,n.gun,g,n.ox,n.oz,_),s=h.mode===X.dead;this.events.push({k:`h`,to:n.o,dmg:Math.round(o),head:+!!g,kill:+!!s,x:Z(n.x+u*m),y:Z(n.y+d*m),z:Z(n.z+f*m)})}else if(p){let e=n.w<2?gy(this.world,n.gun,p,u,d,f):null;if(!e)continue;n.x=e.x,n.y=e.y,n.z=e.z,n.k*=e.keep,n.w++,t.push(n)}else n.x=r,n.y=i,n.z=a,n.vy-=9.8*e,n.t+=e,n.t<1.8&&Math.abs(n.x)<1400&&Math.abs(n.z)<1400&&t.push(n)}this.bullets=t}testBody(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){let _=(a-e.x)*t+(o-e.y)*n+(s-e.z)*r;if(_>0&&_<i+.2){let i=Math.hypot(e.x+t*_-a,e.y+n*_-o,e.z+r*_-s);if(i<c)return{t:Math.max(0,_-Math.sqrt(c*c-i*i)),head:!0}}let v=f-l,y=p-u,b=m-d,x=e.x-l,S=e.y-u,C=e.z-d,w=t*v+n*y+r*b,T=v*v+y*y+b*b,E=t*x+n*S+r*C,D=v*x+y*S+b*C,O=T-w*w,k=O>1e-6?V((D-w*E)/O,0,1):0,A=V(k*w-E,0,i);k=V((A*w+D)/T,0,1),A=V(k*w-E,0,i);let j=Math.hypot(e.x+t*A-l-v*k,e.y+n*A-u-y*k,e.z+r*A-d-b*k);return j<h?{t:Math.max(0,A-Math.sqrt(h*h-j*j)),head:!1,part:e.y+n*A<g?`leg`:g>u&&k>.52&&j>h*.7?`arm`:void 0}:null}damage(e,t,n,r,i,a,o,s){if(e.mode===X.dead||this.phase===`lobby`||this.phase===`end`||this.t<e.safe||this.phase===`sail`&&e.veh>=0)return 0;if(this.horde)return this.horde.hurt(e,t,n,r,i,a,o,s);if(this.field&&n>=0&&n!==e.idx&&this.players[n].team===e.team)return 0;if(e.hurtAt=this.t,e.bot&&n>=0&&this.players[n].bot?t*=this.botDuel():!e.bot&&n>=0&&this.players[n].bot&&r!==`car`&&(t*=E2[this.opt.level].cut),r&&r!==`car`&&r!==`boom`&&r!==`frag`&&r!==`fire`){if(i&&e.helmet){let n=pf(df[e.helmet],e.helmetDur);e.helmetDur-=t*.7,t*=1-n,e.helmetDur<=0&&(e.helmet=0)}else if(!i&&!s&&e.vest){let n=pf(uf[e.vest],e.vestDur);e.vestDur-=t*.7,t*=1-n,e.vestDur<=0&&(e.vest=0)}}if(this.wound(e,t,r,s),t=Math.min(t,e.hp),e.hp-=t,n>=0&&(e.lastHitBy=n,n!==e.idx&&(this.players[n].dmgDone+=t),e.ai&&n!==e.idx)){e.ai.alert=this.t;let t=this.players[n];(e.ai.target<0||this.rng()<.4)&&(e.ai.target=n,e.ai.lx=t.x,e.ai.ly=t.y,e.ai.lz=t.z,e.ai.seenAt=this.t,e.ai.sawAt=this.t+.25+(1-e.ai.skill)*.5+(t.bot?0:E2[this.opt.level].react),e.ai.lockAt=e.ai.sawAt)}return e.bot||this.events.push({k:`d`,to:e.idx,dx:Z(a-e.x),dz:Z(o-e.z),dmg:Math.round(t*10)/10}),e.hp<=.01&&(n>=0&&i&&this.players[n].headshots++,!this.field&&!e.knock&&this.standing(e).length?this.knockDown(e,n,r??`zone`):this.kill(e,e.knock&&e.knockBy>=0?e.knockBy:n,r??`zone`,i)),t}wound(e,t,n,r){let i=this.field?.4:1,a=this.t;n===`frag`&&t>22&&this.rng()<.6&&(r=this.rng()<.6?`leg`:`arm`),n===`car`&&t>12&&(r=`leg`),r&&t>=yy.sore&&(r===`leg`?e.legAt=Math.max(e.legAt,a+yy.leg*i):e.armAt=Math.max(e.armAt,a+yy.arm*i)),!this.field&&n&&n!==`fire`&&n!==`car`&&t>=yy.open&&e.bleed<yy.most&&(e.bleed||(e.clotAt=a+yy.clot),e.bleed++)}patch(e){e.bleed=0,e.legAt=e.armAt=0}standing(e){return this.players.filter(t=>t!==e&&t.team===e.team&&t.mode!==X.dead&&!t.knock)}knockDown(e,t,n){e.knockHow=n,e.knock=!0,e.knocks++,e.knockBy=t===e.idx?-1:t,e.hp=100,e.boost=0,e.stance=2,e.lean=0,e.ads=!1,e.reloadAt=0,e.reviving=-1,this.cancelUse(e),e.veh>=0&&this.exit(e,!0),e.stance=2,this.events.push({k:`kn`,a:t,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:vf(n===`frag`?`frag`:n)}),this.wipe(e.team)}wipe(e){if(this.horde)return;let t=this.players.filter(t=>t.team===e&&t.mode!==X.dead);if(!t.some(e=>!e.knock))for(let e of t)this.kill(e,e.knockBy,`zone`)}revive(e,t){let n=this.players[t];!n||n.team!==e.team||!n.knock||n.mode!==X.ground||e.veh>=0||Math.hypot(n.x-e.x,n.z-e.z)>2.6||Math.abs(n.y-e.y)>1.8||this.players.some(n=>n!==e&&n.reviving===t)||(this.cancelUse(e),e.reloadAt=0,e.reviving=t,e.reviveAt=this.t+(this.horde?l1.revive/(this.horde.has(e.idx,`medic`)?2:1):7))}stepRevive(e){let t=this.players[e.reviving];!t||!t.knock||t.mode!==X.ground||e.knock||Math.hypot(t.x-e.x,t.z-e.z)>2.9?e.reviving=-1:this.t<e.reviveAt||(e.reviving=-1,t.knock=!1,t.knockBy=-1,t.hp=this.horde?45:15,this.patch(t),this.horde&&(t.safe=this.t+1.5),t.stance=1,this.events.push({k:`rv`,a:e.idx,v:t.idx}))}leader(e){if((this.opt.squad??1)<2)return null;let t=null;for(let n of this.players)n.team===e.team&&n.mode!==X.dead&&(!t||t.bot&&!n.bot)&&(t=n);return t===e?null:t}kill(e,t,n,r=!1){if(e.mode===X.dead)return;e.knock&&t>=0&&n===`zone`&&(n=e.knockHow),e.hp=0,e.knock=!1,e.reviving=-1,e.veh>=0&&this.exit(e,!0),e.mode=X.dead,e.diedAt=this.t,e.place=this.teams()+1;let i=t>=0?this.players[t]:null;if(i&&i!==e&&i.team!==e.team&&i.kills++,e.deaths++,this.events.push({k:`k`,a:i?i.idx:-1,v:e.idx,w:n===`zone`?-1:n===`car`?-2:n===`boom`?-3:vf(n===`frag`?`frag`:n),head:+!!r,dist:i?Math.round(Math.hypot(i.x-e.x,i.z-e.z)):0}),this.horde){e.guns=[null,null,null],e.inv={},e.cur=3,e.vest=e.helmet=0;return}if(this.field){i&&i.team!==e.team&&this.score[i.team]++,e.guns=[null,null,null],e.inv={},e.cur=3,e.vest=e.helmet=0,this.phase===`play`&&(e.backAt=this.t+xv.back);return}let a=[];for(let t of e.guns)t&&a.push([t.id,1,t.mag,t.scope,t.att]);for(let t in e.inv)a.push([t,e.inv[t]]);e.mel&&a.push([e.mel,1,void 0]),e.vest&&a.push([`vest${e.vest}`,1,Math.round(e.vestDur)]),e.helmet&&a.push([`helmet${e.helmet}`,1,Math.round(e.helmetDur)]),e.bag&&a.push([`bag${e.bag}`,1]),(this.world.heightAt(e.x,e.z)>-.8||e.y>0)&&a.forEach(([t,n,r,i,a],o)=>{let s=o*2.4,c=.35+.16*Math.sqrt(o)*1.6,l=e.x+Math.cos(s)*c,u=e.z+Math.sin(s)*c;this.dropLoot(l,this.world.groundAt(l,u,e.y+.6),u,t,n,r,i,a)}),e.inv={},e.guns=[null,null,null];let o=this.players.filter(t=>t.team===e.team);if(o.every(e=>e.mode===X.dead))for(let t of o)t.bot||(t.place=e.place,this.result(t,!1));else this.wipe(e.team);this.checkEnd()}result(e,t){this.events.push({k:`r`,to:e.idx,place:t?1:e.place,kills:e.kills,dmg:Math.round(e.dmgDone),time:Math.round(this.t-this.startAt),hs:e.headshots,win:+!!t})}elapsed(){return this.t-this.startAt}checkEnd(){if(this.field||this.horde||this.phase===`end`||this.phase===`lobby`)return;let e=new Set;for(let t of this.players)t.mode!==X.dead&&e.add(t.team);if(e.size<=1){this.phase=`end`,this.endAt=this.t;for(let t of this.players)!t.bot&&e.has(t.team)&&(t.place=1,this.result(t,!0))}}throwNade(e,t,n){let r={id:this.nadeId++,owner:e.idx,kind:t,x:e.x-Math.sin(e.yaw)*.4,y:e.y+ae[e.stance]+.1,z:e.z-Math.cos(e.yaw)*.4,vx:n[0],vy:n[1],vz:n[2],at:this.t+[3.6,2.4,6,1.9][t]};this.nades.push(r),this.events.push({k:`g`,id:r.id,p:e.idx,t,o:[Z(r.x),Z(r.y),Z(r.z)],v:[Z(n[0]),Z(n[1]),Z(n[2])]})}stepNades(e){for(let t of this.nades)n4(this.world,t,e)&&t.kind===2&&(t.at=this.t);this.burn();let t=this.nades.filter(e=>this.t>=e.at);if(t.length){this.nades=this.nades.filter(e=>this.t<e.at);for(let e of t)if(this.events.push({k:`b`,id:e.id,t:e.kind,x:Z(e.x),y:Z(e.y),z:Z(e.z)}),this.noise.push({x:e.x,z:e.z,t:this.t,p:e.owner,r:380}),e.kind===1)this.smokes.push({x:e.x,y:e.y,z:e.z,until:this.t+28});else if(e.kind===2){let t=this.world.groundAt(e.x,e.z,e.y+.6);t>-.3&&e.y>-.2&&this.fires.push({x:e.x,y:t,z:e.z,until:this.t+8,next:this.t+.2,owner:e.owner})}else if(e.kind===3)this.dazzle(e);else{for(let t of this.vehicles){let n=Math.max(0,Math.hypot(t.x-e.x,t.y+.6-e.y,t.z-e.z)-1.2);n<6&&this.hurtVehicle(t,620*(1-n/6.5),e.owner)}for(let t of this.players){if(t.mode!==X.ground)continue;let n=t.y+re[t.stance]*.5,r=Math.hypot(t.x-e.x,n-e.y,t.z-e.z);if(r>9.5||t.team===this.players[e.owner].team&&t.idx!==e.owner||!this.world.clear(e.x,e.y+.35,e.z,t.x,n,t.z))continue;let i=r<3?130:130*(1-(r-3)/6.5),a=this.damage(t,i*(1-pf(uf[t.vest],t.vestDur)*.6),e.owner,`frag`,!1,e.x,e.z);t.idx!==e.owner&&this.events.push({k:`h`,to:e.owner,dmg:Math.round(a),head:0,kill:+(t.hp<=0),x:Z(t.x),y:Z(n),z:Z(t.z)})}}}}burn(){if(this.fires.length){this.fires=this.fires.filter(e=>e.until>this.t);for(let e of this.fires)if(!(this.t<e.next)){e.next=this.t+.25;for(let t of this.vehicles)Math.hypot(t.x-e.x,t.z-e.z)<3.8000000000000003&&Math.abs(t.y-e.y)<1.6&&this.hurtVehicle(t,9,e.owner);for(let t of this.players){if(t.mode!==X.ground||t.veh>=0||Math.hypot(t.x-e.x,t.z-e.z)>3.2||t.y-e.y>1.3||e.y-t.y>1.3||t.team===this.players[e.owner].team&&t.idx!==e.owner||!this.world.clear(e.x,e.y+.5,e.z,t.x,t.y+.5,t.z))continue;let n=this.damage(t,6,e.owner,`fire`,!1,e.x,e.z);t.idx!==e.owner&&this.events.push({k:`h`,to:e.owner,dmg:Math.round(n),head:0,kill:+(t.hp<=0),x:Z(t.x),y:Z(t.y+1),z:Z(t.z)})}}}}dazzle(e){for(let t of this.players){if(t.mode!==X.ground)continue;let n=t.y+ae[t.stance],r=e.x-t.x,i=e.z-t.z,a=Math.hypot(r,e.y+.3-n,i);if(a>17||!this.world.clear(e.x,e.y+.3,e.z,t.x,n,t.z))continue;let o=a<1.5?1:(r*-Math.sin(t.yaw)+i*-Math.cos(t.yaw))/Math.max(.1,Math.hypot(r,i)),s=5*Math.min(1,1.25-a/17)*(o>.35?1:o>-.2?.55:.22);s<.4||(t.ai?(t.ai.blind=this.t+s,t.ai.target=-1):this.events.push({k:`fl`,to:t.idx,s:Z(s)}))}}smokeBlocks(e,t,n,r,i,a){for(let o of this.smokes){let s=r-e,c=i-t,l=a-n,u=s*s+c*c+l*l||1,d=V(((o.x-e)*s+(o.y+1.5-t)*c+(o.z-n)*l)/u,0,1);if(Math.hypot(e+s*d-o.x,t+c*d-o.y-1.5,n+l*d-o.z)<4.2)return!0}return!1}tick(e){this.t+=e;let t=this.t;if(this.phase===`lobby`){this.players.some(e=>!e.bot&&e.connected)&&(this.countdown-=e);for(let e of this.players)this.record(e);this.countdown<=0&&this.start()}else if(this.phase===`end`)this.stepNades(e);else if(this.field&&this.stepField(e),this.horde&&this.horde.step(e),this.out.step(.8),this.phase!==`end`){if((this.fleet.length||this.phase===`sail`)&&this.stepFleet(e),this.storm&&this.phase===`play`){let{soon:t,shut:n}=this.zone;this.storm.step(e),(t!==this.zone.soon||n!==this.zone.shut)&&this.events.push({k:`st`,soon:this.zone.soon,shut:this.zone.shut})}this.noise=this.noise.filter(e=>t-e.t<1.2),this.smokes=this.smokes.filter(e=>e.until>t),t>this.nextVan&&this.zone.phase<4&&(this.nextVan=t+120,this.park()),this.stepVehicles(e);for(let n of this.players)if(n.mode!==X.dead){if(n.zed>=0)this.horde.move(n,e),this.record(n);else if(n.ai&&this.botStep(n,e),n.knock&&(this.players.some(e=>e.reviving===n.idx)||(n.hp-=100/90*e*(1+(n.knocks-1)*.6)),n.hp<=0))this.kill(n,n.knockBy,`zone`);else{if(n.reviving>=0&&this.stepRevive(n),n.mode===X.ground&&t>n.veilAt&&(n.veilAt=t+.2,n.veil=n2(this.world,n.x,n.y,n.z,n.stance,Math.hypot(n.vx,n.vz))),n.bleed&&!n.knock&&(t>=n.clotAt?(n.bleed--,n.clotAt=t+yy.clot):n.hp>yy.floor&&(n.hp=Math.max(yy.floor,n.hp-e*yy.drip*n.bleed))),n.boost>0){let t=Math.min(n.boost,e*gf);n.boost-=t,n.hp=Math.min(100,n.hp+t)}if(n.mode===X.ground&&this.phase===`play`&&sy(this.zone,n.x,n.z)){let r=!!this.storm&&this.roofed(n);n.wet=Math.min(30,n.wet+e*(r?.4:1));let i=this.zone.dps*e*(r?oy:1)*(this.storm?ay(n.wet):1);n.hp-=i,i>0&&(n.hurtAt=t),n.hp<=0&&(!n.knock&&(this.horde||this.standing(n).length)?this.knockDown(n,-1,`zone`):this.kill(n,n.knock?n.knockBy:-1,`zone`))}else n.wet>0&&(n.wet=Math.max(0,n.wet-e*.8));if(n.mode!==X.dead){if(n.reloadAt&&t>=n.reloadAt){let e=n.cur<3?n.guns[n.cur]:null;if(n.reloadAt=0,e){let r=G[e.id],i=tf(e.id,e.att)+(e.mag>0&&md(e.id)?1:0);e.mag+=this.take(n,r.ammo,V(i-e.mag,0,e.id===`sg12`?1:999)),e.id===`sg12`&&e.mag<i&&(n.inv[r.ammo]??0)>0&&(n.reloadAt=t+hd.each*this.fumble(n))}}if(n.useAt&&t>=n.useAt&&n.useItem){let e=n.useItem;if(this.cancelUse(n),this.take(n,e,1)){let r=of[e];n.hp=Math.min(100,n.hp+(r.heal??0)),r.heal&&this.patch(n),n.boost=Math.min(80,n.boost+(r.slow??0)),e===`inhaler`&&(n.calm=t+25),(e===`coconut`||e===`inhaler`)&&this.events.push({k:`fresh`,to:n.idx,air:e===`coconut`?1:.5}),e===`tape`&&(n.vest&&(!n.helmet||n.vestDur/mf[n.vest]<=n.helmetDur/hf[n.helmet])?n.vestDur=Math.min(mf[n.vest],n.vestDur+90):n.helmet&&(n.helmetDur=Math.min(hf[n.helmet],n.helmetDur+90)))}}this.record(n)}}}this.stepBullets(e),this.stepNades(e),this.checkEnd()}}record(e){let t=e.veh>=0?this.vehicles[e.veh].seats[0]:-1,n=(t>=0?this.players[t].at:e.at)||this.t;if(e.histN&&e.hist[(e.histN-1)%w2*6]>=n)return;let r=e.histN%w2*6;e.hist[r]=n,e.hist[r+1]=e.x,e.hist[r+2]=e.y,e.hist[r+3]=e.z,e.hist[r+4]=e.stance,e.hist[r+5]=e.yaw,e.histN++}roofed(e){if(this.t-this.roofAt[e.idx&255]>.5){this.roofAt[e.idx&255]=this.t;let t=e.y+re[e.stance]+.1;this.roofOn[e.idx&255]=+!this.world.clear(e.x,t,e.z,e.x,t+9,e.z)}return!!this.roofOn[e.idx&255]}punch(e){if(e.mode!==X.ground||e.knock||e.veh>=0||e.swim||e.cur<3&&e.guns[e.cur]||this.t-e.lastShot<bd(e.mel).rate*.95)return;let t=bd(e.mel);e.lastShot=this.t,this.events.push({k:`pn`,p:e.idx});let n=null,r=.55;for(let i of this.players){if(i===e||i.team===e.team||i.mode!==X.ground||Math.abs(i.y-e.y)>1.3)continue;let a=i.x-e.x,o=i.z-e.z,s=Math.hypot(a,o);if(s>t.reach)continue;let c=(a*-Math.sin(e.yaw)+o*-Math.cos(e.yaw))/Math.max(.2,s);c>r&&this.world.clear(e.x,e.y+1.2,e.z,i.x,i.y+1,i.z)&&(r=c,n=i)}if(!n)return;let i=this.damage(n,t.dmg,e.idx,null,!1,e.x,e.z);this.events.push({k:`h`,to:e.idx,dmg:Math.round(i),head:0,kill:+(n.mode===X.dead),x:Z(n.x),y:Z(n.y+1.3),z:Z(n.z)})}park(){let e=this.vehicles.find(e=>e.type===w1.length-1&&e.y<-50);if(!e||!this.storm)return;let t=this.world;for(let n=0;n<80;n++){let n=t.roads[Math.floor(this.rng()*t.roads.length)],r=n.pts.length/2,i=1+Math.floor(this.rng()*(r-3)),a=n.pts[i*2+2]-n.pts[i*2],o=n.pts[i*2+3]-n.pts[i*2+1],s=Math.hypot(a,o)||1,c=n.width/2-.6,l=n.pts[i*2]+o/s*c,u=n.pts[i*2+1]-a/s*c;if(this.storm.dry(l,u)<100||t.heightAt(l,u)<1.8||!t.clear(l,t.heightAt(l,u)+.7,u,l,t.heightAt(l,u)+6,u)||this.vehicles.some(t=>t!==e&&Math.hypot(t.x-l,t.z-u)<9)||this.players.some(e=>!e.bot&&e.mode===X.ground&&Math.hypot(e.x-l,e.z-u)<90))continue;let d=!1;if(t.forBoxes(l-3,u-3,l+3,u+3,e=>{t.box[e*6+4]>t.heightAt(l,u)+.4&&t.box[e*6+1]<t.heightAt(l,u)+2.4&&(d=!0)}),d)continue;Object.assign(e,{x:l,z:u,y:t.heightAt(l,u),yaw:Math.atan2(-a/s,-o/s),still:0,vx:0,vz:0,v:0,flat:0}),o0(t,e),this.vans.push(e);let f=(n,r,i,a)=>{let o=e.x+Math.cos(e.yaw)*i+Math.sin(e.yaw)*a,s=e.z-Math.sin(e.yaw)*i+Math.cos(e.yaw)*a;this.dropLoot(o,t.groundAt(o,s,e.y+1.2),s,n,r,ud(n)?G[n].mag:void 0,ud(n)?4:void 0)};[[this.rng()<.5?`sn8`:this.rng()<.5?`dm7`:`hm7`,1],[`asn`,20],[this.rng()<.5?`vest3`:`helmet3`,1],[`firstaid`,2],[`coconut`,3],[`skewer`,4],[this.rng()<.5?`scope8`:`bag3`,1],[`a762`,60],[`supp`,1]].forEach(([e,t],n)=>f(e,t,n<5?-1.7:1.7,2.6-n%5*1.05)),this.events.push({k:`van`,id:e.id,x:Z(l),z:Z(u)});return}}botStep(e,t){let n=e.ai,r=this.world,i=this.t;if(e.mode!==X.ground||this.phase===`sail`&&e.veh>=0)return;if(e.knock){e.stance=2;return}if(e.reviving>=0){e.stance=1,e.vx=e.vz=0;return}let a=this.leader(e);if(e.veh>=0)return e.seat===0?this.botDrive(e,n,t):this.botRide(e,n,a,t);n.think-=t,n.think<=0&&(n.think=.22+this.rng()*.16,this.horde?this.horde.mate(e,n):this.botThink(e,n));let o=n.target>=0?this.players[n.target]:null,s=0,c=0,l=En.run,u=e.yaw,d=0,f=e.cur<3?e.guns[e.cur]:null;n.press=e2(n.press,t),n.flee&&n.cover&&(n.cover=null);let p=!!o&&!!f&&i-n.seenAt<(n.cover&&n.cs>1&&o.mode===X.ground?8:2.6)&&!(n.flee&&Math.hypot(n.lx-e.x,n.lz-e.z)>20);if(f&&f.mag===0&&!e.reloadAt&&this.reload(e),p&&o){let t=i-n.seenAt<.45,r=G[f.id],a=Math.hypot(n.lx-e.x,n.lz-e.z),p=a/r.vel,m=n.lx+(t?o.vx*p*n.skill:0)+n.errX*a,h=n.lz+(t?o.vz*p*n.skill:0)+n.errX*a*.4,g=n.ly+re[o.stance]*.62+n.errY*a+4.9*p*p,_=e.y+ae[e.stance];u=Math.atan2(-(m-e.x),-(h-e.z)),d=Math.atan2(g-_,a);let v=this.dig(e,n,a,t,f);if(v){let r=n.cs===3&&!v.low,o=(r?v.px:v.x)-e.x,d=(r?v.pz:v.z)-e.z,f=Math.hypot(o,d);if(f>.12&&(s=o/f,c=d/f),n.cs===1){let r=f>3.5&&(!t||n.press>.45);l=r?En.sprint*.95:En.run*.9,e.stance=0,e.ads=!1,r&&(u=this.avoid(e,Math.atan2(-o,-d),f),s=-Math.sin(u),c=-Math.cos(u))}else l=Math.min(3.4,f*7),e.stance=n.cs===2&&v.low?1:0,e.lean=n.cs===3?v.side:0,e.ads=n.cs===3&&a>12,n.cs===3&&i-n.seenAt>1&&(u+=Math.sin(i*1.3+e.idx)*.22)}else{i>n.strafeAt&&(n.strafeAt=i+.6+this.rng()*1.2,n.strafe=this.rng()<(a>22?.5:.12)?0:this.rng()<.5?-1:1,e.stance=+(a>18&&!n.strafe&&this.rng()<.8),!this.field&&(a>70&&this.rng()<.5||a>35&&n.press>.6)&&(e.stance=2));let t=-Math.sin(u),o=-Math.cos(u),d=r.id===`sg12`?10:r.id===`sm9`||r.id===`sl9`?26:60,f=this.horde?a<9?-1:0:a>d?.55:a<6?-.5:0;s=-o*n.strafe+t*f,c=t*n.strafe+o*f,l=e.stance===2?En.prone:e.stance===1?En.crouch:En.ads*1.25,e.ads=a>12}e.hp<45&&!t&&!n.flee&&!n.cover&&this.botHeal(e);let y=Math.abs(it(u,e.yaw))<.09+.6/Math.max(4,a);if(t&&y&&n.cs!==2&&i>n.sawAt&&(!e.reloadAt||f.id===`sg12`&&f.mag>2)&&!e.useAt&&i>n.burstAt&&i-e.lastShot>=r.delay/1e3+(r.auto?0:.12+(1-n.skill)*.3)){let t=(.004+(1-n.skill)*.016)*(e.ads?1:1.7)*(1+n.burst*.09)*(Math.hypot(o.vx,o.vz)>3?1.35:1)*(Math.hypot(e.vx,e.vz)>2?1.3:1)*t2(n.press)*(e.armAt>i&&e.calm<i?1.35:1)*this.wild(e,n,o)+r.ads,s=[];for(let n=0;n<r.pellets;n++){let n=r.pellets>1?r.ads:0,i=e.yaw+(this.rng()+this.rng()-1)*(t+n),a=e.pitch+(this.rng()+this.rng()-1)*(t+n)*.8;s.push(-Math.sin(i)*Math.cos(a),Math.sin(a),-Math.cos(i)*Math.cos(a))}this.fire(e,[e.x-Math.sin(e.yaw)*.35,_,e.z-Math.cos(e.yaw)*.35],s);let c=!o.bot&&this.opt.level!==`hard`;++n.burst>(c?2:a<25?10:4)+this.rng()*4&&(n.burst=0,n.burstAt=i+(c?.55:.25)+this.rng()*(.9-n.skill*.5))}}else{e.ads=!1,e.lean=0,n.cover=null,n.cs=0,e.stance!==0&&(e.stance=0),(e.hp<60||e.bleed||e.legAt>i+6)&&i-n.alert>3&&!n.flee&&this.botHeal(e);let t=n.path[0]??n.goal,a=!1;if(t&&t===n.goal&&!this.field&&!this.horde){let o=Math.hypot(t.x-e.x,t.z-e.z);for(o>60&&(!n.bound||Math.hypot(n.bound.x-t.x,n.bound.z-t.z)>24||i-n.laid>45)&&(n.trail=f2(r,e.x,e.z,t.x,t.z),n.bound={x:t.x,z:t.z},n.laid=i),o<40&&(n.trail=[]);n.trail.length&&Math.hypot(n.trail[0].x-e.x,n.trail[0].z-e.z)<9;)n.trail.shift();n.trail.length&&n.bound&&Math.hypot(n.bound.x-t.x,n.bound.z-t.z)<=24&&(t=n.trail[0],a=!0)}if(t&&!(e.useAt&&e.useItem)){let r=t.x-e.x,o=t.z-e.z,d=Math.hypot(r,o);if(!a&&d<(n.path.length?n.exit||this.horde?.38:.7:2.2))n.path.length?n.path.shift():n.goal=null,this.field&&n.post&&!n.path.length&&(n.post.until=i+2+this.rng()*6);else{let t=Math.atan2(-r,-o);n.heading&&(n.stuck>.5||i<n.hold)?t+=n.heading:!this.field&&!this.horde&&(t=this.avoid(e,t,d)),s=-Math.sin(t),c=-Math.cos(t),u=t;let f=a||!!this.storm&&this.storm.dry(e.x,e.z)<25;l=this.field?d>5&&i-n.alert>2&&e.idx%3?En.sprint*.94:En.run:n.path.length?En.run:f||d>40?En.sprint*.93:En.run,n.exit&&n.path.length&&(l=Math.min(l,3.9))}}this.field&&n.post&&!n.path.length&&i<n.post.until&&(u=Math.atan2(-(n.post.x-e.x),-(n.post.z-e.z))+Math.sin(i*.7+e.idx)*.45,e.stance=e.idx%2?1:0),n.hush&&n.target<0?i>n.hush.until||n.flee?n.hush=null:(s=c=0,e.stance=1,u=Math.atan2(-(n.hush.x-e.x),-(n.hush.z-e.z))+Math.sin(i*1.1+e.idx)*.35):i-n.alert<4&&n.target<0&&(u+=Math.sin(i*2+e.idx)*.8)}e.useAt&&(l=Math.min(l,1.6)),e.legAt>i&&(l=Math.min(l,yy.limp));let m=(p?5+n.skill*7:6)*t;e.yaw+=V(it(u,e.yaw),-m,m),e.pitch+=V(d-e.pitch,-m,m);let h=e.x,g=e.z;if(n.blind>i){let t=e.idx*2.1+Math.floor(i*1.4)*2.4;s=Math.cos(t)*.6,c=Math.sin(t)*.6,l=1.6}for(let t of this.fires){let n=Math.hypot(e.x-t.x,e.z-t.z);n>4.4||Math.abs(e.y-t.y)>2||(s=(e.x-t.x)/(n||1)||1,c=(e.z-t.z)/(n||1),l=En.sprint)}let _=Math.hypot(s,c)>.1,v=_&&n.stuck>.25&&n.stuck<.6&&this.rng()<.12;Ee(r,e,+s,+c,l,v,t),b0(this.vehicles,e),e.y<-20&&(e.y=r.heightAt(e.x,e.z)),this.fallCheck(e);let y=Math.hypot(e.x-h,e.z-g)/t;_&&y<l*.3?(n.stuck+=t,n.stuck>.5&&(n.heading===0||n.stuck>1.5&&i-n.jamAt>1&&!n.path.length)&&(n.tries=i-n.jamAt<14&&!n.path.length?Math.min(n.tries+1,6):0,n.side=n.tries?-n.side:this.rng()<.5?-1:1,n.jamAt=i,n.heading=n.side*(n.path.length?.9+this.rng()*1.2:Math.min(3,1.25+n.tries*.34+this.rng()*.4)),n.hold=n.path.length?0:i+.7+n.tries*1.2),n.stuck>4.5&&(n.path=[],n.goal=null,n.lootGoal=0,n.stuck=0,n.heading=0,n.bound=null,n.wander=i+3)):(n.stuck=Math.max(0,n.stuck-t*.8),n.stuck<.05&&i>n.hold&&(n.heading=0))}dig(e,t,n,r,i){if(this.horde)return null;let a=this.t,o=this.world,s={x:t.lx,y:t.ly,z:t.lz},c=e=>{t.cover=null,t.cs=0,t.coverAt=a+e};if(t.cover){if(n<6.5&&r)c(2);else if(a>t.coverOk){t.coverOk=a+.6;let e=wy(o,t.cover.x,t.cover.y,t.cover.z,s);e?t.cover=e:c(0)}}if(!t.cover&&a>t.coverAt&&n>8){t.coverAt=a+1.1+this.rng()*1.3;let r=[s];for(let n of this.players)r.length<3&&n.ai!==t&&n.team!==e.team&&n.idx!==t.target&&n.mode===X.ground&&!n.knock&&a-n.lastLoud<4&&Math.hypot(n.x-e.x,n.z-e.z)<90&&r.push({x:n.x,y:n.y,z:n.z});let i=e.hp<45||t.press>.7,c=this.storm;t.cover=Ty(o,e,r,V(n*.36,4.5,this.field?11:19)*(i?1.25:1),i?-5:t.nerve*9-1.5,this.rng,(e,t)=>(c&&!this.field?c.dry(e,t)<15:!1)||this.field&&(Math.abs(e-li.x)>li.hw-.6||Math.abs(t-li.z)>li.hd-.6)),t.cover&&(t.cs=1,t.cu=a+4,t.cyc=0,t.coverOk=a+.6)}let l=t.cover;if(!l)return null;let u=i.mag<G[i.id].mag*.45&&(e.inv[G[i.id].ammo]??0)>0,d=this.field?.55:1,f=e=>{t.cs=2,t.cu=a+(e+t.press*1.7)*d};if(t.cs===1){if(Math.hypot(l.x-e.x,l.z-e.z)<.45)f(e.hp<60||u?.9:.2+this.rng()*.6);else if(a>t.cu)return c(1.5),null}else if(t.cs===2){if(!e.reloadAt&&!e.useAt&&(u?this.reload(e):(e.hp<72||e.bleed)&&this.botHeal(e)),a>t.cu&&!e.reloadAt&&!e.useAt){if(t.cyc++,this.field&&t.cyc>1+t.nerve*2&&e.hp>40)return t.seenAt=Math.min(t.seenAt,a-2.7),t.target=-1,t.post=null,t.path=[],t.coverAt=a+3+this.rng()*2,t.cover=null,t.cs=0,null;let r=this.players.some(n=>n!==e&&n.team===e.team&&n.ai&&n.ai.target===t.target&&n.ai.cs>1);if(n<110&&t.cyc>(r&&t.nerve>.35?2:4)&&a-t.seenAt>(r?1.5:3)&&t.nerve>.25&&e.hp>55&&t.press<.5){let r=this.rng()<.5?-1:1,i=Math.atan2(e.x-t.lx,e.z-t.lz)+r*(.9+this.rng()*.6),o=V(n*.75,9,45);return t.round={...this.dry(t.lx+Math.sin(i)*o,t.lz+Math.cos(i)*o),until:a+14},t.seenAt=Math.min(t.seenAt,a-2.7),c(1),null}t.cs=3,t.cu=a+1.2+this.rng()*1.5+t.nerve*.7,t.burst=0,t.sawAt=Math.max(t.sawAt,a+.2+(1-t.skill)*.3)}}else i.mag===0||a-e.hurtAt<.12||t.press>.72+t.nerve*.25?f(.7+this.rng()*.8+ +(e.hp<50)):a>t.cu&&f(.5+this.rng()*(1.5-t.nerve*.7));return l}avoid(e,t,n){let r=this.world,i=e.y+.75,a=Math.min(n,3.4),o=n=>{let o=r.raycast(e.x,i,e.z,-Math.sin(t+n),0,-Math.cos(t+n),a,void 0,!0),s=e.x-Math.sin(t+n)*a,c=e.z-Math.cos(t+n)*a;return(o?o.t:a)*(r.heightAt(s,c)<-.7?.3:1)},s=o(0);if(s>a*.96)return t;let c=s+.3,l=0;for(let t of[.45,-.45,.95,-.95,1.5,-1.5]){let n=o(t)-Math.abs(t)*.35+(Math.sign(t)===(e.idx%2?1:-1)?.08:0);n>c&&(c=n,l=t)}return t+l}botHeal(e){if(!e.useAt){if(e.hp>=50&&(e.bleed||e.legAt>this.t+6)&&e.inv.gauze)return this.use(e,`gauze`);e.hp<50&&e.inv.firstaid?this.use(e,`firstaid`):e.hp<78&&e.inv.gauze?this.use(e,`gauze`):e.hp<88&&e.boost<5&&e.inv.skewer?this.use(e,`skewer`):e.hp<92&&e.boost<5&&e.inv.coconut?this.use(e,`coconut`):e.inv.tape&&e.vest&&e.vestDur<mf[e.vest]-90&&this.use(e,`tape`)}}refuge(e,t,n){let r=this.storm,i={x:e,z:t},a=1e9;for(let o of n?[2]:[2,2,1,1]){let n=this.dry(...t4(r.haven(e,t,o,this.rng))),s=Math.hypot(n.x-e,n.z-t),c=s/400+(o===1?.6:0);for(let i=40;i<s;i+=40)r.dry(e+(n.x-e)*i/s,t+(n.z-t)*i/s)<i/5&&(c+=1);c<a&&(a=c,i=n)}return i}leaving(e,t){if(t.exit&&t.path.length)return;t.exit&&(t.outAt=this.t+9),t.exit=!1;let n=t.goal;if(!n||this.t<t.outAt||!this.world.raycast(e.x,e.y+1.7,e.z,0,1,0,9,void 0,!0))return;let r=this.out.inside(e.x,e.y,e.z);if(!r||Math.abs(n.x-r.x)<r.hw+1&&Math.abs(n.z-r.z)<r.hd+1)return;let i=this.out.path(r,e.x,e.y,e.z,n);i?.length&&(t.path=i,t.exit=!0)}botThink(e,t){let n=this.world,r=this.t;if(t.blind>r){t.target=-1;return}let i=this.zone,a=this.storm,o=a&&!this.field?a.dry(e.x,e.z):1e6,s=i.phase>=ty.length;if(o<120&&!s&&r>t.needAt){t.needAt=r+4+this.rng()*2;let n=this.refuge(e.x,e.z,s);t.need=Math.hypot(n.x-e.x,n.z-e.z)/5.6+7}t.flee=o<(s?9:V(t.need,22,80));let c=t=>t?t.mag>0||(e.inv[G[t.id].ammo]||0)>0?G[t.id].tier*10+(G[t.id].slot===2?-15:5):0:-1,l=3,u=0;for(let t=0;t<3;t++){let n=c(e.guns[t]);n>u&&(u=n,l=t)}l!==e.cur&&!e.reloadAt&&(e.cur=l);let d=e.cur<3,f=e.y+ae[e.stance],p=0,m=-1,h=this.field?1:V((r-this.startAt-75)/240,0,1),g=M(38,130+t.skill*170,h)*this.sight,_=.72*(.3+.7*Math.min(1,this.botDuel()/.17));for(let i of this.players){if(i.idx===e.idx||i.team===e.team||i.mode!==X.ground||!i.bot&&e.lastHitBy!==i.idx&&this.unarmedArrival(i))continue;let a=i.x-e.x,o=i.z-e.z,s=Math.hypot(a,o),c=i.veil+(t.target===i.idx&&r-t.seenAt<4?(1-i.veil)*.35:0);if(s>Math.max(7,g*c*(i.bot?_:1))&&r-i.lastShot>.8)continue;let l=Math.abs(it(Math.atan2(-a,-o),e.yaw)),u=r-i.lastLoud<1.5||r-i.lastShot<1.5&&s<45||s<14&&Math.hypot(i.vx,i.vz)>3.6;if(l>1.05&&!u&&!(t.target===i.idx&&r-t.seenAt<3)&&s>4||t.target!==i.idx&&!u&&s>9&&this.rng()>(.3+t.skill*.6)*(1.3-1.15*Math.min(1,s/Math.max(20,g*c)))+Math.max(0,.5-s/60)+Math.min(.2,Math.hypot(i.vx,i.vz)*.03))continue;let d=i.y+re[i.stance]*.8;if(!n.clear(e.x,f,e.z,i.x,d,i.z)||this.smokeBlocks(e.x,f,e.z,i.x,d,i.z))continue;let h=1/(s+12)*(i.knock?.12:1)*(t.target===i.idx?1.6:1)*(e.lastHitBy===i.idx?1.5:1);h>p&&(p=h,m=i.idx)}if(m>=0){let n=this.players[m];if(t.target!==m||r-t.seenAt>2){let i=Math.hypot(n.x-e.x,n.z-e.z);t.sawAt=r+.28+(1-t.skill)*.75+i/500+(n.bot?0:E2[this.opt.level].react),t.burst=0,t.lockAt=t.sawAt}t.target=m,t.seenAt=r,t.lx=n.x,t.ly=n.y,t.lz=n.z;let i=(1-t.skill)*.012+.0025;if(t.errX=(this.rng()-.5)*2*i,t.errY=(this.rng()-.5)*1.4*i,d&&(e.inv.frag||e.inv.fire)&&this.rng()<.02+t.skill*.03){let t=Math.hypot(n.x-e.x,n.z-e.z);t>12&&t<34&&this.botNade(e,n.x,n.y,n.z,t)}!d&&Math.hypot(n.x-e.x,n.z-e.z)<60&&(t.target=-1)}else if(t.target>=0&&r-t.seenAt>2.6){let n=this.players[t.target];if(t.round&&(r>t.round.until||Math.hypot(t.round.x-e.x,t.round.z-e.z)<3||t.flee)&&(t.round=null),t.cover&&t.cs>1&&n.mode===X.ground&&r-t.seenAt<8)return;if(d&&!t.flee&&n.mode!==X.dead&&(r-t.seenAt<9||t.round)&&e.hp>40){let e=t.round??{x:t.lx,z:t.lz};(!t.goal||Math.hypot(t.goal.x-e.x,t.goal.z-e.z)>6)&&(t.path=[],t.goal={x:e.x,z:e.z})}else t.target=-1}if(t.target<0)for(let n of this.noise){if(n.p===e.idx)continue;let i=Math.hypot(n.x-e.x,n.z-e.z);i<n.r*(.3+.7*h)&&r-n.t<.6&&(t.alert=r,d&&!t.flee&&!t.hush&&!t.path.length&&i<95&&r>t.hushAt&&o>60&&e.veh<0&&this.rng()<.3&&(t.hushAt=r+20+this.rng()*25,t.hush={x:n.x,z:n.z,until:r+1.6+this.rng()*3}),d&&!t.flee&&i<150&&h>.6&&this.rng()<.05+t.skill*.1&&!t.path.length&&(t.goal={x:n.x+(this.rng()-.5)*24,z:n.z+(this.rng()-.5)*24}))}if(this.field){(t.target<0||r-t.seenAt>2.6)&&this.fieldThink(e,t);return}let v=!1;if(this.lootNear(e.x,e.z,2.6,n=>{!v&&Math.abs(n.y-e.y)<1.6&&this.wants(e,n.item)&&(v=this.pick(e,n.id),t.looted++)}),v&&!t.flee||!t.flee&&t.target>=0&&r-t.seenAt<2.6)return;let y=t.flee&&o>0&&this.players.some(t=>t!==e&&t.team===e.team&&t.knock&&t.mode===X.ground&&Math.hypot(t.x-e.x,t.z-e.z)<9);if((!t.flee||y)&&this.squadThink(e,t))return;let b=this.leader(e),x=!!b&&b.mode===X.ground&&Math.hypot(b.x-e.x,b.z-e.z)<60;if(o<(s?34:84+e.idx%5*9)&&!(x&&b&&!b.bot)){if(t.goal&&a.dry(t.goal.x,t.goal.z)>(s?o+8:100)){this.leaving(e,t);return}let n=this.refuge(e.x,e.z,s);if(!s&&t.car<0&&!b&&r>t.noCar&&Math.hypot(n.x-e.x,n.z-e.z)>220&&this.findCar(e,t,90))return;if(t.car<0){t.exit||(t.path=t.path.length>2?[]:t.path),t.goal=n,t.lootGoal=0,this.leaving(e,t);return}}if(t.car>=0){let o=this.vehicles[t.car];if(o.dead||o.seats[0]>=0||r>t.noCar)this.leaveCar(t);else if(_0(o,e.x,e.z)<2.4){if(this.enter(e,o.id),e.veh>=0){let r=a?a.haven(o.x,o.z,2,this.rng):{x:e.x,z:e.z};if(i.phase===0&&!i.soon&&i.t>40){let e=n.pois.filter(e=>!e.isle&&e.id!==`mangrove`&&Math.hypot(e.x-o.x,e.z-o.z)>260&&(!a||a.dry(e.x,e.z)>200)),t=e[Math.floor(this.rng()*e.length)];t&&(r={x:t.x,z:t.z})}t.route=Tv(n,o.x,o.z,r.x,r.z),t.path=[],t.goal=null,t.jams=0,t.jam=0,t.rev=0,t.drive={gas:0,steer:0,brake:!1}}else this.leaveCar(t);return}else t.goal||={x:o.x+Math.cos(o.yaw)*1.4,z:o.z-Math.sin(o.yaw)*1.4}}if(t.goal&&!t.path.length&&this.leaving(e,t),t.goal||t.path.length||t.noCar===0&&!b&&this.findCar(e,t,190))return;let S=!e.guns[0]||!e.guns[1]||e.vest<2||(e.inv[G[(e.guns[0]??{id:`ac5`}).id].ammo]||0)<60;if(e.idx%4==0&&!b&&d&&i.phase<3&&o<240&&r>t.noCar&&this.rng()<.25&&this.findCar(e,t,170))return;if(S&&r>t.wander){let i=1e9,o=null;if(this.lootNear(e.x,e.z,16,r=>{if(Math.abs(r.y-e.y)>1.2||!this.wants(e,r.item))return;let a=Math.hypot(r.x-e.x,r.z-e.z)*(ud(r.item)&&!d?.3:1);a<i&&r.id!==t.lootGoal&&n.clear(e.x,e.y+.7,e.z,r.x,r.y+.7,r.z)&&(i=a,o=r)}),o){let e=o;t.path=[{x:e.x,z:e.z}],t.lootGoal=e.id;return}let s=null;for(let t=0;t<n.doors.length;t++){let r=n.doors[t],i=Math.hypot(r.ox-e.x,r.oz-e.z);if(i>170||b&&Math.hypot(r.ox-b.x,r.oz-b.z)>48||a&&a.dry(r.ox,r.oz)<40||!r.spots.some(e=>{let t=n.lootSpots[e],r=!1;return this.lootNear(t.x,t.z,1.2,()=>r=!0),r}))continue;let o=i*(.7+this.rng()*.8);(!s||o<s.d)&&(s={d:o,i:t})}if(s){let i=n.doors[s.i],a=i.spots.map(e=>n.lootSpots[e]).sort((e,t)=>Math.hypot(e.x-i.ix,e.z-i.iz)-Math.hypot(t.x-i.ix,t.z-i.iz)).slice(0,3);this.scavenge(e),t.path=[{x:i.ox,z:i.oz},{x:i.ix,z:i.iz},...a.map(e=>({x:e.x,z:e.z})),{x:i.ix,z:i.iz},{x:i.ox,z:i.oz}],!d&&++t.wander&&r-this.startAt>75&&(e.guns[0]={id:this.rng()<.5?`ac7`:this.rng()<.5?`sm9`:`ac5`,mag:30,scope:0},e.inv[G[e.guns[0].id].ammo]=60,e.cur=0);return}}if(x&&b){this.rng()<.2&&(t.goal=this.dry(b.x+(this.rng()-.5)*16,b.z+(this.rng()-.5)*16));return}if(o<300&&!s&&r>t.noCar&&d&&this.findCar(e,t,e.idx%4==0?190:100))return;if(s){let n=a.haven(e.x,e.z,1,this.rng);t.goal=this.dry(n.x,n.z);return}if(i.phase>0&&o<170&&this.rng()<.5){t.goal=this.dry(...t4(a.haven(e.x,e.z,3,this.rng)));return}let C=this.rng()*6.28,w=this.dry(e.x+Math.cos(C)*(40+this.rng()*60),e.z+Math.sin(C)*(40+this.rng()*60));t.goal=a&&a.dry(w.x,w.z)<40?this.dry(...t4(a.haven(e.x,e.z,2,this.rng))):w}scavenge(e){let t=(this.t-this.startAt)/60;if(t<.7)return;let n=e=>Math.min(e,1+ +(this.rng()<t*.13)+ +(t>5&&this.rng()<.12)),r=t=>{let r=n(3);this.rng()>.42||e[t]>=r||(e[t]=r,t===`vest`&&(e.vestDur=mf[r]),t===`helmet`&&(e.helmetDur=hf[r]))};r(`vest`),r(`helmet`),r(`bag`),this.rng()<.5&&(e.inv.gauze=Math.min(8,(e.inv.gauze||0)+2)),this.rng()<.16&&(e.inv.frag=Math.min(2,(e.inv.frag||0)+1)),this.rng()<.2&&(e.inv.skewer=Math.min(3,(e.inv.skewer||0)+1));for(let t of e.guns)if(t){e.inv[G[t.id].ammo]=Math.min(150,(e.inv[G[t.id].ammo]||0)+30),!t.scope&&G[t.id].scopeMax>=2&&this.rng()<.18&&(t.scope=G[t.id].scopeMax>=4&&this.rng()<.4?4:2);for(let e of Sd)Ed(t.id,e)&&!ef(e,t.att??0)&&this.rng()<(e===`supp`?.03:.08)&&(t.att=(t.att??0)|xd[e])}}squadThink(e,t){let n=this.leader(e);if((this.opt.squad??1)<2)return!1;let r=null,i=70;for(let t of this.players)if(t!==e&&t.team===e.team&&t.knock&&t.mode===X.ground&&!this.players.some(n=>n!==e&&n.reviving===t.idx)){let n=Math.hypot(t.x-e.x,t.z-e.z);n<i&&(i=n,r=t)}if(r&&this.t-t.seenAt>1.6)return i<1.9?(this.revive(e,r.idx),t.path=[],t.goal=null):(t.path=[],t.goal={x:r.x,z:r.z},i<3&&(t.path=[{x:r.x,z:r.z}])),!0;if(t.order){if(this.t>t.order.until)t.order=null;else if(this.t-t.seenAt>2)return Math.hypot(t.order.x-e.x,t.order.z-e.z)>2.2?(t.path=[],t.goal={x:t.order.x,z:t.order.z},t.lootGoal=0,!0):(t.order.until=Math.min(t.order.until,this.t+14),!1)}if(!n||n.mode!==X.ground)return!1;let a=Math.hypot(n.x-e.x,n.z-e.z);if(n.veh>=0){let r=this.vehicles[n.veh];if(_0(r,e.x,e.z)<2.4&&Math.abs(r.v)<3?this.enter(e,r.id):a<90&&(t.path=[],t.goal={x:r.x+Math.cos(r.yaw)*1.5,z:r.z-Math.sin(r.yaw)*1.5}),a<90||e.veh>=0)return!0}if(a>(this.t<t.close?7:t.path.length?46:20)){let r=e.idx*2.4+Math.floor(this.t/9),i=3.5+e.idx%3*2;return t.path=[],t.goal=this.dry(n.x+Math.cos(r)*i,n.z+Math.sin(r)*i),t.lootGoal=0,!0}return!1}botRide(e,t,n,r){let i=this.vehicles[e.veh];if(!n||n.veh!==e.veh||i.hp<w1[i.type].hp*.18){Math.abs(i.v)<7&&this.exit(e);return}t.think-=r,t.think<=0&&(t.think=.25+this.rng()*.15,this.botThink(e,t));let a=e.cur<3?e.guns[e.cur]:null;a&&a.mag===0&&!e.reloadAt&&this.reload(e);let o=t.target>=0?this.players[t.target]:null;this.busySeat(e)||!a||!o||this.t-t.seenAt>1.2?(e.yaw+=V(it(i.yaw+(e.seat%2?.7:-.7),e.yaw),-3*r,3*r),e.pitch*=.9):this.aimAndFire(e,t,o,a,r)}aimAndFire(e,t,n,r,i){let a=G[r.id],o=e.y+ae[e.stance],s=Math.hypot(t.lx-e.x,t.lz-e.z),c=Math.atan2(-(t.lx-e.x),-(t.lz-e.z)),l=Math.atan2(t.ly+re[n.stance]*.62-o,s),u=(5+t.skill*7)*i;if(e.yaw+=V(it(c,e.yaw),-u,u),e.pitch+=V(l-e.pitch,-u,u),Math.abs(it(c,e.yaw))>.12||this.t<t.sawAt||e.reloadAt||e.useAt||this.t<t.burstAt||this.t-e.lastShot<a.delay/1e3+(a.auto?0:.2))return;let d=(.012+(1-t.skill)*.025)*this.wild(e,t,n)+a.ads,f=[];for(let t=0;t<a.pellets;t++){let t=e.yaw+(this.rng()+this.rng()-1)*d,n=e.pitch+(this.rng()+this.rng()-1)*d*.8;f.push(-Math.sin(t)*Math.cos(n),Math.sin(n),-Math.cos(t)*Math.cos(n))}this.fire(e,[e.x,o,e.z],f),++t.burst>5&&(t.burst=0,t.burstAt=this.t+.5+this.rng()*.7)}leaveCar(e){e.car=-1,e.goal=null,e.path=[],e.route=[],e.drive=null,e.noCar=this.t+50}findCar(e,t,n){let r=null,i=n;for(let t of this.vehicles){if(t.dead||w1[t.type].boat||t.seats[0]>=0||Math.abs(t.v)>1||t.hp<300||t.flat)continue;let n=Math.hypot(t.x-e.x,t.z-e.z);n<i&&(i=n,r=t)}return r?(t.car=r.id,t.noCar=this.t+45,t.path=[],t.goal={x:r.x+Math.cos(r.yaw)*1.4,z:r.z-Math.sin(r.yaw)*1.4},!0):(t.noCar=this.t+15,!1)}botDrive(e,t,n){let r=this.vehicles[e.veh],i=t.drive??={gas:0,steer:0,brake:!1},a=Math.abs(r.v);for(;t.route.length&&Math.hypot(t.route[0].x-r.x,t.route[0].z-r.z)<6+a*.38;)t.route.shift();let o=t.route[0],s=!o||r.hp<w1[r.type].hp*.24||!!(r.flat&r.flat-1)||t.jams>3||e.seat!==0;if(e.yaw=r.yaw,e.pitch=0,s){i.gas=0,i.steer=0,i.brake=!0,a<2.5&&(this.exit(e),this.leaveCar(t));return}i.brake=!1;let c=Math.atan2(-(o.x-r.x),-(o.z-r.z)),l=it(c,r.yaw),u=t.route[2]??o,d=Math.abs(it(Math.atan2(-(u.x-r.x),-(u.z-r.z)),r.yaw));if(this.t<t.rev){i.gas=-.8,i.steer=V(l*2,-1,1);return}let f=6+a*.75,p=e=>{let t=r.yaw+e,n=this.world.raycast(r.x-Math.sin(r.yaw)*1.6,r.y+.75,r.z-Math.cos(r.yaw)*1.6,-Math.sin(t),Math.sin(r.pitch),-Math.cos(t),f,void 0,!0);return n?n.t:f},m=Math.min(p(l*.5),p(.09),p(-.09));if(m<f*.95){let e=Math.min(p(.3),p(.42)),t=Math.min(p(-.3),p(-.42));l+=(e>t?.55:-.55)*V(1.3-m/f,.3,1)}let h=Math.min(19+t.skill*5,6+15*Math.max(0,1-Math.max(Math.abs(l),d)/.9)+m/f*4);i.steer=V(-l*2.3,-1,1),i.gas=V((h-r.v)/3,-.9,1),a<.8?t.jam+=n:t.jam=Math.max(0,t.jam-n),t.jam>1.4&&(t.jam=0,t.jams++,t.rev=this.t+1.5)}dry(e,t){let n=this.world;for(let r=0;r<60;r++){let i=r*2.4,a=Math.sqrt(r)*9,o=V(e+Math.cos(i)*a,-1e3,1e3),s=V(t+Math.sin(i)*a,-1e3,1e3);if(n.heightAt(o,s)>1.1)return{x:o,z:s}}let r=_n[pn(e,t)];return{x:r.x,z:r.z}}botNade(e,t,n,r,i){let a=V(i/14,.8,1.9),o=(n-e.y-1.2+4.9*a*a)/a,s=e.inv.fire&&(!e.inv.frag||this.rng()<.5)?2:0;this.take(e,sf[s],1),this.throwNade(e,s,[(t-e.x)/a,V(o,2,13),(r-e.z)/a])}wants(e,t){if(ud(t))return G[t].slot===2?!e.guns[2]&&!e.guns[0]:!e.guns[0]||!e.guns[1]?e.guns[0]?.id!==t:G[t].tier>G[e.guns[+(e.cur===1)].id].tier;if(vd(t))return!e.mel;let n=/^(vest|helmet|bag)(\d)$/.exec(t);return n?e[n[1]]<Number(n[2]):lf[e.bag]-this.load(e)<of[t].w?!1:/^a(\d|sn)/.test(t)?e.guns.some(e=>e&&G[e.id].ammo===t)&&(e.inv[t]||0)<150:t.startsWith(`scope`)?e.guns.some(e=>e&&e.scope<Number(t.slice(5))&&G[e.id].scopeMax>=Number(t.slice(5))):Cd(t)?e.guns.some(e=>e&&Ed(e.id,t)&&!((e.att??0)&xd[t])&&!ef(t,e.att??0)):(e.inv[t]||0)<(t===`gauze`?9:3)}me(e){return{hp:Math.round(e.hp*10)/10,boost:Math.round(e.boost),ml:e.mel?vf(e.mel):-1,cm:Math.max(0,Math.round((e.calm-this.t)*10)/10),vest:e.vest,vd:Math.round(e.vestDur),helmet:e.helmet,hd:Math.round(e.helmetDur),bag:e.bag,cur:e.cur,guns:e.guns.map(e=>e?[vf(e.id),e.mag,e.scope,e.att??0]:null),inv:Object.keys(e.inv).map(t=>[vf(t),e.inv[t]]),rl:e.reloadAt?Math.max(0,e.reloadAt-this.t):0,use:e.reviving>=0?Math.max(.01,e.reviveAt-this.t):e.useAt?Math.max(0,e.useAt-this.t):0,useItem:e.reviving>=0?-2:e.useItem?vf(e.useItem):-1,kills:e.kills,mode:e.mode,load:Math.round(this.load(e)),dmg:Math.round(e.dmgDone),veh:e.veh,seat:e.seat,bl:e.knock?0:e.bleed,lg:Math.max(0,Math.round((e.legAt-this.t)*10)/10),ar:Math.max(0,Math.round((e.armAt-this.t)*10)/10),kn:+!!e.knock,rv:this.revivedIn(e)}}revivedIn(e){if(!e.knock)return 0;for(let t of this.players)if(t.reviving===e.idx)return Math.max(.01,t.reviveAt-this.t);return 0}snapshot(e,t,n=650){let r=[];for(let i of this.players){if(e&&i.idx===e.idx||i.mode===X.dead&&this.t-i.diedAt>1.5||t&&!(e&&i.team===e.team)&&Math.hypot(i.x-t.x,i.z-t.z)>n||t&&e&&i.team!==e.team&&e.snaps+i.idx&1&&Math.hypot(i.x-t.x,i.z-t.z)>260)continue;let a=b2(i,this.t);for(let e=0;e<12;e++)r.push(a[e])}let i=[],a=e?e.snaps++:0;for(let e of this.vehicles)e.y<-50||t&&Math.hypot(e.x-t.x,e.z-t.z)>n+60||e.still>1.2&&a>2&&(a+e.id)%16||i.push(...v0(e,e.seats[0]>=0?this.players[e.seats[0]].at:0,this.t));let o=this.zone;return{t:Math.round(this.t*1e3)/1e3,ph:this.phase,al:this.alive(),tm:this.teams(),z:{...o,t:Math.round(o.t*10)/10,k:Math.round(o.k*1e3)/1e3},...e&&this.phase===`lobby`?{ln:this.wish.get(e.team)??-1}:{},p:r,v:i,me:e?this.me(e):null,...this.horde?{zm:this.horde.state(e)}:this.field?{td:[this.score[0],this.score[1],Math.ceil(this.timeLeft()),e?.backAt?Math.max(0,Math.round((e.backAt-this.t)*10)/10):0,e?.kit??0,e?.deaths??0]}:{},cd:this.phase===`sail`?this.landIn(e):Math.max(0,Math.ceil(this.countdown))}}},t4=e=>[e.x,e.z],Z=e=>Math.round(e*100)/100;function n4(e,t,n){let r=Math.hypot(t.vx,t.vy,t.vz);if(r<.05)return!0;let i=e.raycast(t.x,t.y,t.z,t.vx/r,t.vy/r,t.vz/r,r*n+.06),a=!!i&&i.t<=r*n+.06;if(i&&a){let e=t.vx*i.nx+t.vy*i.ny+t.vz*i.nz;t.x=i.x+i.nx*.07,t.y=i.y+i.ny*.07,t.z=i.z+i.nz*.07,t.vx=(t.vx-1.45*e*i.nx)*.62,t.vy=(t.vy-1.45*e*i.ny)*.62,t.vz=(t.vz-1.45*e*i.nz)*.62,i.ny>.6&&Math.abs(t.vy)<1&&(t.vy=0)}else t.x+=t.vx*n,t.y+=t.vy*n,t.z+=t.vz*n;return t.vy-=13*n,a}var r4=class extends ar{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new yt;e.deleteAttribute(`uv`);let t=new yr({side:1}),n=new yr,r=new ir(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new F(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new ge(e,n,6),o=new tn;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new F(e,i4(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new F(e,i4(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new F(e,i4(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new F(e,i4(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new F(e,i4(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new F(e,i4(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function i4(e){return new cr({color:0,emissive:0xffffff,emissiveIntensity:e})}var a4=e=>{let t=new Tt(e);return[t.r,t.g,t.b]};function Q(e,t,n,r,i){let a=e.index?e.toNonIndexed():e;i&&a.applyMatrix4(i);let o=a.attributes.position.count,s=new O;return s.setAttribute(`position`,a.attributes.position),s.setAttribute(`normal`,a.attributes.normal),s.setAttribute(`color`,new nt(new Float32Array(o*3).map((e,n)=>t[n%3]),3)),s.setAttribute(`aPbr`,new nt(new Float32Array(o*2).map((e,t)=>t%2?r:n),2)),s}function o4(e,t,n){let r=e.attributes.color.array.slice(),i=Q(e,[1,1,1],t,.02,n),a=i.attributes.color.array;for(let e=0;e<a.length;e++)a[e]*=r[e];return i}var $=(e,t,n,r=0,i=0,a=0,o=1)=>new xt().compose(new H(e,t,n),new mn().setFromEuler(new ci(r,i,a)),new H(o,o,o)),s4=(e,t,n)=>new yt(e,t,n),c4=(e,t,n,r=16)=>new an(e,t,n,r);function l4(e){if(ud(e)){let t=lm(e).clone();return t.applyMatrix4($(0,.045,.1,0,0,Math.PI/2)),t}if(vd(e)){let t=Cg(e).clone();return t.applyMatrix4($(0,.02,0,Math.PI/2,0,0)),t}let t=a4(of[e].color),n=Number(e.slice(-1)),r=[.03,.032,.035],i=[.1,.104,.11],a=[];if(/^a(\d|sn)/.test(e)){a.push(Q(s4(.2,.11,.13),t,.6,.2,$(0,.055,0)),Q(s4(.205,.02,.135),r,.5,.4,$(0,.1,0)));for(let e=0;e<4;e++)a.push(Q(c4(.007,.009,.06,8),[.62,.4,.12],.25,.9,$(-.05+e*.03,.02,.1+e%2*.02,Math.PI/2,0,e*.4)))}else if(e===`firstaid`)a.push(Q(s4(.3,.13,.2),[.03,.21,.16],.45,.1,$(0,.065,0)),Q(s4(.304,.05,.204),[.62,.58,.46],.5,.05,$(0,.152,0)),Q(s4(.1,.026,.03),r,.5,.3,$(0,.19,0)),Q(c4(.016,.016,.07,10),[.72,.7,.62],.4,0,$(0,.179,.066,0,0,Math.PI/2)),Q(c4(.0165,.0165,.035,10),[.5,.2,.05],.4,0,$(.0176,.179,.066,0,0,Math.PI/2)));else if(e===`gauze`)a.push(Q(c4(.05,.05,.1),[.75,.72,.64],.95,0,$(0,.05,0,0,0,Math.PI/2)),Q(c4(.012,.012,.104,10),[.3,.28,.24],.95,0,$(0,.05,0,0,0,Math.PI/2)),Q(s4(.1,.004,.13),[.78,.75,.68],.95,0,$(0,.004,.09)));else if(e===`coconut`)a.push(Q(new en(.088,18,12),[.12,.26,.045],.6,0,$(0,.085,0)),Q(c4(.05,.066,.034,9),[.66,.6,.44],.8,0,$(0,.163,0)),Q(c4(.026,.026,.004,12),[.2,.16,.09],.4,0,$(0,.181,0)),Q(c4(.004,.004,.13,6),[.62,.06,.05],.4,0,$(.012,.215,0,.12,0,-.32)));else if(e===`inhaler`)a.push(Q(c4(.013,.013,.07,14),[.62,.66,.6],.3,.1,$(0,.014,0,Math.PI/2)),Q(c4(.0145,.0145,.032,14),[.05,.36,.22],.3,.1,$(0,.015,.046,Math.PI/2)),Q(c4(.0135,.0135,.02,14),[.5,.33,.04],.35,.1,$(0,.014,-.01,Math.PI/2)));else if(e===`skewer`)a.push(Q(new en(.05,12,9),[.72,.7,.62],.5,0,$(-.075,.042,0,0,0,0)),Q(c4(.02,.008,.035,8),[.72,.7,.62],.4,0,$(-.075,.105,0)),Q(c4(.0095,.0095,.008,8),[.6,.05,.05],.6,0,$(-.075,.09,0)),...[0,1,2].flatMap(e=>[Q(c4(.0026,.0026,.25,5),[.46,.34,.17],.8,0,$(.02+e*.034,.014,.02,Math.PI/2,0,(e-1)*.12)),...[0,1,2,3].map(t=>Q(new en(.0155,7,5),t%2?[.28,.1,.03]:[.36,.14,.045],.45,0,$(.02+e*.034+(e-1)*-(.02-t*.026)*.12,.016,-.02-t*.026)))]));else if(e===`tape`)a.push(Q(new P(.05,.019,4,26),[.27,.285,.3],.5,.3,$(0,.02,0,Math.PI/2,0,0)),Q(new P(.034,.012,4,22),[.3,.2,.1],.9,0,$(0,.02,0,Math.PI/2)));else if(e.startsWith(`vest`))a.push(o4(lh(n),.88,$(0,.19,0,-Math.PI/2,0,0)));else if(e.startsWith(`helmet`))a.push(o4(ph(n),.6,$(0,.085,0)));else if(e.startsWith(`bag`))a.push(o4(hh(n),.9,n===3?$(0,.24,0):$(0,.11,0,Math.PI/2,0,0)));else if(e.startsWith(`scope`)){let t=e===`scope8`?.3:e===`scope4`?.2:.09;a.push(Q(c4(.028,.028,t),r,.35,.6,$(0,.04,0,Math.PI/2)),Q(c4(.038,.03,.05),r,.35,.6,$(0,.04,t/2,Math.PI/2)),Q(s4(.03,.03,.07),[.08,.08,.09],.5,.5,$(0,.012,0)))}else e===`supp`?a.push(Q(c4(.026,.026,.24,18),i,.6,.35,$(0,.028,0,Math.PI/2)),...[-.1,-.07,.1].map(e=>Q(c4(.028,.028,.01,18),[.07,.07,.075],.45,.6,$(0,.028,e,Math.PI/2)))):e===`comp`?a.push(Q(c4(.026,.026,.11,16),[.09,.092,.095],.4,.8,$(0,.028,0,Math.PI/2)),...[-.03,0,.03].map(e=>Q(s4(.056,.02,.014),[.005,.005,.005],.9,0,$(0,.028,e)))):e===`emag`?a.push(Q(s4(.034,.075,.15),i,.6,.35,$(0,.038,-.06)),Q(s4(.034,.075,.13),i,.6,.35,$(0,.042,.07,0,0,0)),Q(s4(.038,.082,.014),[.06,.062,.065],.5,.4,$(0,.04,.135)),Q(s4(.02,.05,.02),[.62,.4,.12],.25,.9,$(0,.04,-.14))):e===`grip`?a.push(Q(c4(.022,.026,.13,14),i,.85,.05,$(0,.028,.02,Math.PI/2)),Q(s4(.04,.07,.022),[.07,.07,.075],.6,.3,$(0,.036,-.055))):e===`fire`?a.push(Q(c4(.036,.038,.15,16),[.2,.09,.02],.12,.1,$(0,.075,0)),Q(c4(.014,.034,.045,14),[.2,.09,.02],.12,.1,$(0,.172,0)),Q(c4(.013,.013,.05,12),[.17,.08,.02],.15,.1,$(0,.215,0)),Q(c4(.0375,.0385,.06,16),[.62,.55,.38],.9,0,$(0,.075,0)),Q(s4(.024,.05,.02),[.6,.56,.48],.95,0,$(.004,.25,0,.2,.3,.25))):e===`flash`?a.push(...[0,1,2,3,4,5,6].map(e=>Q(c4(.0125,.0125,.13,9),e%2?[.5,.03,.025]:[.42,.02,.02],.7,0,$(e?Math.cos(e*1.047)*.026:0,.065,e?Math.sin(e*1.047)*.026:0))),Q(c4(.0405,.0405,.022,14),[.6,.44,.08],.5,.2,$(0,.065,0)),Q(c4(.0022,.0022,.07,5),[.5,.48,.42],.9,0,$(.006,.162,0,0,0,-.2))):e===`frag`?a.push(Q(new en(.045,14,10),[.07,.1,.04],.6,.3,$(0,.045,0)),Q(c4(.014,.014,.04),[.4,.4,.4],.3,.8,$(0,.1,0)),Q(s4(.012,.07,.02),[.4,.4,.38],.3,.8,$(.03,.08,0,0,0,.3))):a.push(Q(c4(.032,.032,.13),[.35,.38,.4],.5,.4,$(0,.065,0)),Q(c4(.033,.033,.02),[.6,.6,.6],.5,.4,$(0,.09,0)),Q(c4(.012,.012,.03),r,.4,.7,$(0,.145,0)));let o=de(a,!1);return Cd(e)&&o.scale(1.35,1.35,1.35),rm(o),o.computeBoundingSphere(),o}var u4=class{constructor(e,t,n=13){this.roofed=t,this.nearR=n,this.group=new Tn,this.meshes=[],this.last=new H(1e9,0,0),this.dirty=!0,this.timer=0,this.shade=new Map,this.out=new Tt(1,1,1),this.inside=new Tt(.62,.55,.46),this.fly=new Map,this.onLand=null,this.feet=new Map,this.live=null;let r=new yr({vertexColors:!0});e(r),pm(r);for(let e of _f)for(let t of[!1,!0]){let n=l4(e),i=new ge(t?id(n,.026):ud(e)?id(n,.004):n,r,48);i.count=0,i.setColorAt(0,this.out),i.castShadow=!t,i.receiveShadow=!0,i.frustumCulled=!1,i.visible=!1,this.meshes.push(i),this.group.add(i)}}toss(e){if(!e.f||this.fly.size>12)return;let t=_f.indexOf(e.item)*2,n=new F(this.meshes[t].geometry,this.meshes[t].material);n.castShadow=n.receiveShadow=!0,this.group.add(n);let r=new H(...e.f),i=new H(e.x,e.y+.01,e.z),a=Math.max(.2,r.y-i.y),o=ud(e.item)||e.item.startsWith(`vest`)||e.item.startsWith(`bag`);this.fly.set(e.id,{m:n,t:0,dur:.16+Math.sqrt(2*a/9.8),a:r,b:i,q0:new mn().setFromEuler(new ci(ud(e.item)?1.2:.4,e.id,.6)),q1:new mn().setFromAxisAngle(new H(0,1,0),e.id*2.399%6.283),ax:new H(Math.sin(e.id*3),.3,Math.cos(e.id*5)).normalize(),h:o?.08:.16}),e.f=void 0,this.dirty=!0}animate(e){for(let[t,n]of this.fly){let r=n.t;n.t+=e;let i=n.dur,a=Math.min(1,n.t/i),o=n.t>i?Math.min(1,(n.t-i)/.2):0;n.m.position.lerpVectors(n.a,n.b,a*.86+o*.14),n.m.position.y=a<1?n.a.y+(n.b.y-n.a.y)*a*a+Math.sin(a*Math.PI)*.12:n.b.y+Math.sin(o*Math.PI)*n.h*.6,a<1?n.m.quaternion.setFromAxisAngle(n.ax,a*4.4).multiply(n.q0):n.m.quaternion.slerp(n.q1,1-Math.exp(-e*18)),r<i&&n.t>=i&&this.onLand?.(n.b.x,n.b.y,n.b.z,_f[this.meshes.findIndex(e=>e.geometry===n.m.geometry)>>1]),o>=1&&(this.group.remove(n.m),this.fly.delete(t),this.dirty=!0,this.timer=0)}}lying(e,t,n){if(this.live)for(let r of this.live.values()){let i=r.x-e.x,a=r.z-e.z,o=i*i+a*a;if(o>t*t||Math.abs(r.y-e.y)>5||this.fly.has(r.id))continue;let s=this.feet.get(r.item);if(!s){let e=this.meshes[_f.indexOf(r.item)*2].geometry;e.computeBoundingBox();let t=e.boundingBox;this.feet.set(r.item,s=[Math.max(.05,(t.max.x-t.min.x)/2)+.05,Math.max(.05,(t.max.z-t.min.z)/2)+.05])}n.add(r.x,r.y-.012,r.z,r.id*2.399%6.283,s[0],s[1],.6*Math.min(1,(t-Math.sqrt(o))/5),.6)}}gone(e){let t=this.fly.get(e);t&&(this.group.remove(t.m),this.fly.delete(e))}update(e,t,n,r){if(this.timer-=n,this.live=t,!this.dirty&&this.last.distanceToSquared(e)<9||this.timer>0)return;this.timer=.12,this.dirty=!1,this.last.copy(e);let i=Array(this.meshes.length).fill(0),a=new xt,o=new mn,s=new H(0,1,0),c=new H,l=new H(1,1,1);for(let n of t.values()){if(this.fly.has(n.id))continue;let t=n.x-e.x,u=n.z-e.z,d=t*t+u*u;if(d>r*r||Math.abs(n.y-e.y)>60)continue;let f=_f.indexOf(n.item)*2+ +(d>this.nearR*this.nearR);if(i[f]>=48)continue;o.setFromAxisAngle(s,n.id*2.399%6.283),a.compose(c.set(n.x,n.y+.01,n.z),o,l);let p=this.shade.get(n.id);p===void 0&&this.shade.set(n.id,p=this.roofed(n)),this.meshes[f].setColorAt(i[f],p?this.inside:this.out),this.meshes[f].setMatrixAt(i[f]++,a)}this.meshes.forEach((e,t)=>{e.count=i[t],e.visible=i[t]>0,i[t]&&(e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0))})}dispose(){this.meshes.forEach(e=>{e.geometry.dispose(),e.dispose()}),this.group.removeFromParent()}},d4={},f4=0,p4=new Set,m4=()=>(vu.useSyncExternalStore(e=>(p4.add(e),()=>void p4.delete(e)),()=>f4),d4),h4={},g4={},_4=0,v4=0,y4=!1,b4=null,x4=new Set,S4=new Set,C4=()=>(vu.useSyncExternalStore(e=>(S4.add(e),()=>void S4.delete(e)),()=>v4),g4);function w4(e){b4=e}function T4(e,t,n,r,i,a,o=1.05,s=!1){let c=new Uint16Array(i*a*4);e.readRenderTargetPixels(t,0,0,i,a,c),n.width=i,n.height=a;let l=r.createImageData(i,a),u=bn.fromHalfFloat,d=e=>{let t=e*o,n=t*(2.51*t+.03)/(t*(2.43*t+.59)+.14);return Math.min(1,Math.max(0,n))**(1/2.2)*255};for(let e=0;e<a;e++)for(let t=0;t<i;t++){let n=((a-1-e)*i+t)*4,r=(e*i+t)*4;if(s){l.data[r]=d(u(c[n])),l.data[r+1]=d(u(c[n+1])),l.data[r+2]=d(u(c[n+2])),l.data[r+3]=255;continue}let o=u(c[n+3]);o<.004||(l.data[r]=d(u(c[n])/o),l.data[r+1]=d(u(c[n+1])/o),l.data[r+2]=d(u(c[n+2])/o),l.data[r+3]=Math.min(1,o)*255)}return r.putImageData(l,0,0),n.toDataURL(`image/png`)}function E4(e){if(_4)return;let t=new ar,n=new ca(e),r=n.fromScene(new r4,.025);t.environment=r.texture,t.environmentIntensity=.92;let i=new di(0xfff2dc,2.55);i.position.set(-1.6,2.3,2.4);let a=new di(0x9fd0ff,2.9);a.position.set(1.8,1.8,-2.2);let o=new di(0xffd4a8,.95);o.position.set(1.4,-1.3,1.8),t.add(i,a,o);let s=lm(`ac5`),c=new nr(-1,1,1,-1,.01,10),l=document.createElement(`canvas`),u=l.getContext(`2d`),d={t:e.getRenderTarget(),tone:e.toneMapping,exp:e.toneMappingExposure,auto:e.autoClear,a:e.getClearAlpha(),c:e.getClearColor(new Tt),sh:e.shadowMap.enabled,sha:e.shadowMap.autoUpdate};e.shadowMap.enabled=!1,e.shadowMap.autoUpdate=!1,e.toneMapping=4,e.toneMappingExposure=1.2,e.autoClear=!0,e.setClearColor(0,0);let m=new fe(448,192,{samples:4,type:Te}),h=new A,g=new F(s,h);g.rotation.set(.06,-Math.PI/2-.22,.03,`XYZ`),t.add(g),g.updateMatrixWorld(!0);let _=new ht().setFromObject(g,!0),v=_.getCenter(new H),y=_.getSize(new H),b=Math.max(y.x/2,y.y/2*448/192)*1.12;c.left=-b,c.right=b,c.top=b*192/448,c.bottom=-c.top,c.position.set(v.x,v.y,v.z+3),c.updateProjectionMatrix();for(let n of p){let r=um();pm(r,n.id,0),g.material=r,e.setRenderTarget(m),e.clear(),e.render(t,c),h4[n.id]=T4(e,m,l,u,448,192,1.08),g4[n.id]=h4[n.id],r.dispose()}let x=new em(!1);x.setGun(`ac5`,s),g.add(x.group),bp.value=1.45;let S=new Tt(593429);f.forEach((n,r)=>{let i=um();pm(i,r===0?`standard`:`dragon_obsidian`,r),g.material=i,x.setAura(r),x.group.visible=r>0,e.setClearColor(r>0?S:0,+(r>0)),e.setRenderTarget(m),e.clear(),e.render(t,c),g4[n.id]=T4(e,m,l,u,448,192,1.12,r>0),i.dispose()}),g.remove(x.group),x.dispose(),t.remove(g),h.dispose(),m.dispose(),e.setRenderTarget(d.t),e.toneMapping=d.tone,e.toneMappingExposure=d.exp,e.autoClear=d.auto,e.setClearColor(d.c,d.a),e.shadowMap.enabled=d.sh,e.shadowMap.autoUpdate=d.sha,r.dispose(),n.dispose(),_4++,v4++,x4.forEach(e=>e()),S4.forEach(e=>e())}var e3={outfit:{w:240,h:300,fov:26,cy:.96,cz:4.15,ty:.88,yaw:.3},topIn:{w:240,h:240,fov:25,cy:1.28,cz:2.15,ty:1.22,yaw:.24},topOut:{w:240,h:240,fov:25,cy:1.26,cz:2.25,ty:1.2,yaw:.28},legs:{w:240,h:240,fov:25,cy:.62,cz:2.55,ty:.56,yaw:.26},feet:{w:240,h:200,fov:24,cy:.16,cz:1.18,ty:.09,yaw:.48},belt:{w:240,h:200,fov:24,cy:1.04,cz:1.48,ty:1,yaw:.22},hat:{w:240,h:190,fov:24,cy:1.66,cz:1.54,ty:1.61,yaw:.28},glasses:{w:240,h:190,fov:23,cy:1.64,cz:1.32,ty:1.61,yaw:.24},mask:{w:240,h:190,fov:23,cy:1.6,cz:1.32,ty:1.57,yaw:.26},neck:{w:240,h:200,fov:24,cy:1.44,cz:1.28,ty:1.41,yaw:.16}};function t3(e){let t={...E,sex:0,skin:2,hair:1,tint:0,outfit:2,face:0};return e.kind===`outfit`?{...t,outfit:e.i}:e.kind===`topIn`?{...t,outfit:2,topIn:e.i}:e.kind===`topOut`?{...t,outfit:2,topIn:3,topOut:e.i}:e.kind===`legs`?{...t,outfit:2,topIn:3,legs:e.i}:e.kind===`feet`?{...t,outfit:2,legs:1,feet:e.i}:e.kind===`belt`?{...t,outfit:0,topIn:1,legs:6,belt:e.i}:e.kind===`hat`?{...t,outfit:0,hat:e.i}:e.kind===`glasses`?{...t,outfit:2,glasses:e.i}:e.kind===`mask`?{...t,outfit:2,mask:e.i}:{...t,outfit:2,topIn:2,neck:e.i}}function n3(n,r,i){if(_4||E4(n),y4)return;let o=[],d=(e,t)=>{t.forEach((t,n)=>{g4[t.id]||o.push({id:t.id,kind:e,i:n})})};if(d(`outfit`,s),d(`topIn`,e),d(`topOut`,h),d(`legs`,g),d(`feet`,l),d(`belt`,y),d(`hat`,u),d(`glasses`,T),d(`mask`,a),d(`neck`,t),!o.length)return;y4=!0;let f=new ar,p=new ca(n),m=p.fromScene(new r4,.025);f.environment=m.texture,f.environmentIntensity=.88;let _=new di(0xfff1dc,2.5);_.position.set(-1.8,2.8,2.9);let v=new di(0xaad4ff,2.6);v.position.set(2,2.2,-2.4);let b=new di(0xffd7b0,1);b.position.set(1.6,.8,2.2),f.add(_,v,b);let x=document.createElement(`canvas`),S=x.getContext(`2d`),C=new Map,w=(e,t)=>{let n=`${e}x${t}`,r=C.get(n);return r||C.set(n,r=new fe(e,t,{samples:2,type:Te})),r},E=new rn(25,1,.1,20),D=()=>{C.forEach(e=>e.dispose()),m.dispose(),p.dispose(),y4=!1},O=0,k=()=>{O&&(O=0,v4++,S4.forEach(e=>e()))},A=()=>{if(b4){let e=o.findIndex(e=>e.kind===b4);if(e>=0)return o.splice(e,1)[0]}return o.shift()},j=()=>{if(i()||n.getContext().isContextLost()){k(),D();return}let e={t:n.getRenderTarget(),tone:n.toneMapping,exp:n.toneMappingExposure,auto:n.autoClear,a:n.getClearAlpha(),c:n.getClearColor(new Tt),sh:n.shadowMap.enabled,sha:n.shadowMap.autoUpdate};n.shadowMap.enabled=!1,n.shadowMap.autoUpdate=!1,n.toneMapping=4,n.toneMappingExposure=1.12,n.autoClear=!0,n.setClearColor(0,0);let t=performance.now()+7,a=0;for(;o.length>0&&(a===0||performance.now()<t);){let e=A();if(!e||g4[e.id])continue;let t=e3[e.kind];E.fov=t.fov,E.aspect=t.w/t.h,E.position.set(0,t.cy,t.cz),E.lookAt(0,t.ty,0),E.updateProjectionMatrix();let i=new vv(r,c(t3(e)));f.add(i.root);let o={x:0,y:0,z:0,yaw:Math.PI+t.yaw,pitch:-.02,vx:0,vz:0,stance:0,mode:X.ground,ads:!1,reloading:!1,using:!1,swim:!1,grounded:!0,gun:null,att:0,vest:0,helmet:0,bag:0,plant:!1,rest:!0,gaze:0};i.update(o,.016,!0),i.update(o,.016,!0);let s=w(t.w,t.h);n.setRenderTarget(s),n.clear(),n.render(f,E),g4[e.id]=T4(n,s,x,S,t.w,t.h,1.05),f.remove(i.root),i.dispose(),O++,a++}n.setRenderTarget(e.t),n.toneMapping=e.tone,n.toneMappingExposure=e.exp,n.autoClear=e.auto,n.setClearColor(e.c,e.a),n.shadowMap.enabled=e.sh,n.shadowMap.autoUpdate=e.sha,k(),o.length>0?requestAnimationFrame(j):D()};requestAnimationFrame(j)}var r3=!1;function i3(e,t){if(f4||r3)return;let n=_f.filter(e=>!d4[e]);if(!n.length)return;r3=!0;let r=new ar,i=new ca(e),a=i.fromScene(new r4,.03);r.environment=a.texture,r.environmentIntensity=.62;let o=new di(0xfff1dd,1.9);o.position.set(-1.5,2.4,2.2);let s=new di(0xbfd8ff,2.4);s.position.set(1.5,1.6,-2.5),r.add(o,s);let c=um();pm(c);let l=new nr(-1,1,1,-1,.01,10),u=document.createElement(`canvas`),d=u.getContext(`2d`),f=new fe(384,160,{samples:2,type:Te}),p=new fe(128,128,{samples:2,type:Te}),m=new Tt,h=()=>{f.dispose(),p.dispose(),c.dispose(),a.dispose(),i.dispose(),r3=!1},g=0,_=()=>{if(t()||e.getContext().isContextLost()){h();return}let i={t:e.getRenderTarget(),tone:e.toneMapping,exp:e.toneMappingExposure,auto:e.autoClear,a:e.getClearAlpha(),c:e.getClearColor(m),sh:e.shadowMap.enabled,sha:e.shadowMap.autoUpdate};e.shadowMap.enabled=!1,e.shadowMap.autoUpdate=!1,e.toneMapping=4,e.toneMappingExposure=1.25,e.autoClear=!0,e.setClearColor(0,0);let a=performance.now()+6,o=0;for(;g<n.length&&(o===0||performance.now()<a);){let t=n[g++],i=ud(t),[a,s]=i?[384,160]:[128,128],m=i?lm(t):l4(t),h=new F(m,c);i?h.rotation.set(.05,-Math.PI/2-.12,0,`XYZ`):h.rotation.set(.5,t.startsWith(`vest`)||t.startsWith(`bag`)?0:-.7,0,`XYZ`),(t.startsWith(`vest`)||t.startsWith(`bag`))&&(h.rotation.x=1.15),r.add(h),h.updateMatrixWorld(!0);let _=new ht().setFromObject(h,!0),v=_.getCenter(new H),y=_.getSize(new H),b=Math.max(y.x/2,y.y/2*a/s)*1.05;l.left=-b,l.right=b,l.top=b*s/a,l.bottom=-l.top,l.position.set(v.x,v.y,v.z+3),l.updateProjectionMatrix();let x=i?f:p;e.setRenderTarget(x),e.clear(),e.render(r,l),d4[t]=T4(e,x,u,d,a,s,1.05),r.remove(h),i||m.dispose(),o++}e.setRenderTarget(i.t),e.toneMapping=i.tone,e.toneMappingExposure=i.exp,e.autoClear=i.auto,e.setClearColor(i.c,i.a),e.shadowMap.enabled=i.sh,e.shadowMap.autoUpdate=i.sha,o>0&&(f4++,p4.forEach(e=>e())),g<n.length?requestAnimationFrame(_):h()};requestAnimationFrame(_)}var a3=pi(`ban`,[[`path`,{d:`M4.929 4.929 19.07 19.071`,key:`196cmz`}],[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}]]),o3=pi(`check`,[[`path`,{d:`M20 6 9 17l-5-5`,key:`1gmf2c`}]]),s3=pi(`copy`,[[`rect`,{width:`14`,height:`14`,x:`8`,y:`8`,rx:`2`,ry:`2`,key:`17jyea`}],[`path`,{d:`M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`,key:`zix9uf`}]]),c3=pi(`crosshair`,[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`line`,{x1:`22`,x2:`18`,y1:`12`,y2:`12`,key:`l9bcsi`}],[`line`,{x1:`6`,x2:`2`,y1:`12`,y2:`12`,key:`13hhkx`}],[`line`,{x1:`12`,x2:`12`,y1:`6`,y2:`2`,key:`10w3f3`}],[`line`,{x1:`12`,x2:`12`,y1:`22`,y2:`18`,key:`15g9kq`}]]),l3=pi(`mic`,[[`path`,{d:`M12 19v3`,key:`npa21l`}],[`path`,{d:`M19 10v2a7 7 0 0 1-14 0v-2`,key:`1vc78b`}],[`rect`,{x:`9`,y:`2`,width:`6`,height:`13`,rx:`3`,key:`s6n7sd`}]]),u3=pi(`send-horizontal`,[[`path`,{d:`M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z`,key:`117uat`}],[`path`,{d:`M6 12h16`,key:`s4cdu5`}]]),d3=pi(`users`,[[`path`,{d:`M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2`,key:`1yyitq`}],[`path`,{d:`M16 3.128a4 4 0 0 1 0 7.744`,key:`16gr8j`}],[`path`,{d:`M22 21v-2a4 4 0 0 0-3-3.87`,key:`kshegd`}],[`circle`,{cx:`9`,cy:`7`,r:`4`,key:`nufk8`}]]),f3=pi(`volume-2`,[[`path`,{d:`M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z`,key:`uqj9uw`}],[`path`,{d:`M16 9a5 5 0 0 1 0 6`,key:`1q6k2b`}],[`path`,{d:`M19.364 18.364a9 9 0 0 0 0-12.728`,key:`ijwkga`}]]),p3=pi(`volume-x`,[[`path`,{d:`M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z`,key:`uqj9uw`}],[`line`,{x1:`22`,x2:`16`,y1:`9`,y2:`15`,key:`1ewh16`}],[`line`,{x1:`16`,x2:`22`,y1:`9`,y2:`15`,key:`5ykzw1`}]]),m3=pi(`x`,[[`path`,{d:`M18 6 6 18`,key:`1bl5f8`}],[`path`,{d:`m6 6 12 12`,key:`d8bk6v`}]]),h3=16e3,g3=6,_3=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],v3=[-1,-1,-1,-1,2,4,6,8],y3=(e,t,n)=>e<t?t:e>n?n:e;function b3(e,t){let n=_3[e.i],r=n>>3;return t&4&&(r+=n),t&2&&(r+=n>>1),t&1&&(r+=n>>2),e.p=y3(e.p+(t&8?-r:r),-32768,32767),e.i=y3(e.i+v3[t&7],0,88),e.p}function x3(e,t,n){let r=new Uint8Array(g3+(e.length>>1)),i=new DataView(r.buffer);i.setUint16(0,n&65535),i.setInt16(2,t.p),r[4]=t.i;for(let n=0;n<e.length;n++){let i=y3(Math.round(e[n]*32767),-32768,32767)-t.p,a=0;i<0&&(a=8,i=-i);let o=_3[t.i];i>=o&&(a|=4,i-=o),o>>=1,i>=o&&(a|=2,i-=o),o>>=1,i>=o&&(a|=1),b3(t,a),r[g3+(n>>1)]|=n&1?a<<4:a}return r}function S3(e){let t={p:new DataView(e.buffer,e.byteOffset,e.byteLength).getInt16(2),i:y3(e[4],0,88)},n=new Float32Array((e.length-g3)*2);for(let r=0;r<n.length;r++)n[r]=b3(t,r&1?e[g3+(r>>1)]>>4:e[g3+(r>>1)]&15)/32768;return n}var C3=`registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / ${h3}; this.f = 0; this.s = 0; this.n = 0; this.o = new Float32Array(960); this.w = 0; }
  process(i) { const x = i[0][0]; if (!x) return true; for (let j = 0; j < x.length; j++) { this.s += x[j]; this.n++; this.f++; if (this.f >= this.k) { this.f -= this.k; this.o[this.w++] = this.s / this.n; this.s = 0; this.n = 0; if (this.w === 960) { this.port.postMessage(this.o); this.o = new Float32Array(960); this.w = 0; } } } return true; }
});`,w3=`sis_mic_told`;function T3(e=!1){try{return e&&localStorage.setItem(w3,`1`),localStorage.getItem(w3)===`1`}catch{return!0}}var E3=class{constructor(e,t,n,r=()=>1){this.send=e,this.vol=t,this.changed=n,this.micGain=r,this.mic=`idle`,this.ctx=null,this.out=null,this.stream=null,this.src=null,this.gain=null,this.tap=null,this.held=!1,this.linger=0,this.voiceUntil=0,this.st={p:0,i:0},this.seq=0,this.from=new Map}context(){if(!this.ctx){this.ctx=new AudioContext,this.out=this.ctx.createGain();let e=this.ctx.createBiquadFilter();e.type=`highpass`,e.frequency.value=140;let t=this.ctx.createDynamicsCompressor();t.threshold.value=-26,t.ratio.value=5,this.out.connect(e).connect(t).connect(this.ctx.destination)}return this.ctx.state===`suspended`&&this.ctx.resume(),this.ctx}set(e){e!==this.mic&&(this.mic=e,this.changed())}get talking(){return this.held&&this.mic===`live`}get active(){return this.talking&&performance.now()<this.voiceUntil}toggle(){this.talk(!this.held)}async talk(e){if(this.held=e,clearTimeout(this.linger),!e)this.voiceUntil=0,this.linger=window.setTimeout(()=>this.release(),8e3),this.changed();else{if(this.stream)return this.changed();if(this.mic!==`asking`){if(!navigator.mediaDevices?.getUserMedia||typeof AudioWorkletNode>`u`)return this.set(`none`);this.set(`asking`);try{let e=this.context(),t=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0,channelCount:1}});if(!this.tap){let t=URL.createObjectURL(new Blob([C3],{type:`text/javascript`}));await e.audioWorklet.addModule(t),URL.revokeObjectURL(t),this.tap=new AudioWorkletNode(e,`tap`,{numberOfOutputs:0}),this.tap.port.onmessage=e=>{if(!this.held)return;this.gain&&(this.gain.gain.value=Math.max(0,Math.min(2.5,this.micGain())));let t=e.data,n=0;for(let e=0;e<t.length;e+=4)n+=t[e]*t[e];let r=Math.sqrt(n/(t.length/4)),i=performance.now();r>.011&&(this.voiceUntil=i+450),i<this.voiceUntil&&this.send(x3(t,this.st,this.seq++).buffer)}}this.stream=t,this.src=e.createMediaStreamSource(t),this.gain=e.createGain(),this.gain.gain.value=Math.max(0,Math.min(2.5,this.micGain())),this.src.connect(this.gain).connect(this.tap),this.set(`live`),this.held||this.talk(!1)}catch(e){this.set(e?.name===`NotFoundError`?`none`:`denied`),this.held=!1}}}}release(){this.src?.disconnect(),this.src=null,this.gain?.disconnect(),this.gain=null,this.stream?.getTracks().forEach(e=>e.stop()),this.stream=null,this.mic===`live`&&this.set(`idle`)}hear(e,t){if(!(t instanceof ArrayBuffer)||t.byteLength<=g3||t.byteLength>1e3)return;let n=this.context();this.out.gain.value=this.vol()*1.5;let r=S3(new Uint8Array(t)),i=n.createBuffer(1,r.length,h3);i.copyToChannel(r,0);let a=this.from.get(e)??{at:0,heard:0};this.from.set(e,a);let o=n.currentTime;a.at<o+.02&&(a.at=o+.14),a.at>o+.7&&(a.at=o+.14);let s=n.createBufferSource();s.buffer=i,s.connect(this.out),s.start(a.at),a.at+=r.length/h3,a.heard=performance.now()}speaking(e){return performance.now()-(this.from.get(e)?.heard??-1e9)<260}dispose(){this.held=!1,clearTimeout(this.linger),this.release(),this.tap?.disconnect(),this.ctx?.close(),this.ctx=null}},e6=null,t6={view:`main`,weather:`golden`,actors:[]},n6=()=>new Promise(e=>requestAnimationFrame(()=>e()));async function r6(e){let{t}=xn(S(),sr()),n=br[t],r=await Sr(t,()=>{}).p;if(e6!==e)return;await n6();let i=ln(),{Stage:a}=await C(async()=>{let{Stage:e}=await import(`./stage-D1c9OYW5.js`);return{Stage:e}},__vite__mapDeps([0,1,2,3,4,5]));if(e6!==e)return;let o=new a(e.box,i,r,n);e.stage=o,o.onReady=()=>{e.ready=!0,e.wake.forEach(e=>e())},o.setWeather(t6.weather),o.setView(t6.view),o.setActors(t6.actors),await n6(),e6===e&&await o.start()}function i6(){if(!e6)return``;let e=e6;e6=null,clearTimeout(e.bye);let t=e.ready&&e.stage?e.stage.snapshot():``;return e.stage?.dispose(),e.box.remove(),t}var a6=e=>{e6?.stage&&(e6.stage.close=e)},o6=()=>!!e6,s6=e=>{e6?.stage&&(e6.stage.spin+=e)};function c6({view:e,weather:t=`golden`,actors:n,shade:r=``,mood:i=``}){let a=vu.useRef(null),[o,s]=vu.useState(()=>!!e6?.ready),c=b(),l=n.map(e=>`${e.key}:${e.look}:${e.name??``}:${+!!e.dim}:${+!!e.bare}`).join(`|`);return t6={view:e,weather:t,actors:n},vu.useEffect(()=>(w.play(),()=>w.stop()),[]),vu.useEffect(()=>{let e=c.scene===`on`;if(c.scene===`auto`)try{e=!S()&&xn(!1,sr()).t!==`low`}catch{e=!1}if(!e){i6(),s(!1);return}let t=!e6,n=e6??={box:document.createElement(`div`),stage:null,ready:!1,bye:0,wake:new Set};clearTimeout(n.bye),n.box.style.cssText=`position:absolute;inset:0`,a.current.appendChild(n.box);let r=()=>s(!0);return n.wake.add(r),s(n.ready),t&&r6(n).catch(e=>{console.warn(`menu scene`,e),e6===n&&i6()}),()=>{n.wake.delete(r),n.bye=window.setTimeout(()=>e6===n&&i6(),500)}},[c.scene]),vu.useEffect(()=>e6?.stage?.setView(e),[e]),vu.useEffect(()=>e6?.stage?.setWeather(t),[t]),vu.useEffect(()=>e6?.stage?.setActors(n),[l]),m(`div`,{className:`st fd`,children:[x(`div`,{className:`st-still move ${e===`gear`?`far`:``} ${i?`mood-${i}`:``}`,style:{backgroundImage:`url(${mi()})`,opacity:+!o}}),x(`div`,{ref:a,className:`st-canvas ${o?`on`:``}`}),x(`div`,{className:`st-shade ${r}`}),x(`div`,{className:`st-mood ${i?`st-mood-${i}`:``}`,"aria-hidden":!0},i||`base`)]})}var l6=RegExp(`ควย|เหี้ย|เย็ด|หีมึง|สัส|ไอ้สัตว์|อีดอก|กะหรี่|แม่มึง|พ่อมึงตาย|fuck|bitch|cunt|nigger|faggot`,`gi`),u6=e=>e.replace(l6,e=>`*`.repeat(Math.min(6,e.length))),d6=[`ตามมา`,`ขอช่วยหน่อย`,`รอก่อน`,`เจอศัตรูทางนี้`,`ขอกระสุนหน่อย`,`มียาไหม`,`ไปกันเลย`,`ขอบคุณ`],f6={on:!1,lines:{team:[],room:[],dm:[],world:[]},fresh:{},people:[],blocked:[]},p6=new Set,m6=new Set,h6=e=>{f6={...f6,...e},p6.forEach(e=>e())},g6=``,_6=!1;function v6(){if(_6)return;_6=!0;let e=d(),t=()=>e.timeout(8e3).emit(`chat:who`,{ch:`room`},e=>{f6.on!==!e&&h6({on:!e}),e||b6.look(`world`)});e.on(`connect`,t),e.connected&&t(),e.on(`chat:line`,e=>{if(!e||!f6.lines[e.ch])return;let t={...e,text:u6(e.text),seen:Date.now()},n=e.ch===`dm`&&!e.me&&e.with&&e.with!==g6?{...f6.fresh,[e.with]:(f6.fresh[e.with]??0)+1}:f6.fresh;h6({lines:{...f6.lines,[e.ch]:[...f6.lines[e.ch],t].slice(-60)},fresh:n}),e.me||m6.forEach(e=>e(t))})}var y6=(e,t)=>new Promise(n=>{let r=d();if(!r.connected)return n({ok:!1,error:`ยังต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง`});r.timeout(6e3).emit(e,t,(e,t)=>n(e?{ok:!1,error:`เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง`}:t))}),b6={on:()=>f6.on,say:(e,t,n)=>y6(`chat:say`,{ch:e,text:t,to:n}),async look(e,t){let n=await y6(`chat:who`,{ch:e,to:t});if(!n.ok)return;let r=(n.lines??[]).map(e=>({...e,text:u6(e.text),seen:0})),i=e===`dm`?f6.lines.dm.filter(e=>!r.some(t=>t.id===e.id)):f6.lines[e].filter(e=>r.every(t=>t.id<e.id)&&r.length>0),a=new Map(f6.lines[e].map(e=>[e.id,e.seen]));h6({...e===`world`?{}:{people:n.people??[]},blocked:n.blocked??[],lines:{...f6.lines,[e]:[...r.map(e=>({...e,seen:a.get(e.id)??0})),...i].sort((e,t)=>e.id-t.id).slice(-60)}})},async hush(e,t,n,r,i){let a=await y6(`chat:hush`,{ch:e,to:i,key:t,how:n,on:r});return await b6.look(e,i),a},read(e){if(g6=e,e&&f6.fresh[e]){let{[e]:t,...n}=f6.fresh;h6({fresh:n})}},clear(e){f6.lines[e].length&&h6({lines:{...f6.lines,[e]:[]}})},hear(e){return v6(),m6.add(e),()=>void m6.delete(e)}};function x6(){return v6(),vu.useSyncExternalStore(e=>(p6.add(e),()=>void p6.delete(e)),()=>f6)}function S6(e,t){let[n,r]=vu.useState(``),i=vu.useRef(0);return vu.useEffect(()=>()=>window.clearTimeout(i.current),[]),{err:n,send:async n=>{let a=await b6.say(e,n,t);return window.clearTimeout(i.current),r(a.ok?``:a.error??``),a.ok||(i.current=window.setTimeout(()=>r(``),3500)),a.ok}}}function C6({l:e,tag:t}){return m(`p`,{className:e.me?`me`:``,children:[t&&e.ch===`dm`&&x(`em`,{children:`เพื่อน`}),x(`b`,{translate:`no`,children:e.name}),x(`span`,{translate:`no`,children:e.text})]})}function w6({open:e,touch:t,onClose:n,onPeople:r}){let i=x6(),[,a]=vu.useState(0),[o,s]=vu.useState(``),c=vu.useRef(null),{err:l,send:u}=S6(`team`),d=Date.now(),f=[...i.lines.team,...i.lines.dm.filter(e=>!e.me&&d-e.seen<12e3)].sort((e,t)=>e.id-t.id),p=e?f.slice(t?-3:-7):f.filter(e=>d-e.seen<9e3).slice(t?-2:-4);vu.useEffect(()=>{if(e||!p.length)return;let t=window.setTimeout(()=>a(e=>e+1),1e3);return()=>window.clearTimeout(t)}),vu.useEffect(()=>{e&&(b6.look(`team`),c.current?.focus())},[e]);let h=async e=>{if(!e.trim())return n();await u(e)&&(s(``),n())};return!e&&!p.length?null:m(`div`,{className:`say-hud ${e?`open`:``}`,children:[p.length>0&&x(`div`,{className:`say-l`,"aria-live":`polite`,children:p.map(e=>x(C6,{l:e,tag:!0},e.id))}),e&&m(_,{children:[l&&x(`p`,{className:`say-e`,children:l}),t&&x(`div`,{className:`say-q`,children:d6.map(e=>x(`button`,{type:`button`,onPointerDown:e=>e.preventDefault(),onClick:()=>void h(e),children:e},e))}),m(`form`,{onSubmit:e=>(e.preventDefault(),void h(o)),children:[x(`input`,{ref:c,value:o,maxLength:120,placeholder:`พิมพ์คุยกับทีม`,"aria-label":`พิมพ์คุยกับทีม`,enterKeyHint:`send`,autoComplete:`off`,onChange:e=>s(e.target.value),onKeyDown:e=>{e.stopPropagation(),e.key===`Escape`&&n()},onBlur:()=>!t&&n()}),t&&x(`button`,{type:`submit`,className:`mn-icon`,"aria-label":`ส่งข้อความ`,children:x(u3,{size:18})}),t&&x(`button`,{type:`button`,className:`mn-icon`,"aria-label":`ปิดเสียงหรือบล็อก`,onClick:r,children:x(d3,{size:18})}),t&&x(`button`,{type:`button`,className:`mn-icon`,"aria-label":`ปิดแชท`,onClick:n,children:x(m3,{size:18})})]})]})]})}function T6({ch:e,to:t,id:n,hint:r,tools:i}){let a=x6(),[o,s]=vu.useState(``),{err:c,send:l}=S6(e,t),u=vu.useRef(null),d=e===`dm`?a.lines.dm.filter(e=>e.with===n):a.lines.room;vu.useEffect(()=>{if(b6.look(e,t),e===`dm`)return b6.read(n??``),()=>b6.read(``)},[e,t,n]);let f=d.at(-1)?.id;return vu.useEffect(()=>void u.current?.scrollTo({top:1e6}),[f]),m(`div`,{className:`say-box`,children:[x(`div`,{className:`say-bl`,ref:u,"aria-live":`polite`,children:d.length?d.map(e=>x(C6,{l:e},e.id)):x(`i`,{children:r})}),c&&x(`p`,{className:`say-e`,children:c}),m(`form`,{onSubmit:e=>{e.preventDefault(),o.trim()&&l(o).then(e=>e&&s(``))},children:[x(`input`,{className:`fld`,value:o,maxLength:120,placeholder:`พิมพ์ข้อความ`,"aria-label":`พิมพ์ข้อความ`,enterKeyHint:`send`,autoComplete:`off`,onChange:e=>s(e.target.value),onKeyDown:e=>e.stopPropagation()}),x(`button`,{type:`submit`,className:`mn-icon`,"aria-label":`ส่งข้อความ`,disabled:!o.trim(),children:x(u3,{size:18})}),i]})]})}function E6({ch:e,onClose:t}){let n=x6(),[r,i]=vu.useState(``),[a,o]=vu.useState(``);vu.useEffect(()=>void b6.look(e),[e]);let s=async(t,n,r)=>{let a=await b6.hush(e,t,n,r);o(a.ok?``:a.error??``),i(``),a.ok&&v.select()};return x(`div`,{className:`fd pn`,onClick:e=>e.target===e.currentTarget&&t(),children:m(`div`,{className:`say-pl`,children:[m(`header`,{children:[x(`h2`,{children:`ปิดเสียงหรือบล็อก`}),x(`button`,{type:`button`,"aria-label":`ปิด`,onClick:t,className:`mn-icon`,children:x(m3,{size:22})})]}),m(`p`,{children:[`ปิดเสียง: คุณจะไม่ได้ยินและไม่เห็นข้อความของคนนั้น เขาไม่รู้ตัว`,x(`br`,{}),`บล็อก: ต่างคนต่างไม่ได้ยินกันทุกแมตช์ และเลิกเป็นเพื่อนกัน`]}),a&&x(`p`,{className:`say-e`,children:a}),m(`ul`,{children:[!n.people.length&&x(`li`,{children:x(`i`,{children:`ยังไม่มีผู้เล่นคนอื่นที่นี่`})}),n.people.map(e=>m(`li`,{children:[x(`b`,{translate:`no`,children:e.name}),m(`button`,{type:`button`,className:`sub ${e.muted?`on`:``}`,"aria-pressed":e.muted,onClick:()=>void s(e.key,`mute`,!e.muted),children:[e.muted?x(p3,{size:16}):x(f3,{size:16}),e.muted?`เปิดเสียง`:`ปิดเสียง`]}),r===e.key?x(`button`,{type:`button`,className:`sub bad`,onClick:()=>void s(e.key,`block`,!0),children:`ยืนยันบล็อก`}):m(`button`,{type:`button`,className:`sub`,onClick:()=>i(e.key),children:[x(a3,{size:16}),`บล็อก`]})]},e.key))]}),x(eb,{ch:e})]})})}function eb({ch:e=`room`}){let t=x6();return vu.useEffect(()=>void b6.look(e),[e]),t.blocked.length?m(`div`,{className:`say-pb`,children:[x(`h3`,{children:`คนที่บล็อกไว้`}),x(`ul`,{children:t.blocked.map(t=>m(`li`,{children:[x(`b`,{translate:`no`,children:t.name}),x(`button`,{type:`button`,className:`sub`,onClick:()=>void b6.hush(e,t.key,`block`,!1),children:`เลิกบล็อก`})]},t.key))})]}):null}function tb({onYes:e,onNo:t}){return x(`div`,{className:`fd pn`,children:m(`div`,{className:`say-pl say-mc`,children:[x(`i`,{children:x(l3,{size:30})}),x(`h2`,{children:`คุยกับทีมด้วยไมค์`}),x(`p`,{children:`ได้ยินเฉพาะเพื่อนร่วมทีมในแมตช์นี้ เกมไม่บันทึกเสียงไว้ และปิดไมค์ได้ทุกเมื่อ เบราว์เซอร์จะถามขอใช้ไมค์ ให้กดอนุญาต`}),x(`p`,{children:`ใส่หูฟังจะช่วยไม่ให้เสียงเกมย้อนเข้าไมค์`}),m(`div`,{children:[x(`button`,{type:`button`,className:`go`,onClick:()=>(T3(!0),e()),children:x(`b`,{children:`เปิดไมค์`})}),x(`button`,{type:`button`,className:`sub`,onClick:t,children:`ไว้ก่อน`})]})]})})}function nb(){let[e,t]=vu.useState(null);return vu.useEffect(()=>b6.hear(e=>{let n=document.querySelector(`.rm-t`)?.getBoundingClientRect();e.ch===`room`&&n&&n.top>innerHeight-90&&t(e)}),[]),vu.useEffect(()=>{if(!e)return;let n=window.setTimeout(()=>t(null),6e3);return()=>window.clearTimeout(n)},[e]),e?m(`button`,{type:`button`,className:`nt say-n`,onClick:()=>(t(null),document.querySelector(`.rm-t`)?.scrollIntoView({block:`center`,behavior:`smooth`})),children:[x(`b`,{translate:`no`,children:e.name}),x(`span`,{translate:`no`,children:e.text})]}):null}function rb({onOpen:e}){let[t,n]=vu.useState(null),r=vu.useRef(t);r.current=t;let i=x6();return vu.useEffect(()=>b6.hear(e=>e.ch===`dm`&&n(e)),[]),vu.useEffect(()=>{if(!t)return;let e=window.setTimeout(()=>n(null),6e3);return()=>window.clearTimeout(e)},[t]),!t||!i.fresh[t.with??``]?null:m(`button`,{type:`button`,className:`fr-toast say-t`,onClick:()=>(n(null),e?.()),children:[x(`b`,{translate:`no`,children:t.name}),x(`span`,{translate:`no`,children:t.text})]})}export{E1 as $,Cf as $t,u4 as A,lf as At,gy as B,uf as Bt,s3 as C,Tp as Ct,n3 as D,yp as Dt,i3 as E,xp as Et,v2 as F,hf as Ft,xv as G,rf as Gt,sy as H,pd as Ht,x2 as I,of as It,av as J,vd as Jt,yv as K,Cd as Kt,n4 as L,fd as Lt,e4 as M,ld as Mt,T2 as N,dd as Nt,m4 as O,_f as Ot,X as P,df as Pt,i0 as Q,ef as Qt,yy as R,hd as Rt,c3 as S,bp as St,w4 as T,wp as Tt,Ev as U,bd as Ut,ty as V,mf as Vt,Sv as W,Ed as Wt,t0 as X,nf as Xt,w1 as Y,cf as Yt,r0 as Z,tf as Zt,m3 as _,fm as _t,T6 as a,p0 as at,u3 as b,lm as bt,b6 as c,e0 as ct,o6 as d,m1 as dt,id as en,b0 as et,a6 as f,p1 as ft,T3 as g,dm as gt,E3 as h,Cg as ht,nb as i,n0 as it,l4 as j,G as jt,C4 as k,xd as kt,x6 as l,l1 as lt,i6 as m,f_ as mt,tb as n,U as nn,y0 as nt,rb as o,_0 as ot,s6 as p,u_ as pt,vv as q,ud as qt,E6 as r,_u as rn,a0 as rt,w6 as s,l0 as st,eb as t,ca as tn,g0 as tt,c6 as u,u1 as ut,f3 as v,im as vt,o3 as w,em as wt,l3 as x,am as xt,d3 as y,rm as yt,_y as z,sf as zt};