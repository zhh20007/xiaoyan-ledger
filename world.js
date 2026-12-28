// ../node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var E = {}, ge = [], ii = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), T = 1e4, t = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > T && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, te = /-\w/g, D = /* @__PURE__ */ t((e) => e.replace(te, (e) => e.slice(1).toUpperCase())), ne = /\B([A-Z])/g, re = /* @__PURE__ */ t((e) => e.replace(ne, "-$1").toLowerCase()), ie = /* @__PURE__ */ t((e) => e.charAt(0).toUpperCase() + e.slice(1)), ae = /* @__PURE__ */ t((e) => e ? `on${ie(e)}` : ""), O = (e, t) => !Object.is(e, t), oe = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, se = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ce = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, le, ue = () => le ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function k(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? me(r) : k(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var de = /;(?![^(]*\))/g, fe = /:([^]+)/, pe = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function me(e) {
	let t = {};
	return e.replace(pe, (e) => e.startsWith("/*") ? "" : e).split(de).forEach((e) => {
		if (e) {
			let n = e.split(fe);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function he(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = he(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var n = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", _e = /* @__PURE__ */ e(n);
n + "";
function et(e) {
	return !!e || e === "";
}
function tt(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = it(e[i], t[i], n);
	return r;
}
function nt(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? function(e, t, n) {
		if (e.size !== t.size) return !1;
		let r = Array.from(t), i = new Uint8Array(r.length);
		for (let t of e) {
			let e = -1;
			for (let a = 0; a < r.length; a++) if (!i[a] && it(t, r[a], n)) {
				e = a;
				break;
			}
			if (e < 0) return !1;
			i[e] = 1;
		}
		return !0;
	}(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !it(e[r], t[r], n)) return !1;
	}
	return ot(e) === ot(t);
}
function rt(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function it(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? rt(e, t, n, tt) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : rt(e, t, n, nt) : String(e) === String(t))));
}
function at(e, t) {
	return e.findIndex((e) => it(e, t));
}
function ot(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var st = (e) => !!(e && e.__v_isRef === !0), A = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? st(e) ? A(e.value) : JSON.stringify(e, ct, 2) : String(e), ct = (e, t) => st(t) ? ct(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[lt(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => lt(e)) } : _(t) ? lt(t) : v(t) && !d(t) && !C(t) ? String(t) : t, lt = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e,
// ../node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
j, ut = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && j && (j.active ? (this.parent = j, this.index = (j.scopes || (j.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = j;
			try {
				return j = this, e();
			} finally {
				j = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = j, j = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (j === this) j = this.prevScope;
			else {
				let e = j;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function dt() {
	return j;
}
function ft(e, t = !1) {
	j && (j.active ? j.cleanups.push(e) : e());
}
var M, pt = /* @__PURE__ */ new WeakSet(), mt = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, j && (j.active ? j.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, pt.has(this) && (pt.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || en(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, mn(this), rn(this);
		let e = M, t = un;
		M = this, un = !0;
		try {
			return this.fn();
		} finally {
			an(this), M = e, un = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) cn(e);
			this.deps = this.depsTail = void 0, mn(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? pt.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		on(this) && this.run();
	}
	get dirty() {
		return on(this);
	}
}, ht = 0, gt, _t;
function en(e, t = !1) {
	e.flags |= 8, t ? (e.next = _t, _t = e) : (e.next = gt, gt = e);
}
function tn() {
	ht++;
}
function nn() {
	if (--ht > 0) return;
	if (_t) {
		let e = _t;
		for (_t = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; gt;) {
		let t = gt;
		for (gt = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function rn(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function an(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), cn(r), ln(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function on(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (sn(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function sn(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === hn) || (e.globalVersion = hn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !on(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = M, r = un;
	M = e, un = !0;
	try {
		rn(e);
		let n = e.fn(e._value);
		(t.version === 0 || O(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		M = n, un = r, an(e), e.flags &= -3;
	}
}
function cn(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) cn(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function ln(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var un = !0, dn = [];
function fn() {
	dn.push(un), un = !1;
}
function pn() {
	let e = dn.pop();
	un = e === void 0 || e;
}
function mn(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = M;
		M = void 0;
		try {
			t();
		} finally {
			M = e;
		}
	}
}
var hn = 0, gn = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, _n = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!M || !un || M === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== M) t = this.activeLink = new gn(M, this), M.deps ? (t.prevDep = M.depsTail, M.depsTail.nextDep = t, M.depsTail = t) : M.deps = M.depsTail = t, er(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = M.depsTail, t.nextDep = void 0, M.depsTail.nextDep = t, M.depsTail = t, M.deps === t && (M.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, hn++, this.notify(e);
	}
	notify(e) {
		tn();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			nn();
		}
	}
};
function er(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) er(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var tr = /* @__PURE__ */ new WeakMap(), nr = /* @__PURE__ */ Symbol(""), rr = /* @__PURE__ */ Symbol(""), ir = /* @__PURE__ */ Symbol("");
function N(e, t, n) {
	if (un && M) {
		let t = tr.get(e);
		t || tr.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new _n()), r.map = t, r.key = n), r.track();
	}
}
function ar(e, t, n, r, i, a) {
	let o = tr.get(e);
	if (!o) {
		hn++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (tn(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === ir || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(ir)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(nr)), f(e) && s(o.get(rr)));
				break;
			case "delete":
				i || (s(o.get(nr)), f(e) && s(o.get(rr)));
				break;
			case "set": f(e) && s(o.get(nr));
		}
	}
	nn();
}
function or(e) {
	let t = /* @__PURE__ */ F(e);
	return t === e || (N(t, "iterate", ir), /* @__PURE__ */ P(e)) ? t : /* @__PURE__ */ oa(e) ? /* @__PURE__ */ aa(e) ? t.map((e) => ca(I(e))) : t.map(ca) : t.map(I);
}
function sr(e) {
	return N(e = /* @__PURE__ */ F(e), "iterate", ir), e;
}
var cr = (e) => ca(I(e));
function lr(e) {
	return /* @__PURE__ */ oa(e) ? /* @__PURE__ */ aa(e) ? cr : ca : I;
}
var ur = {
	__proto__: null,
	[Symbol.iterator]() {
		return dr(this, Symbol.iterator, lr(this));
	},
	concat(...e) {
		return or(this).concat(...e.map((e) => d(e) ? or(e) : e));
	},
	entries() {
		let e = lr(this);
		return dr(this, "entries", (t) => (t[1] = e(t[1]), t));
	},
	every(e, t) {
		return mr(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return mr(this, "filter", e, t, (e) => e.map(lr(this)), arguments);
	},
	find(e, t) {
		return mr(this, "find", e, t, (e) => lr(this)(e), arguments);
	},
	findIndex(e, t) {
		return mr(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return mr(this, "findLast", e, t, (e) => lr(this)(e), arguments);
	},
	findLastIndex(e, t) {
		return mr(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return mr(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return gr(this, "includes", e);
	},
	indexOf(...e) {
		return gr(this, "indexOf", e);
	},
	join(e) {
		return or(this).join(e);
	},
	lastIndexOf(...e) {
		return gr(this, "lastIndexOf", e);
	},
	map(e, t) {
		return mr(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return _r(this, "pop");
	},
	push(...e) {
		return _r(this, "push", e);
	},
	reduce(e, ...t) {
		return hr(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return hr(this, "reduceRight", e, t);
	},
	shift() {
		return _r(this, "shift");
	},
	some(e, t) {
		return mr(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return _r(this, "splice", e);
	},
	toReversed() {
		return or(this).toReversed();
	},
	toSorted(e) {
		return or(this).toSorted(e);
	},
	toSpliced(...e) {
		return or(this).toSpliced(...e);
	},
	unshift(...e) {
		return _r(this, "unshift", e);
	},
	values() {
		return dr(this, "values", lr(this));
	}
};
function dr(e, t, n) {
	let r = sr(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ P(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => fr(a.next(), n), i !== pr[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => fr(a._next(), n);
	}
	return a;
}
function fr(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var pr = Array.prototype;
function mr(e, t, n, r, i, a) {
	let o = sr(e), s = o !== e && !/* @__PURE__ */ P(e), c = o[t];
	if (c !== pr[t]) {
		let t = c.apply(e, a);
		return s ? I(t) : t;
	}
	let l = n;
	if (o !== e) {
		if (s) {
			let t = lr(e);
			l = function(r, i) {
				return n.call(this, t(r), i, e);
			};
		} else n.length > 2 && (l = function(t, r) {
			return n.call(this, t, r, e);
		});
	}
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function hr(e, t, n, r) {
	let i = sr(e), a = i !== e && !/* @__PURE__ */ P(e), o = n, s = !1;
	if (i !== e) {
		if (a) {
			let t = lr(e);
			s = r.length === 0, o = function(r, i, a) {
				return s && (s = !1, r = t(r)), n.call(this, r, t(i), a, e);
			};
		} else n.length > 3 && (o = function(t, r, i) {
			return n.call(this, t, r, i, e);
		});
	}
	let c = i[t](o, ...r);
	return s ? lr(e)(c) : c;
}
function gr(e, t, n) {
	let r = /* @__PURE__ */ F(e);
	N(r, "iterate", ir);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ sa(n[0]) ? (n[0] = /* @__PURE__ */ F(n[0]), r[t](...n)) : i;
}
function _r(e, t, n = []) {
	fn(), tn();
	let r = (/* @__PURE__ */ F(e))[t].apply(e, n);
	return nn(), pn(), r;
}
var ei = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), ti = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function ni(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ F(this);
	return N(t, "has", e), t.hasOwnProperty(e);
}
var ri = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? ta : ea : i ? _i : gi).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = ur[t])) return e;
			if (t === "hasOwnProperty") return ni;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ L(e) ? e : n);
		if ((_(t) ? ti.has(t) : ei(t)) || (r || N(e, "get", t), i)) return o;
		if (/* @__PURE__ */ L(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ ra(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ ra(o) : /* @__PURE__ */ na(o) : o;
	}
}, r = class extends ri {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ oa(i);
			if (!/* @__PURE__ */ P(n) && !/* @__PURE__ */ oa(n) && (i = /* @__PURE__ */ F(i), n = /* @__PURE__ */ F(n)), !a && /* @__PURE__ */ L(i) && !/* @__PURE__ */ L(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ L(e) ? e : r);
		return e === /* @__PURE__ */ F(r) && s && (o ? O(n, i) && ar(e, "set", t, n, i) : ar(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && ar(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && ti.has(t) || N(e, "has", t), n;
	}
	ownKeys(e) {
		return N(e, "iterate", d(e) ? "length" : nr), Reflect.ownKeys(e);
	}
}, ai = class extends ri {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, oi = /* @__PURE__ */ new r(), si = /* @__PURE__ */ new ai(), ci = /* @__PURE__ */ new r(!0), li = (e) => e, ui = (e) => Reflect.getPrototypeOf(e);
function di(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function fi(e, t) {
	let n = function(e, t) {
		let n = {
			get(n) {
				let r = this.__v_raw, i = /* @__PURE__ */ F(r), a = /* @__PURE__ */ F(n);
				e || (O(n, a) && N(i, "get", n), N(i, "get", a));
				let { has: o } = ui(i), s = t ? li : e ? ca : I;
				if (o.call(i, n)) return s(r.get(n));
				if (o.call(i, a)) return s(r.get(a));
				r !== i && r.get(n);
			},
			get size() {
				let t = this.__v_raw;
				return !e && N(/* @__PURE__ */ F(t), "iterate", nr), t.size;
			},
			has(t) {
				let n = this.__v_raw, r = /* @__PURE__ */ F(n), i = /* @__PURE__ */ F(t);
				return e || (O(t, i) && N(r, "has", t), N(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
			},
			forEach(n, r) {
				let i = this, a = i.__v_raw, o = /* @__PURE__ */ F(a), s = t ? li : e ? ca : I;
				return !e && N(o, "iterate", nr), a.forEach((e, t) => n.call(r, s(e), s(t), i));
			}
		};
		return s(n, e ? {
			add: di("add"),
			set: di("set"),
			delete: di("delete"),
			clear: di("clear")
		} : {
			add(e) {
				let n = /* @__PURE__ */ F(this), r = ui(n), i = /* @__PURE__ */ F(e), a = !t && !/* @__PURE__ */ P(e) && !/* @__PURE__ */ oa(e) ? i : e;
				return r.has.call(n, a) || O(e, a) && r.has.call(n, e) || O(i, a) && r.has.call(n, i) || (n.add(a), ar(n, "add", a, a)), this;
			},
			set(e, n) {
				t || /* @__PURE__ */ P(n) || /* @__PURE__ */ oa(n) || (n = /* @__PURE__ */ F(n));
				let r = /* @__PURE__ */ F(this), { has: i, get: a } = ui(r), o = i.call(r, e);
				o ||= (e = /* @__PURE__ */ F(e), i.call(r, e));
				let s = a.call(r, e);
				return r.set(e, n), o ? O(n, s) && ar(r, "set", e, n, s) : ar(r, "add", e, n), this;
			},
			delete(e) {
				let t = /* @__PURE__ */ F(this), { has: n, get: r } = ui(t), i = n.call(t, e);
				i ||= (e = /* @__PURE__ */ F(e), n.call(t, e));
				let a = r ? r.call(t, e) : void 0, o = t.delete(e);
				return i && ar(t, "delete", e, void 0, a), o;
			},
			clear() {
				let e = /* @__PURE__ */ F(this), t = e.size !== 0, n = e.clear();
				return t && ar(e, "clear", void 0, void 0, void 0), n;
			}
		}), [
			"keys",
			"values",
			"entries",
			Symbol.iterator
		].forEach((r) => {
			n[r] = function(e, t, n) {
				return function(...r) {
					let i = this.__v_raw, a = /* @__PURE__ */ F(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? li : t ? ca : I;
					return !t && N(a, "iterate", l ? rr : nr), s(Object.create(u), { next() {
						let { value: e, done: t } = u.next();
						return t ? {
							value: e,
							done: t
						} : {
							value: c ? [d(e[0]), d(e[1])] : d(e),
							done: t
						};
					} });
				};
			}(r, e, t);
		}), n;
	}(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var pi = { get: /* @__PURE__ */ fi(!1, !1) }, mi = { get: /* @__PURE__ */ fi(!1, !0) }, hi = { get: /* @__PURE__ */ fi(!0, !1) }, gi = /* @__PURE__ */ new WeakMap(), _i = /* @__PURE__ */ new WeakMap(), ea = /* @__PURE__ */ new WeakMap(), ta = /* @__PURE__ */ new WeakMap();
// @__NO_SIDE_EFFECTS__
function na(e) {
	return /* @__PURE__ */ oa(e) ? e : ia(e, !1, oi, pi, gi);
}
// @__NO_SIDE_EFFECTS__
function ra(e) {
	return ia(e, !0, si, hi, ea);
}
function ia(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = function(e) {
		switch (e) {
			case "Object":
			case "Array": return 1;
			case "Map":
			case "Set":
			case "WeakMap":
			case "WeakSet": return 2;
			default: return 0;
		}
	}(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function aa(e) {
	return /* @__PURE__ */ oa(e) ? /* @__PURE__ */ aa(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function oa(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function sa(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ F(t) : e;
}
var I = (e) => v(e) ? /* @__PURE__ */ na(e) : e, ca = (e) => v(e) ? /* @__PURE__ */ ra(e) : e;
// @__NO_SIDE_EFFECTS__
function L(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function R(e) {
	return la(e, !1);
}
function la(e, t) {
	return /* @__PURE__ */ L(e) ? e : new ua(e, t);
}
var ua = class {
	constructor(e, t) {
		this.dep = new _n(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ F(e), this._value = t ? e : I(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ P(e) || /* @__PURE__ */ oa(e);
		e = n ? e : /* @__PURE__ */ F(e), O(e, t) && (this._rawValue = e, this._value = n ? e : I(e), this.dep.trigger());
	}
};
function z(e) {
	return /* @__PURE__ */ L(e) ? e.value : e;
}
var da = {
	get: (e, t, n) => t === "__v_raw" ? e : z(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ L(i) && !/* @__PURE__ */ L(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function fa(e) {
	return /* @__PURE__ */ aa(e) ? e : new Proxy(e, da);
}
var pa = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new _n(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = hn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && M !== this) return en(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return sn(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function ma(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new pa(r, i, n);
}
var ha = {}, ga = /* @__PURE__ */ new WeakMap(), _a = void 0;
function eo(e, t = !1, n = _a) {
	if (n) {
		let t = ga.get(n);
		t || ga.set(n, t = []), t.push(e);
	}
}
function to(e, t, n = E) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: l, onStop: u } = n, f = (e) => i ? e : /* @__PURE__ */ P(e) || i === !1 || i === 0 ? no(e, 1) : no(e), p, m, g, _, v = !1, y = !1;
	if (/* @__PURE__ */ L(e) ? (m = () => e.value, v = /* @__PURE__ */ P(e)) : /* @__PURE__ */ aa(e) ? (m = () => f(e), v = !0) : d(e) ? (y = !0, v = e.some((e) => /* @__PURE__ */ aa(e) || /* @__PURE__ */ P(e)), m = () => e.map((e) => {
		if (/* @__PURE__ */ L(e)) return e.value;
		if (/* @__PURE__ */ aa(e)) return f(e);
		if (h(e)) return l ? l(e, 2) : e();
	})) : m = h(e) ? t ? l ? () => l(e, 2) : e : () => {
		if (g) {
			fn();
			try {
				g();
			} finally {
				pn();
			}
		}
		let t = _a;
		_a = p;
		try {
			return l ? l(e, 3, [_]) : e(_);
		} finally {
			_a = t;
		}
	} : ii, t && i) {
		let e = m, t = i === !0 ? 1e400 : i;
		m = () => no(e(), y ? t + 1 : t);
	}
	let b = dt(), x = () => {
		p.stop(), b && b.active && c(b.effects, p);
	}, S = !1;
	if (a && t) {
		let e = t;
		t = (...t) => {
			S = !0;
			try {
				return e(...t);
			} finally {
				x();
			}
		};
	}
	let C = y ? Array(e.length).fill(ha) : ha, w = (e) => {
		if (!S && p.flags & 1 && (p.dirty || e)) {
			if (t) {
				let n = p.run();
				if (e || i || v || (y ? n.some((e, t) => O(e, C[t])) : O(n, C))) {
					let e = _a;
					fn();
					try {
						g && g(), _a = p;
						let e = [
							n,
							C === ha ? void 0 : y && C[0] === ha ? [] : C,
							_
						];
						C = n, l ? l(t, 3, e) : t(...e);
					} finally {
						_a = e, pn();
					}
				}
			} else p.run();
		}
	};
	return s && s(w), p = new mt(m), p.scheduler = o ? () => o(w, !1) : w, _ = (e) => eo(e, !1, p), g = p.onStop = () => {
		let e = ga.get(p);
		if (e) {
			if (l) l(e, 4);
			else for (let t of e) t();
			ga.delete(p);
		}
	}, u && (p.onStop = () => {
		g(), u();
	}), t ? r ? w(!0) : C = p.run() : o ? o(w.bind(null, !0), !0) : p.run(), x.pause = p.pause.bind(p), x.resume = p.resume.bind(p), x.stop = x, x;
}
function no(e, t = 1e400, n) {
	if (t <= 0 || !v(e) || e.__v_skip || ((n ||= /* @__PURE__ */ new Map()).get(e) || 0) >= t) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ L(e)) no(e.value, t, n);
	else if (d(e)) {
		if (/* @__PURE__ */ aa(e) && !/* @__PURE__ */ oa(e) && !/* @__PURE__ */ P(e)) {
			let r = /* @__PURE__ */ F(e);
			N(r, "iterate", ir);
			for (let e = 0; e < r.length; e++) {
				let i = r[e];
				no(/* @__PURE__ */ L(i) ? i : I(i), t, n);
			}
		} else for (let r = 0; r < e.length; r++) no(e[r], t, n);
	} else if (p(e) || f(e)) e.forEach((e) => {
		no(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) no(e[r], t, n);
		let r = /* @__PURE__ */ F(e);
		for (let i of Object.getOwnPropertySymbols(r)) Object.prototype.propertyIsEnumerable.call(r, i) && no(e[i], t, n);
	}
	return e;
}
// ../node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function ro(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		ao(e, t, n);
	}
}
function io(e, t, n, r) {
	if (h(e)) {
		let i = ro(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			ao(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(io(e[a], t, n, r));
		return i;
	}
}
function ao(e, t, n, r = !0, i = !1) {
	let a = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = t && t.appContext.config || E;
	if (t) {
		let r = t.parent, a = t.proxy, s = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t && !r.isUnmounted && (!i || r.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, a, s) === !1) return;
			}
			r = r.parent;
		}
		if (o) {
			fn(), ro(o, null, 10, [
				e,
				a,
				s
			]), pn();
			return;
		}
	}
	oo(e, n, a, r, s);
}
function oo(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var B = [], so = -1, co = [], lo = null, uo = 0, fo = /* @__PURE__ */ Promise.resolve(), po = null;
function mo(e) {
	let t = po || fo;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function ho(e) {
	if (!(e.flags & 1)) {
		let t = ns(e), n = B[B.length - 1];
		!n || !(e.flags & 2) && t >= ns(n) ? B.push(e) : B.splice(function(e) {
			let t = so + 1, n = B.length;
			for (; t < n;) {
				let r = t + n >>> 1, i = B[r], a = ns(i);
				a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
			}
			return t;
		}(t), 0, e), e.flags |= 1, go();
	}
}
function go() {
	po ||= fo.then(rs);
}
function _o(e, t, n, r = so + 1) {
	for (; r < B.length; r++) {
		let n = B[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			B.splice(r, 1), r = e ? r - 1 : so, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function es(e, t, n = 0) {
	if (co.length) {
		let e = co, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < co.length; i++) {
				let a = co[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? co[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => ns(e) - ns(t));
		if (co.length = r, lo) {
			for (let e = 0; e < i.length; e++) lo.push(i[e]);
			return;
		}
		for (lo = i, uo = 0; uo < lo.length; uo++) {
			let e = lo[uo];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		lo = null, uo = 0;
	}
}
var ts = !1, ns = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function rs(e) {
	try {
		for (so = 0; so < B.length; so++) {
			let e = B[so];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), ro(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; so < B.length; so++) {
			let e = B[so];
			e && (e.flags &= -2);
		}
		so = -1, B.length = 0, es(e), po = null, (B.length || co.length) && rs(e);
	}
}
var V = null, is = null;
function as(e) {
	let t = V;
	return V = e, is = e && e.type.__scopeId || null, t;
}
function os(e, t = V, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && np(-1);
		let i = as(t), a = _f.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = _f.length; e > a; e--) ep();
			as(i), r._d && np(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function H(e, t) {
	if (V === null) return e;
	let n = fm(V), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let i = t[e], a = i[0], o = i[1], s = i[2], c = i[3] === void 0 ? E : i[3];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && no(o), r.push({
			dir: a,
			instance: n,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function ss(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let c = 0; c < a.length; c++) {
		let l = a[c];
		o ? l.oldValue = o[c].value : r === "mounted" && l.oldValue !== void 0 && (l = s({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (fn(), io(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), pn());
	}
}
function cs(e, t, n = !1) {
	let r = em();
	if (r || du) {
		let i = du ? du._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var ls = /* @__PURE__ */ Symbol.for("v-scx"), us = () => cs(ls);
function ds(e, t, n) {
	return fs(e, t, n);
}
function fs(e, t, n = E) {
	let { immediate: r, deep: i, flush: a, once: o } = n, c = s({}, n), l = t && r || !t && a !== "post", u;
	if (om) {
		if (a === "sync") {
			let e = us();
			u = e.__watcherHandles ||= [];
		} else if (!l) {
			let e = () => {};
			return e.stop = ii, e.resume = ii, e.pause = ii, e;
		}
	}
	let d = $, f;
	if (d && dt() !== d.scope) {
		if (d.scope.active) {
			let e = d.scope.run(() => new ut());
			e.run(() => ft(() => Promise.resolve().then(() => {
				d = null, f && (f.i = null);
			}))), c.onStop = () => e.stop();
		} else d = null;
	}
	c.call = (e, t, n) => io(e, d, t, n);
	let p = !1;
	a === "post" ? c.scheduler = (e) => {
		e.i = d, G(e, d && d.suspense);
	} : a !== "sync" && (p = !0, c.scheduler = (e, t) => {
		t ? e() : ho(e);
	}), c.augmentJob = (e) => {
		f = e, t && (e.flags |= 4), p && (e.flags |= 2, d && (e.id = d.uid, e.i = d));
	};
	let m = to(e, t, c);
	return om && (u ? u.push(m) : l && m()), m;
}
function ps(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? ms(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = rm(this), s = fs(i, a.bind(r), n);
	return o(), s;
}
function ms(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var hs = /* @__PURE__ */ Symbol("_vte"), gs = (e) => e.__isTeleport, _s = /* @__PURE__ */ Symbol("_leaveCb");
function ec(e) {
	if (!uc(e)) return gs(e.type) && e.children ? function(e) {
		let t = e[0];
		if (e.length > 1) {
			for (let n of e) if (n.type !== hf) {
				t = n;
				break;
			}
		}
		return t;
	}(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function tc(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		tc(gs(n.type) && ec(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && tc(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === K && d(e.children)) {
		let n = ed(e.children, !1);
		n && tc(n, t);
	}
}
function nc(e) {
	if (e.component) return nc(e.component.subTree);
	if (e.type === K) {
		let t = d(e.children) && ed(e.children, !1);
		return t ? nc(t) : void 0;
	}
	if (e.type !== hf) return e;
}
// @__NO_SIDE_EFFECTS__
function rc(e, t) {
	return h(e) ? /* @__PURE__ */ s({ name: e.name }, t, { setup: e }) : e;
}
function ic(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function ac(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var oc = /* @__PURE__ */ new WeakMap();
function sc(e, t, n, r, a = !1) {
	if (d(e)) {
		e.forEach((e, i) => sc(e, t && (d(t) ? t[i] : t), n, r, a));
		return;
	}
	if (lc(r) && !a) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && sc(e, t, n, r.component.subTree);
		return;
	}
	let o = r.shapeFlag & 4 ? fm(r.component) : r.el, s = a ? null : o, { i: l, r: f } = e, p = t && t.r, m = l.refs === E ? l.refs = {} : l.refs, _ = l.setupState, v = /* @__PURE__ */ F(_), y = _ === E ? i : (e) => !ac(m, e) && u(v, e), b = (e, t) => !(t && ac(m, t));
	if (p != null && p !== f && (cc(t), g(p) ? (m[p] = null, y(p) && (_[p] = null)) : /* @__PURE__ */ L(p) && (b(p, t.k) && (p.value = null), t.k && (m[t.k] = null))), h(f)) ro(f, l, 12, [s, m]);
	else {
		let t = g(f), r = /* @__PURE__ */ L(f);
		if (t || r) {
			let i = () => {
				if (e.f) {
					let n = t ? y(f) ? _[f] : m[f] : b(f) || !e.k ? f.value : m[e.k];
					if (a) d(n) && c(n, o);
					else if (d(n)) n.includes(o) || n.push(o);
					else if (t) m[f] = [o], y(f) && (_[f] = m[f]);
					else {
						let t = [o];
						b(f, e.k) && (f.value = t), e.k && (m[e.k] = t);
					}
				} else t ? (m[f] = s, y(f) && (_[f] = s)) : r && (b(f, e.k) && (f.value = s), e.k && (m[e.k] = s));
			};
			if (s) {
				let t = () => {
					i(), oc.delete(e);
				};
				t.id = -1, oc.set(e, t), G(t, n);
			} else cc(e), i();
		}
	}
}
function cc(e) {
	let t = oc.get(e);
	t && (t.flags |= 8, oc.delete(e));
}
ue().requestIdleCallback, ue().cancelIdleCallback;
var lc = (e) => !!e.type.__asyncLoader, uc = (e) => e.type.__isKeepAlive;
function dc(e, t) {
	pc(e, "a", t);
}
function fc(e, t) {
	pc(e, "da", t);
}
function pc(e, t, n = $) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (hc(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) uc(e.parent.vnode) && mc(r, t, n, e), e = e.parent;
	}
}
function mc(e, t, n, r) {
	let i = hc(t, e, r, !0), a = hc("um", () => c(r[t], i), n);
	a.flags = 16;
}
function hc(e, t, n = $, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			fn();
			let i = rm(n), a = io(t, n, e, r);
			return i(), pn(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var gc = (e) => (t, n = $) => {
	om && e !== "sp" || hc(e, (...e) => t(...e), n);
}, _c = gc("bm"), el = gc("m"), tl = gc("bu"), nl = gc("u"), rl = gc("bum"), il = gc("um"), al = gc("sp"), ol = gc("rtg"), sl = gc("rtc");
function cl(e, t = $) {
	hc("ec", e, t);
}
var ll = /* @__PURE__ */ Symbol.for("v-ndc");
function U(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ aa(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ P(e), s = /* @__PURE__ */ oa(e), e = sr(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? ca(I(e[n])) : I(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (v(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
var ul = (e) => e ? am(e) ? fm(e) : ul(e.parent) : null, dl = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => ul(e.parent),
	$root: (e) => ul(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => nu(e),
	$forceUpdate: (e) => e.f ||= () => {
		ho(e.update);
	},
	$nextTick: (e) => e.n ||= mo.bind(e.proxy),
	$watch: (e) => ps.bind(e)
}), fl = (e, t) => e !== E && !e.__isScriptSetup && u(e, t), pl = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: r, data: i, props: a, accessCache: o, type: s, appContext: c } = e;
		if (t[0] !== "$") {
			let e = o[t];
			if (e !== void 0) switch (e) {
				case 1: return r[t];
				case 2: return i[t];
				case 4: return n[t];
				case 3: return a[t];
			}
			else if (fl(r, t)) return o[t] = 1, r[t];
			else if (i !== E && u(i, t)) return o[t] = 2, i[t];
			else if (u(a, t)) return o[t] = 3, a[t];
			else if (n !== E && u(n, t)) return o[t] = 4, n[t];
			else hl && (o[t] = 0);
		}
		let l = dl[t], d, f;
		if (l) return t === "$attrs" && N(e.attrs, "get", ""), l(e);
		if ((d = s.__cssModules) && (d = d[t])) return d;
		if (n !== E && u(n, t)) return o[t] = 4, n[t];
		if (f = c.config.globalProperties, u(f, t)) return f[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return fl(i, t) ? (i[t] = n, !0) : r !== E && u(r, t) ? (r[t] = n, !0) : u(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || e !== E && s[0] !== "$" && u(e, s) || fl(t, s) || u(a, s) || u(r, s) || u(dl, s) || u(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function ml(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var hl = !0;
function gl(e) {
	let t = nu(e), n = e.proxy, r = e.ctx;
	hl = !1, t.beforeCreate && eu(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: f, mounted: p, beforeUpdate: m, updated: g, activated: _, deactivated: y, beforeDestroy: b, beforeUnmount: x, destroyed: S, unmounted: C, render: w, renderTracked: ee, renderTriggered: T, errorCaptured: E, serverPrefetch: te, expose: D, inheritAttrs: ne, components: re, directives: ie, filters: ae } = t;
	if (l && _l(l, r, null), o) for (let e in o) {
		let t = o[e];
		h(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ na(t));
	}
	if (hl = !0, a) for (let e in a) {
		let t = a[e], i = pm({
			get: h(t) ? t.bind(n, n) : h(t.get) ? t.get.bind(n, n) : ii,
			set: !h(t) && h(t.set) ? t.set.bind(n) : ii
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) tu(s[e], r, n, e);
	if (c) {
		let e = h(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			{
				let n = e[t];
				if ($) {
					let e = $.provides, r = $.parent && $.parent.provides;
					r === e && (e = $.provides = Object.create(r)), e[t] = n;
				}
			}
		});
	}
	function O(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (u && eu(u, e, "c"), O(_c, f), O(el, p), O(tl, m), O(nl, g), O(dc, _), O(fc, y), O(cl, E), O(sl, ee), O(ol, T), O(rl, x), O(il, C), O(al, te), d(D)) {
		if (D.length) {
			let t = e.exposed ||= {};
			D.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	w && e.render === ii && (e.render = w), ne != null && (e.inheritAttrs = ne), re && (e.components = re), ie && (e.directives = ie), te && ic(e);
}
function _l(e, t, n = ii) {
	d(e) && (e = ou(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? cs(r.from || n, r.default, !0) : cs(r.from || n) : cs(r), /* @__PURE__ */ L(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function eu(e, t, n) {
	io(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function tu(e, t, n, r) {
	let i = r.includes(".") ? ms(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && ds(i, n);
	} else if (h(e)) ds(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => tu(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && ds(i, r, e);
		}
	}
}
function nu(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => ru(c, e, o, !0)), ru(c, t, o)), v(t) && a.set(t, c), c;
}
function ru(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && ru(e, a, n, !0), i && i.forEach((t) => ru(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = iu[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var iu = {
	data: au,
	props: cu,
	emits: cu,
	methods: su,
	computed: su,
	beforeCreate: W,
	created: W,
	beforeMount: W,
	mounted: W,
	beforeUpdate: W,
	updated: W,
	beforeDestroy: W,
	beforeUnmount: W,
	destroyed: W,
	unmounted: W,
	activated: W,
	deactivated: W,
	errorCaptured: W,
	serverPrefetch: W,
	components: su,
	directives: su,
	watch: function(e, t) {
		if (!e) return t;
		if (!t) return e;
		let n = s(/* @__PURE__ */ Object.create(null), e);
		for (let r in t) n[r] = W(e[r], t[r]);
		return n;
	},
	provide: au,
	inject: function(e, t) {
		return su(ou(e), ou(t));
	}
};
function au(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function ou(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function W(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function su(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function cu(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), ml(e), ml(t ?? {})) : t;
}
function lu() {
	return {
		app: null,
		config: {
			isNativeTag: i,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var uu = 0, du = null, fu = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${D(t)}Modifiers`] || e[`${re(t)}Modifiers`];
function pu(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || E, i = n, a = t.startsWith("update:"), o = a && fu(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => g(e) ? e.trim() : e)), o.number && (i = i.map(ce)));
	let s, c = r[s = ae(t)] || r[s = ae(D(t))];
	!c && a && (c = r[s = ae(re(t))]), c && io(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, io(l, e, 6, i);
	}
}
var mu = /* @__PURE__ */ new WeakMap();
function hu(e, t, n = !1) {
	let r = n ? mu : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = hu(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function gu(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, re(t)) || u(e, t));
}
function _u(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = as(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r;
			v = dp(u.call(e, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = dp(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : td(c);
		}
	} catch (t) {
		_f.length = 0, ao(t, e, 1), v = lp(hf);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = nd(y, a)), b = up(b, y, !1, !0));
	}
	return n.dirs && (b = up(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && tc(gs(b.type) && ec(b) || b, n.transition), v = b, as(_), v;
}
function ed(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (ap(r)) {
			if (r.type !== hf || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var td = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, nd = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function rd(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || id(t, e, a) && !gu(n, a)) return !0;
	}
	return !1;
}
function id(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !it(r, i) : r !== i;
}
function ad({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var od = {}, sd = () => Object.create(od), cd = (e) => Object.getPrototypeOf(e) === od;
function ld(e, t, n, r = !1) {
	let i = {}, a = sd();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), ud(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ function(e) {
		return ia(e, !1, ci, mi, _i);
	}(i) : e.type.props ? i : a, e.attrs = a;
}
function ud(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (ee(c)) continue;
		let l = t[c], d;
		i && u(i, d = D(c)) ? !a || !a.includes(d) ? n[d] = l : (s ||= {})[d] = l : gu(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ F(n), r = s || E;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = dd(i, t, s, r[s], e, !u(r, s));
		}
	}
	return o;
}
function dd(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = rm(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === re(n)) && (r = !0));
	}
	return r;
}
var fd = /* @__PURE__ */ new WeakMap();
function pd(e, t, n = !1) {
	let r = n ? fd : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, c = [], l = !1;
	if (!h(e)) {
		let r = (e) => {
			l = !0;
			let [n, r] = pd(e, t, !0);
			s(o, n), r && c.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !l) return v(e) && r.set(e, ge), ge;
	if (d(a)) for (let e = 0; e < a.length; e++) {
		let t = D(a[e]);
		md(t) && (o[t] = E);
	}
	else if (a) for (let e in a) {
		let t = D(e);
		if (md(t)) {
			let n = a[e], r = o[t] = d(n) || h(n) ? { type: n } : s({}, n), i = r.type, l = !1, f = !0;
			if (d(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = h(t) && t.name;
				if (n === "Boolean") {
					l = !0;
					break;
				}
				n === "String" && (f = !1);
			}
			else l = h(i) && i.name === "Boolean";
			r[0] = l, r[1] = f, (l || u(r, "default")) && c.push(t);
		}
	}
	let f = [o, c];
	return v(e) && r.set(e, f), f;
}
function md(e) {
	return e[0] !== "$" && !ee(e);
}
var hd = (e) => e === "_" || e === "_ctx" || e === "$stable", gd = (e) => d(e) ? e.map(dp) : [dp(e)], _d = (e, t, n) => {
	if (t._n) return t;
	let r = os((...e) => gd(t(...e)), n);
	return r._c = !1, r;
}, ef = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (hd(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = _d(n, i, r);
		else if (i != null) {
			let e = gd(i);
			t[n] = () => e;
		}
	}
}, tf = (e, t) => {
	let n = gd(t);
	e.slots.default = () => n;
}, nf = (e, t, n) => {
	for (let r in t) (n || !hd(r)) && (e[r] = t[r]);
}, rf = (e, t, n) => {
	let r = e.slots = sd();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (nf(r, t, n), n && se(r, "_", e, !0)) : ef(t, r);
	} else t && tf(e, t);
}, af = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = E;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : nf(i, t, n) : (a = !t.$stable, ef(t, i)), o = t;
	} else t && (tf(e, t), o = { default: 1 });
	if (a) for (let e in i) !hd(e) && o[e] == null && delete i[e];
}, G = function(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : function(e) {
		if (!d(e)) lo && e.id === -1 ? lo.splice(uo + 1, 0, e) : e.flags & 1 || (co.push(e), e.flags |= 1);
		else for (let t = 0; t < e.length; t++) co.push(e[t]);
		go();
	}(e);
};
function of({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function sf({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function cf(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = fp(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && cf(t, a)), a.type === mf && (a.patchFlag === -1 && (a = i[e] = fp(a)), a.el = t.el), a.type === gf && (a = i[e] = fp(a), a.el = t.el, a.anchor = t.anchor), a.type === hf && !a.el && (a.el = t.el);
	}
}
function lf(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : lf(t);
}
function uf(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function df(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return df(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? df(n.activeBranch) : null;
}
var ff = (e) => e.__isSuspense, pf = /* @__PURE__ */ Symbol("_deferredEnter"), K = /* @__PURE__ */ Symbol.for("v-fgt"), mf = /* @__PURE__ */ Symbol.for("v-txt"), hf = /* @__PURE__ */ Symbol.for("v-cmt"), gf = /* @__PURE__ */ Symbol.for("v-stc"), _f = [], q = null;
function J(e = !1) {
	_f.push(q = e ? null : []);
}
function ep() {
	_f.pop(), q = _f[_f.length - 1] || null;
}
var tp = 1;
function np(e, t = !1) {
	tp += e, e < 0 && q && t && (q.hasOnce = !0);
}
function rp(e) {
	return e.dynamicChildren = tp > 0 ? q || ge : null, ep(), tp > 0 && q && q.push(e), e;
}
function Y(e, t, n, r, i, a) {
	return rp(X(e, t, n, r, i, a, !0));
}
function ip(e, t, n, r, i) {
	return rp(lp(e, t, n, r, i, !0));
}
function ap(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function op(e, t) {
	return e.type === t.type && e.key === t.key;
}
var sp = ({ key: e }) => e ?? null, cp = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ L(e) || h(e) ? {
	i: V,
	r: e,
	k: t,
	f: !!n
} : e);
function X(e, t = null, n = null, r = 0, i = null, a = e === K ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && sp(t),
		ref: t && cp(t),
		scopeId: is,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: V
	};
	return s ? (pp(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), tp > 0 && !o && q && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && q.push(c), c;
}
var lp = function(e, t = null, n = null, r = 0, i = null, a = !1) {
	var o;
	if (e && e !== ll || (e = hf), ap(e)) {
		let r = up(e, t, !0);
		if (n && pp(r, n), tp > 0 && !a && q) {
			let t = r.shapeFlag & 6 ? q.indexOf(e) : -1;
			t > -1 ? q[t] = r : q.push(r);
		}
		return r.patchFlag = -2, r;
	}
	if (o = e, h(o) && "__vccOpts" in o && (e = e.__vccOpts), t) {
		t = function(e) {
			return e ? /* @__PURE__ */ sa(e) ? s({}, e) : cd(e) ? s({}, e[um] || e) : e : null;
		}(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = he(e)), v(n) && (/* @__PURE__ */ sa(n) && !d(n) && (n = s({}, n)), t.style = k(n));
	}
	let c = g(e) ? 1 : ff(e) ? 128 : gs(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return X(e, t, n, r, i, c, a, !0);
};
function up(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? mp(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && sp(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(cp(t)) : [a, cp(t)] : cp(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== K ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && up(e.ssContent),
		ssFallback: e.ssFallback && up(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && tc(u, c.clone(u)), u;
}
function Z(e = " ", t = 0) {
	return lp(mf, null, e, t);
}
function Q(e = "", t = !1) {
	return t ? (J(), ip(hf, null, e)) : lp(hf, null, e);
}
function dp(e) {
	return e == null || typeof e == "boolean" ? lp(hf) : d(e) ? lp(K, null, e.slice()) : ap(e) ? fp(e) : lp(mf, null, String(e));
}
function fp(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : up(e);
}
function pp(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), pp(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !cd(t) ? t._ctx = V : r === 3 && V && (V.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			pp(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: V
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Z(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function mp(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = he([t.class, r.class]));
		else if (e === "style") t.style = k([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function hp(e, t, n, r = null) {
	io(e, t, 7, [n, r]);
}
var gp = /* @__PURE__ */ lu(), _p = 0, $ = null, em = () => $ || V, tm, nm;
{
	let e = ue(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	tm = t("__VUE_INSTANCE_SETTERS__", (e) => $ = e), nm = t("__VUE_SSR_SETTERS__", (e) => om = e);
}
var rm = (e) => {
	let t = $;
	return tm(e), e.scope.on(), () => {
		e.scope.off(), tm(t);
	};
}, im = () => {
	$ && $.scope.off(), tm(null);
};
function am(e) {
	return e.vnode.shapeFlag & 4;
}
var om = !1;
function sm(e, t = !1, n = !1) {
	t && nm(t);
	let { props: r, children: i } = e.vnode, a = am(e);
	ld(e, r, a, t), rf(e, i, n || t);
	let o = a ? function(e, t) {
		let n = e.type;
		e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, pl);
		let { setup: r } = n;
		if (r) {
			fn();
			let n = e.setupContext = r.length > 1 ? function(e) {
				return {
					attrs: new Proxy(e.attrs, dm),
					slots: e.slots,
					emit: e.emit,
					expose: (t) => {
						e.exposed = t || {};
					}
				};
			}(e) : null, i = rm(e), a = ro(r, e, 0, [e.props, n]), o = y(a);
			if (pn(), i(), (o || e.sp) && !lc(e) && ic(e), o) {
				if (a.then(im, im), t) return a.then((n) => {
					nm(!0);
					try {
						cm(e, n, t);
					} finally {
						nm(!1);
					}
				}).catch((t) => {
					ao(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
				});
				e.asyncDep = a;
			} else cm(e, a, t);
		} else lm(e, t);
	}(e, t) : void 0;
	return t && nm(!1), o;
}
function cm(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = fa(t)), lm(e, n);
}
function lm(e, t, n) {
	let r = e.type;
	e.render ||= r.render || ii;
	{
		let t = rm(e);
		fn();
		try {
			gl(e);
		} finally {
			pn(), t();
		}
	}
}
var um = /* @__PURE__ */ Symbol(), dm = { get(e, t) {
	return N(e, "get", ""), t === um ? e : e[t];
} };
function fm(e) {
	var t;
	return e.exposed ? e.exposeProxy ||= new Proxy(fa((t = e.exposed, !u(t, "__v_skip") && Object.isExtensible(t) && se(t, "__v_skip", !0), t)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in dl) return dl[n](e);
		},
		has(e, t) {
			return t in e || t in dl;
		}
	}) : e.proxy;
}
var pm = (e, t) => /* @__PURE__ */ ma(e, t, om), mm = "3.5.48",
// ../node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
hm = void 0, gm = typeof window < "u" && window.trustedTypes;
if (gm) try {
	hm = /* @__PURE__ */ gm.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var _m = hm ? (e) => hm.createHTML(e) : (e) => e, eh = "http://www.w3.org/2000/svg", th = "http://www.w3.org/1998/Math/MathML", nh = typeof document < "u" ? document : null, rh = nh && /* @__PURE__ */ nh.createElement("template"), ih = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? nh.createElementNS(eh, e) : t === "mathml" ? nh.createElementNS(th, e) : n ? nh.createElement(e, { is: n }) : nh.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => nh.createTextNode(e),
	createComment: (e) => nh.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => nh.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			rh.innerHTML = _m(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = rh.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, ah = /* @__PURE__ */ Symbol("_vtc"), oh = /* @__PURE__ */ Symbol("_vod"), sh = /* @__PURE__ */ Symbol("_vsh"), ch = {
	name: "show",
	beforeMount(e, { value: t }, n) {
		e[oh] = dh(e, n);
		let { transition: r } = n;
		r && t ? r.beforeEnter(e) : lh(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), lh(e, !0), r.enter(e)) : r.leave(e, () => {
			lh(e, !1);
		}) : lh(e, t));
	},
	beforeUnmount(e, { value: t }) {
		lh(e, t);
	}
};
function lh(e, t) {
	e.style.display = t ? e[oh] : "none", e[sh] = !t;
}
var uh;
function dh(e, { props: t }) {
	let n = e.style.display, r = t && t.style;
	return n === "none" && r && (mh(uh ||= document.createElement("div"), null, r), n = uh.style.display, uh.style.cssText = ""), n === "none" ? "" : n;
}
var fh = /* @__PURE__ */ Symbol(""), ph = /(?:^|;)\s*display\s*:/;
function mh(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? gh(r, t, "");
			}
			else for (let e in t) n[e] ?? gh(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? gh(r, i, "") : tg(e, i, !g(t) && t ? t[i] : void 0, o) || gh(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[fh];
			e && (n += ";" + e), r.cssText = n, a = ph.test(n);
		}
	} else t && e.removeAttribute("style");
	oh in e && (i && t === n || (e[oh] = a ? r.display : ""), e[sh] && (r.display = "none"));
}
var hh = /\s*!important$/;
function gh(e, t, n) {
	if (d(n)) n.forEach((n) => gh(e, t, n));
	else if (n ??= "", t.startsWith("--")) hh.test(n) ? e.setProperty(t, n.replace(hh, ""), "important") : e.setProperty(t, n);
	else {
		let r = function(e, t) {
			let n = eg[t];
			if (n) return n;
			let r = D(t);
			if (r !== "filter" && r in e) return eg[t] = r;
			r = ie(r);
			for (let n = 0; n < _h.length; n++) {
				let i = _h[n] + r;
				if (i in e) return eg[t] = i;
			}
			return t;
		}(e, t);
		hh.test(n) ? e.setProperty(re(r), n.replace(hh, ""), "important") : e[r] = n;
	}
}
var _h = [
	"Webkit",
	"Moz",
	"ms"
], eg = {};
function tg(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var ng = "http://www.w3.org/1999/xlink";
function rg(e, t, n, r, i, a = _e(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(ng, t.slice(6, t.length)) : e.setAttributeNS(ng, t, n) : n == null || a && !et(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function ig(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? _m(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = et(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function ag(e, t, n, r) {
	e.addEventListener(t, n, r);
}
var og = /* @__PURE__ */ Symbol("_vei");
function sg(e, t, n, r, i = null) {
	let a = e[og] || (e[og] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = function(e) {
			let t, n;
			for (; (n = e.match(cg)) && !lg.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
			return [e[2] === ":" ? e.slice(3) : re(e.slice(2)), t];
		}(t);
		r ? ag(e, n, a[t] = function(e, t) {
			let n = (e) => {
				if (!e._vts) e._vts = Date.now();
				else if (e._vts <= n.attached) return;
				let r = n.value;
				if (d(r)) {
					let n = e.stopImmediatePropagation;
					e.stopImmediatePropagation = () => {
						n.call(e), e._stopped = !0;
					};
					let i = r.slice(), a = [e];
					for (let n = 0; n < i.length && !e._stopped; n++) {
						let e = i[n];
						e && io(e, t, 5, a);
					}
				} else io(r, t, 5, [e]);
			};
			return n.value = e, n.attached = fg(), n;
		}(r, i), s) : o && (function(e, t, n, r) {
			e.removeEventListener(t, n, r);
		}(e, n, o, s), a[t] = void 0);
	}
}
var cg = /(Once|Passive|Capture)$/, lg = /^on:?(?:Once|Passive|Capture)$/, ug = 0, dg = /* @__PURE__ */ Promise.resolve(), fg = () => ug ||= (dg.then(() => ug = 0), Date.now()), pg = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, mg = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? function(e, t, n) {
		let r = e[ah];
		r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
	}(e, r, c) : t === "style" ? mh(e, n, r) : a(t) ? o(t) || sg(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : function(e, t, n, r) {
		if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && pg(t) && h(n));
		if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
		if (t === "width" || t === "height") {
			let t = e.tagName;
			if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
		}
		return pg(t) && g(n) ? !1 : t in e;
	}(e, t, r, c)) ? (ig(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || rg(e, t, r, c, s, t !== "value")) : e._isVueCE && (function(e, t) {
		let n = e._def.props;
		if (!n) return !1;
		let r = D(t);
		return Array.isArray(n) ? n.some((e) => D(e) === r) : Object.keys(n).some((e) => D(e) === r);
	}(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? ig(e, D(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), rg(e, t, r, c));
}, hg = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => oe(t, e) : t;
};
function gg(e) {
	e.target.composing = !0;
}
function _g(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var e_ = /* @__PURE__ */ Symbol("_assign"), t_ = /* @__PURE__ */ Symbol("_initialValue");
function n_(e, t, n) {
	return t && (e = e.trim()), n && (e = ce(e)), e;
}
var r_ = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[t_] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[t_] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[e_] = hg(i);
		let a = r || i.props && i.props.type === "number";
		ag(e, t ? "change" : "input", (t) => {
			t.target.composing || e[e_](n_(e.value, n, a));
		}), (n || a) && ag(e, "change", () => {
			e.value = n_(e.value, n, a);
		}), t || (ag(e, "compositionstart", gg), ag(e, "compositionend", _g), ag(e, "change", _g));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[t_];
		delete e[t_], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[e_](n_(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[e_] = hg(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ce(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, i_ = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, ag(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ce(o_(e)) : o_(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
			try {
				e[e_](i);
			} finally {
				mo(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[e_] = hg(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		a_(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[e_] = hg(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && function(e, t, n) {
			if (!n || d(e)) return it(e, t);
			if (p(e)) {
				if (e.size !== t.length) return !1;
				for (let n of t) if (!e.has(n)) return !1;
				return !0;
			}
			return !1;
		}(t, r[1], r[0]) || a_(e, t, n);
	}
};
function a_(e, t, n = !1) {
	let r = e.multiple, i = d(t);
	if (!r || i || p(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = o_(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : at(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ce(s));
			} else if (it(o_(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function o_(e) {
	return "_value" in e ? e._value : e.value;
}
var s_ = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], c_ = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => s_.some((n) => e[`${n}Key`] && !t.includes(n))
}, l_ = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = c_[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, u_ = /* @__PURE__ */ s({ patchProp: mg }, ih), d_, f_ = ((...e) => {
	let t = (d_ ||= function(e) {
		return function(e, t) {
			let n = ue();
			n.__VUE__ = !0;
			let { insert: r, remove: i, patchProp: a, createElement: o, createText: c, createComment: l, setText: d, setElementText: f, parentNode: p, nextSibling: m, setScopeId: g = ii, insertStaticContent: _ } = e, y = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
				if (e === t) return;
				e && !op(e, t) && (r = ot(e), tt(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === ge && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
				let { type: l, ref: u, shapeFlag: d } = t;
				switch (l) {
					case mf:
						b(e, t, n, r);
						break;
					case hf:
						x(e, t, n, r);
						break;
					case gf:
						e ?? S(t, n, r, o);
						break;
					case K:
						ce(e, t, n, r, i, a, o, s, c);
						break;
					default: d & 1 ? T(e, t, n, r, i, a, o, s, c) : d & 6 ? le(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, A);
				}
				u != null && i ? sc(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && sc(e.ref, null, a, e, !0);
			}, b = (e, t, n, i) => {
				if (e == null) r(t.el = c(t.children), n, i);
				else {
					let n = t.el = e.el;
					t.children !== e.children && d(n, t.children);
				}
			}, x = (e, t, n, i) => {
				e == null ? r(t.el = l(t.children || ""), n, i) : t.el = e.el;
			}, S = (e, t, n, r) => {
				[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
			}, C = ({ el: e, anchor: t }, n, i) => {
				let a;
				for (; e && e !== t;) a = m(e), r(e, n, i), e = a;
				r(t, n, i);
			}, w = ({ el: e, anchor: t }) => {
				let n;
				for (; e && e !== t;) n = m(e), i(e), e = n;
				i(t);
			}, T = (e, t, n, r, i, a, o, s, c) => {
				if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
				else {
					let n = e.el && e.el._isVueCE ? e.el : null;
					try {
						n && n._beginPatch(), ae(e, t, i, a, o, s, c);
					} finally {
						n && n._endPatch();
					}
				}
			}, te = (e, t, n, i, s, c, l, u) => {
				let d, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
				if (d = e.el = o(e.type, c, m && m.is, m), h & 8 ? f(d, e.children) : h & 16 && ie(e.children, d, null, i, s, of(e, c), l, u), _ && ss(e, null, i, "created"), ne(d, e, e.scopeId, l, i), m) {
					for (let e in m) e !== "value" && !ee(e) && a(d, e, null, m[e], c, i);
					"value" in m && a(d, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && hp(p, i, e);
				}
				_ && ss(e, null, i, "beforeMount");
				let v = function(e, t) {
					return (!e || e && !e.pendingBranch) && t && !t.persisted;
				}(s, g);
				v ? g.beforeEnter(d) : g && !g.persisted && (d[pf] = !0), r(d, t, n), ((p = m && m.onVnodeMounted) || v || _) && G(() => {
					p && hp(p, i, e), v && g.enter(d), _ && ss(e, null, i, "mounted");
				}, s);
			}, ne = (e, t, n, r, i) => {
				if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
				if (i) {
					let n = i.subTree;
					if (t === n || ff(n.type) && (n.ssContent === t || n.ssFallback === t)) {
						let t = i.vnode;
						ne(e, t, t.scopeId, t.slotScopeIds, i.parent);
					}
				}
			}, ie = (e, t, n, r, i, a, o, s, c = 0) => {
				for (let l = c; l < e.length; l++) {
					let c = e[l] = s ? fp(e[l]) : dp(e[l]);
					y(null, c, t, n, r, i, a, o, s);
				}
			}, ae = (e, t, n, r, i, o, s) => {
				let c = t.el = e.el, { patchFlag: l, dynamicChildren: u, dirs: d } = t;
				l |= e.patchFlag & 16;
				let p = e.props || E, m = t.props || E, h;
				if (n && sf(n, !1), (h = m.onVnodeBeforeUpdate) && hp(h, n, t, e), d && ss(t, e, n, "beforeUpdate"), n && sf(n, !0), u && (!e.dynamicChildren || e.dynamicChildren.length !== u.length) && (l = 0, s = !1, u = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && f(c, ""), u ? O(e.dynamicChildren, u, c, n, r, of(t, i), o) : s || me(e, t, c, null, n, r, of(t, i), o, !1), l > 0) {
					if (l & 16) se(c, p, m, n, i);
					else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
						let e = t.dynamicProps;
						for (let t = 0; t < e.length; t++) {
							let r = e[t], o = p[r], s = m[r];
							(s !== o || r === "value") && a(c, r, o, s, i, n);
						}
					}
					l & 1 && e.children !== t.children && f(c, t.children);
				} else !s && u == null && se(c, p, m, n, i);
				((h = m.onVnodeUpdated) || d) && G(() => {
					h && hp(h, n, t, e), d && ss(t, e, n, "updated");
				}, r);
			}, O = (e, t, n, r, i, a, o) => {
				for (let s = 0; s < t.length; s++) {
					let c = e[s], l = t[s], u = c.el || df(c), d = u && (c.type === K || !op(c, l) || c.shapeFlag & 198) ? p(u) : n;
					y(c, l, d, null, r, i, a, o, !0);
				}
			}, se = (e, t, n, r, i) => {
				if (t !== n) {
					if (t !== E) for (let o in t) !ee(o) && !(o in n) && a(e, o, t[o], null, i, r);
					for (let o in n) {
						if (ee(o)) continue;
						let s = n[o], c = t[o];
						s !== c && o !== "value" && a(e, o, c, s, i, r);
					}
					"value" in n && a(e, "value", t.value, n.value, i);
				}
			}, ce = (e, t, n, i, a, o, s, l, u) => {
				let d = t.el = e ? e.el : c(""), f = t.anchor = e ? e.anchor : c(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
				h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), ie(t.children || [], n, f, a, o, s, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (O(e.dynamicChildren, m, n, a, o, s, l), (t.key != null || a && t === a.subTree) && cf(e, t, !0)) : me(e, t, n, f, a, o, s, l, u);
			}, le = (e, t, n, r, i, a, o, s, c) => {
				t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : k(t, n, r, i, a, o, c) : de(e, t, c);
			}, k = (e, t, n, r, i, a, o) => {
				let s = e.component = function(e, t, n) {
					let r = e.type, i = (t ? t.appContext : e.appContext) || gp, a = {
						uid: _p++,
						vnode: e,
						type: r,
						parent: t,
						appContext: i,
						root: null,
						next: null,
						subTree: null,
						effect: null,
						update: null,
						job: null,
						scope: new ut(!0),
						render: null,
						proxy: null,
						exposed: null,
						exposeProxy: null,
						withProxy: null,
						provides: t ? t.provides : Object.create(i.provides),
						ids: t ? t.ids : [
							"",
							0,
							0
						],
						accessCache: null,
						renderCache: [],
						components: null,
						directives: null,
						propsOptions: pd(r, i),
						emitsOptions: hu(r, i),
						emit: null,
						emitted: null,
						propsDefaults: E,
						inheritAttrs: r.inheritAttrs,
						ctx: E,
						data: E,
						props: E,
						attrs: E,
						slots: E,
						refs: E,
						setupState: E,
						setupContext: null,
						suspense: n,
						suspenseId: n ? n.pendingId : 0,
						asyncDep: null,
						asyncResolved: !1,
						isMounted: !1,
						isUnmounted: !1,
						isDeactivated: !1,
						bc: null,
						c: null,
						bm: null,
						m: null,
						bu: null,
						u: null,
						um: null,
						bum: null,
						da: null,
						a: null,
						rtg: null,
						rtc: null,
						ec: null,
						sp: null
					};
					return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = pu.bind(null, a), e.ce && e.ce(a), a;
				}(e, r, i);
				if (uc(e) && (s.ctx.renderer = A), sm(s, !1, o), s.asyncDep) {
					if (i && i.registerDep(s, fe, o, a), !e.el) {
						let r = s.subTree = lp(hf);
						x(null, r, t, n), e.placeholder = r.el;
					}
				} else fe(s, e, t, n, i, a, o);
			}, de = (e, t, n) => {
				let r = t.component = e.component;
				if (function(e, t, n) {
					let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
					if (t.dirs || t.transition) return !0;
					if (n && c >= 0) {
						if (c & 1024) return !0;
						if (c & 16) return r ? rd(r, o, l) : !!o;
						if (c & 8) {
							let e = t.dynamicProps;
							for (let t = 0; t < e.length; t++) {
								let n = e[t];
								if (id(o, r, n) && !gu(l, n)) return !0;
							}
						}
					} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || rd(r, o, l) : !!o;
					return !1;
				}(e, t, n)) {
					if (r.asyncDep && !r.asyncResolved) {
						t.el = e.el, t.placeholder = e.placeholder, pe(r, t, n);
						return;
					}
					r.next = t, r.update();
				} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
			}, fe = (e, t, n, r, i, a, o) => {
				let s = () => {
					if (e.isMounted) {
						let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
						{
							let n = lf(e);
							if (n) {
								t && (t.el = c.el, pe(e, t, o)), n.asyncDep.then(() => {
									let t = () => {
										e.job.flags & 8 || (i && i.pendingBranch ? G(t, i) : l());
									};
									t.flags = 48, G(t, i);
								});
								return;
							}
						}
						let u = t, d;
						sf(e, !1), t ? (t.el = c.el, pe(e, t, o)) : t = c, n && oe(n), (d = t.props && t.props.onVnodeBeforeUpdate) && hp(d, s, t, c), sf(e, !0);
						let f = _u(e), m = e.subTree;
						e.subTree = f, y(m, f, p(m.el || df(m)), ot(m), e, i, a), t.el = f.el, u === null && ad(e, f.el), r && G(r, i), (d = t.props && t.props.onVnodeUpdated) && G(() => hp(d, s, t, c), i);
					} else {
						let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = lc(t);
						if (sf(e, !1), l && oe(l), !m && (o = c && c.onVnodeBeforeMount) && hp(o, d, t), sf(e, !0), s && lt) {
							let t = () => {
								e.subTree = _u(e), lt(s, e.subTree, e, i, null);
							};
							m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
						} else {
							f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
							let o = e.subTree = _u(e);
							y(null, o, n, r, e, i, a), t.el = o.el;
						}
						if (u && G(u, i), !m && (o = c && c.onVnodeMounted)) {
							let e = t;
							G(() => hp(o, d, e), i);
						}
						(t.shapeFlag & 256 || d && lc(d.vnode) && d.vnode.shapeFlag & 256) && e.a && G(e.a, i), e.isMounted = !0, t = n = r = null;
					}
				};
				e.scope.on();
				let c = e.effect = new mt(s);
				e.scope.off();
				let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
				u.i = e, u.id = e.uid, c.scheduler = () => ho(u), sf(e, !0), l();
			}, pe = (e, t, n) => {
				t.component = e;
				let r = e.vnode.props;
				e.vnode = t, e.next = null, function(e, t, n, r) {
					let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ F(i), [c] = e.propsOptions, l = !1;
					if ((r || o > 0) && !(o & 16)) {
						if (o & 8) {
							let n = e.vnode.dynamicProps;
							for (let r = 0; r < n.length; r++) {
								let o = n[r];
								if (gu(e.emitsOptions, o)) continue;
								let d = t[o];
								if (c) {
									if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
									else {
										let t = D(o);
										i[t] = dd(c, s, t, d, e, !1);
									}
								} else d !== a[o] && (a[o] = d, l = !0);
							}
						}
					} else {
						ud(e, t, i, a) && (l = !0);
						let r;
						for (let a in s) t && (u(t, a) || (r = re(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = dd(c, s, a, void 0, e, !0)) : delete i[a]);
						if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
					}
					l && ar(e.attrs, "set", "");
				}(e, t.props, r, n), af(e, t.children, n), fn(), _o(e), pn();
			}, me = (e, t, n, r, i, a, o, s, c = !1) => {
				let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: p, shapeFlag: m } = t;
				if (p > 0) {
					if (p & 128) {
						_e(l, d, n, r, i, a, o, s, c);
						return;
					}
					if (p & 256) {
						he(l, d, n, r, i, a, o, s, c);
						return;
					}
				}
				m & 8 ? (u & 16 && at(l, i, a), d !== l && f(n, d)) : u & 16 ? m & 16 ? _e(l, d, n, r, i, a, o, s, c) : at(l, i, a, !0) : (u & 8 && f(n, ""), m & 16 && ie(d, n, r, i, a, o, s, c));
			}, he = (e, t, n, r, i, a, o, s, c) => {
				e ||= ge, t ||= ge;
				let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
				for (; f < d; f++) {
					let r = t[f] = c ? fp(t[f]) : dp(t[f]);
					y(e[f], r, n, null, i, a, o, s, c);
				}
				l > u ? at(e, i, a, !0, !1, d) : ie(t, n, r, i, a, o, s, c, d);
			}, _e = (e, t, n, r, i, a, o, s, c) => {
				let l = 0, u = t.length, d = e.length - 1, f = u - 1;
				for (; l <= d && l <= f;) {
					let r = e[l], u = t[l] = c ? fp(t[l]) : dp(t[l]);
					if (op(r, u)) y(r, u, n, null, i, a, o, s, c);
					else break;
					l++;
				}
				for (; l <= d && l <= f;) {
					let r = e[d], l = t[f] = c ? fp(t[f]) : dp(t[f]);
					if (op(r, l)) y(r, l, n, null, i, a, o, s, c);
					else break;
					d--, f--;
				}
				if (l > d) {
					if (l <= f) {
						let e = f + 1, d = e < u ? t[e].el : r;
						for (; l <= f;) y(null, t[l] = c ? fp(t[l]) : dp(t[l]), n, d, i, a, o, s, c), l++;
					}
				} else if (l > f) for (; l <= d;) tt(e[l], i, a, !0), l++;
				else {
					let p = l, m = l, h = /* @__PURE__ */ new Map();
					for (l = m; l <= f; l++) {
						let e = t[l] = c ? fp(t[l]) : dp(t[l]);
						e.key != null && h.set(e.key, l);
					}
					let g, _ = 0, v = f - m + 1, b = !1, x = 0, S = Array(v);
					for (l = 0; l < v; l++) S[l] = 0;
					for (l = p; l <= d; l++) {
						let r = e[l], u;
						if (_ >= v) tt(r, i, a, !0);
						else {
							if (r.key != null) u = h.get(r.key);
							else for (g = m; g <= f; g++) if (S[g - m] === 0 && op(r, t[g])) {
								u = g;
								break;
							}
							u === void 0 ? tt(r, i, a, !0) : (S[u - m] = l + 1, u >= x ? x = u : b = !0, y(r, t[u], n, null, i, a, o, s, c), _++);
						}
					}
					let C = b ? function(e) {
						let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
						for (r = 0; r < c; r++) {
							let c = e[r];
							if (c !== 0) {
								if (i = n[n.length - 1], e[i] < c) {
									t[r] = i, n.push(r);
									continue;
								}
								for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
								c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
							}
						}
						for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
						return n;
					}(S) : ge;
					for (g = C.length - 1, l = v - 1; l >= 0; l--) {
						let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || df(f) : r;
						S[l] === 0 ? y(null, d, n, p, i, a, o, s, c) : b && (g < 0 || l !== C[g] ? et(d, n, p, 2) : g--);
					}
				}
			}, et = (e, t, n, a, o = null) => {
				let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
				if (d & 6) et(e.component.subTree, t, n, a);
				else if (d & 128) e.suspense.move(t, n, a);
				else if (d & 64) c.move(e, t, n, A);
				else if (c === K) {
					r(s, t, n);
					for (let e = 0; e < u.length; e++) et(u[e], t, n, a);
					r(e.anchor, t, n);
				} else if (c === gf) C(e, t, n);
				else if (a !== 2 && d & 1 && l) {
					if (a === 0) l.persisted && !s[_s] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), G(() => l.enter(s), o));
					else {
						let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
							e.ctx.isUnmounted ? i(s) : r(s, t, n);
						}, d = () => {
							let e = s._isLeaving || !!s[_s];
							s._isLeaving && s[_s](!0), l.persisted && !e ? u() : a(s, () => {
								u(), c && c();
							});
						};
						o ? o(s, u, d) : d();
					}
				} else r(s, t, n);
			}, tt = (e, t, n, r = !1, i = !1) => {
				let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
				if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (fn(), sc(s, null, n, e, !0), pn()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
				let h = u & 1 && f, g = !lc(e), _;
				if (g && (_ = o && o.onVnodeBeforeUnmount) && hp(_, t, e), u & 6) it(e.component, n, r);
				else {
					if (u & 128) {
						e.suspense.unmount(n, r);
						return;
					}
					h && ss(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, A, r) : l && !l.hasOnce && (a !== K || d > 0 && d & 64) ? at(l, t, n, !1, !0) : (a === K && d & 384 || !i && u & 16) && at(c, t, n), r && nt(e);
				}
				let v = m != null && p == null;
				(g && (_ = o && o.onVnodeUnmounted) || h || v) && G(() => {
					_ && hp(_, t, e), h && ss(e, null, t, "unmounted"), v && (e.el = null);
				}, n);
			}, nt = (e) => {
				let { type: t, el: n, anchor: r, transition: a } = e, o = t === K;
				if (o && !a) {
					rt(n, r);
					return;
				}
				if (t === gf) {
					w(e), a && !a.persisted && a.afterLeave && a.afterLeave();
					return;
				}
				let s = o ? nc(e) : e, c = () => {
					o ? p(n) && rt(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
				};
				if (s && s.shapeFlag & 1 && a && !a.persisted) {
					let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
					t ? t(n, c, r) : r();
				} else c();
			}, rt = (e, t) => {
				let n;
				for (; e !== t;) n = m(e), i(e), e = n;
				i(t);
			}, it = (e, t, n) => {
				let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
				uf(c), uf(l), r && oe(r), i.stop(), a ? (a.flags |= 8, tt(o, e, t, n)) : o && (o.transition = e.vnode.transition, tt(o, e, t, n)), s && G(s, t);
				let u = () => {
					e.isUnmounted = !0;
				};
				u.flags = 16, G(u, t);
			}, at = (e, t, n, r = !1, i = !1, a = 0) => {
				for (let o = a; o < e.length; o++) tt(e[o], t, n, r, i);
			}, ot = (e) => {
				if (e.shapeFlag & 6) return ot(e.component.subTree);
				if (e.shapeFlag & 128) return e.suspense.next();
				let t = m(e.anchor || e.el), n = t && t[hs];
				return n ? m(n) : t;
			}, st = (e, t, n) => {
				(function(e, t) {
					if (ts) {
						e();
						return;
					}
					let n = t === void 0 ? void 0 : new Set(co);
					e(), ts = !0;
					try {
						_o(void 0, t), es(void 0, n, t);
					} finally {
						ts = !1;
					}
				})(() => {
					e == null ? t._vnode && tt(t._vnode, null, null, !0) : y(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
				}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : _p);
			}, A = {
				p: y,
				um: tt,
				m: et,
				r: nt,
				mt: k,
				mc: ie,
				pc: me,
				pbc: O,
				n: ot,
				o: e
			}, ct, lt;
			return {
				render: st,
				hydrate: ct,
				createApp: function(e, t) {
					return function(t, n = null) {
						h(t) || (t = s({}, t)), n != null && !v(n) && (n = null);
						let r = lu(), i = /* @__PURE__ */ new WeakSet(), a = [], o = !1, c = r.app = {
							_uid: uu++,
							_component: t,
							_props: n,
							_container: null,
							_context: r,
							_instance: null,
							version: mm,
							get config() {
								return r.config;
							},
							set config(e) {},
							use(e, ...t) {
								return i.has(e) || (e && h(e.install) ? (i.add(e), e.install(c, ...t)) : h(e) && (i.add(e), e(c, ...t))), c;
							},
							mixin(e) {
								return r.mixins.includes(e) || r.mixins.push(e), c;
							},
							component(e, t) {
								return t ? (r.components[e] = t, c) : r.components[e];
							},
							directive(e, t) {
								return t ? (r.directives[e] = t, c) : r.directives[e];
							},
							mount(i, a, s) {
								if (!o) {
									let a = c._ceVNode || lp(t, n);
									return a.appContext = r, s === !0 ? s = "svg" : s === !1 && (s = void 0), e(a, i, s), o = !0, c._container = i, i.__vue_app__ = c, fm(a.component);
								}
							},
							onUnmount(e) {
								a.push(e);
							},
							unmount() {
								o && (io(a, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
							},
							provide(e, t) {
								return r.provides[e] = t, c;
							},
							runWithContext(e) {
								let t = du;
								du = c;
								try {
									return e();
								} finally {
									du = t;
								}
							}
						};
						return c;
					};
				}(st, ct)
			};
		}(e);
	}(u_)).createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = g(e) ? document.querySelector(e) : e;
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, function(e) {
			if (e instanceof SVGElement) return "svg";
			if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
		}(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}),
// ../src/gift.ts
p_ = [
	"今日来信",
	"约会签",
	"猫猫碰头",
	"点亮夜空"
], m_ = [
	"随时",
	"日结对平",
	"生日",
	"纪念日",
	"深夜",
	"满一个月",
	"星期二",
	"星期三",
	"跨年夜",
	"新年零点",
	"整月日结对平",
	"想你了",
	"有点累",
	"不开心",
	"受委屈了",
	"好开心",
	"抱抱就好",
	"第一次日结",
	"久别重逢",
	"13:14",
	"心愿达成",
	"有了合照",
	"相伴百天",
	"三十次对平",
	"写下心情",
	...p_
], h_ = [
	"奶油蜜桃",
	"草莓牛奶",
	"薄荷奶绿",
	"香芋奶昔",
	"海盐汽水",
	"午夜星河"
], g_ = [
	"伸懒腰",
	"草莓帽",
	"吃午餐",
	"追蝴蝶",
	"小水手",
	"晚安",
	"撒花",
	"送信",
	"庆生",
	"记账搭子"
];
function __(e) {
	return e === 9 ? {
		backgroundImage: "url(./momo.webp)",
		backgroundSize: "contain"
	} : { backgroundPosition: e % 3 * 50 + "% " + Math.floor(e / 3) * 50 + "%" };
}
// ../src/Surprise.vue?vue&type=script&setup=true&lang.ts
var e1 = { class: "surprise16" }, t1 = { class: "post16" }, n1 = { class: "stamp16" }, r1 = {
	class: "ticket16",
	"aria-live": "polite"
}, i1 = { "aria-live": "polite" }, a1 = { class: "pairs16" }, o1 = [
	"disabled",
	"aria-label",
	"onClick"
], s1 = { key: 1 }, c1 = { key: 0 }, l1 = { class: "sky16" }, u1 = {
	viewBox: "0 0 100 100",
	"aria-hidden": "true"
}, d1 = [
	"x1",
	"y1",
	"x2",
	"y2"
], f1 = [
	"aria-label",
	"aria-pressed",
	"onClick"
], p1 = { "aria-live": "polite" },
// ../src/Surprise.vue
m1 = /*@__PURE__*/ rc({
	__name: "Surprise",
	props: {
		page: {},
		today: {},
		bonus: { type: Boolean }
	},
	emits: ["open"],
	setup(e) {
		let t = e, n = /* @__PURE__ */ "今天的邮票上，印的是一只刚睡醒的小猫。它眯着眼睛，还是一下就认出了你。.把今天最喜欢的一分钟圈起来吧。就算只是喝到了刚刚好的温水，也算。.小妍，路上看到一朵胖乎乎的云，想给它系根线，放到你手里。.今天允许把一句「我没事」换成「我想靠一会儿」。.有人请小猫替他捎句话。小猫走到一半睡着了，醒来还记得那三个字。想你啦。.窗台有两只杯子，一只盛着月光，一只等你把喜欢的饮料倒进去。.今天的你有一张免解释券。想安静的时候，坐在一起也很好。.小猫把午后的阳光叠成小方块，藏在你冬天的口袋里。.如果今天像一团打结的毛线，就先拉出一小段，剩下的让猫玩吧。.今天的好消息可以讲两遍。第一遍听事情，第二遍看你笑。.请查收一份慢吞吞的早晨。被窝再留五分钟，梦可以继续做。.小妍，不用等到有趣的事情发生，我也想听你讲今天吃了什么。.今天的云像一块没切好的蛋糕。边边角角那块，奶油最多，留给你。.一起走路时，我喜欢红灯刚好亮起的那几秒。可以再多站一会儿。.替你把今天的句号换成一个小小的心。♡.有些时候，想念就是路过一家店，先看一眼有没有你爱吃的。.猫爪按在信纸上，留下四颗小豆子。每颗都代表一次轻轻的晚安。.今天的特别许可，散步可以不看步数，拍照可以不挑角度。.把不顺心的事写在沙滩上吧。等一朵浪过来，我们就往前走。.给你预留了一个靠窗的位置。可以看雨，可以发呆，也可以什么都不做。.小妍，今天想夸你一件小事。你又好好地把自己带到了这里。.如果晚饭不知道吃什么，我们就把最先想到的三样写下来，轮流划掉一个。.猫猫邮局今天收到一封空信。举到灯下才看见，里面装的是一个拥抱。.你不需要把每个周末都过得很精彩。一起晒晒被子，也很像个节日。.今天的风有点淘气，吹乱头发的时候，顺便让它带走一点烦恼吧。.我给月亮留了张纸条，请它在你抬头时，刚好从云后面探出来。.小妍，今天的甜点是一个小秘密。有人连路过花店，都想知道你会挑哪一枝。.希望你今天遇到的绿灯多一点，排的队短一点，喜欢的那一口刚好还有。.小猫试着装出很酷的样子。听见你回来了，尾巴先露了馅。.把那些没来得及做完的事放回明天。今晚的小枕头只用装梦。.月末最后一封信。下个月的第一张邮票，还是给小妍留的。".split("."), r = [
			["散步盲盒", "在第一个路口猜拳，赢的人选方向。走到第三个路口，给彼此拍一张照片。"],
			["交换歌单", "一人选一首最近喜欢的歌，一起听完，再说说想起了什么。"],
			["云朵画展", "找一张长椅坐下，给天上的三朵云起名字。"],
			["零元电影院", "挑一部都想重看的电影。一个人找毯子，另一个负责把灯调暗。"],
			["旧照重拍", "选一张合照，模仿当时的表情，再拍一张今天的我们。"],
			["颜色散步", "小妍挑一种颜色，一人沿途找三件这个颜色的小东西。"],
			["两人厨房", "看看家里有什么食材。一个人掌勺，另一个给这道菜起个很长的名字。"],
			["心有灵犀", "同时写下此刻最想去的地方，数到三，一起亮出来。"],
			["交换镜头", "用对方的视角拍三张生活小照，晚上一起猜猜为什么选它。"],
			["晚霞专座", "找一个看得见天空的地方，等它从一种颜色变成另一种。"],
			["三句话故事", "你说开头，我接中间，最后一句留给小妍。主角是一只迷路的小猫。"],
			["约会留白", "这张签可以什么都不安排。牵手坐一会儿，就算约会成功。"]
		], i = /* @__PURE__ */ R(Math.floor(Math.random() * r.length)), a = /* @__PURE__ */ R(!1);
		function o() {
			a.value && (i.value = (i.value + 1 + Math.floor(Math.random() * (r.length - 1))) % r.length), a.value = !0;
		}
		let s = /* @__PURE__ */ R([]), c = [
			[13, 28],
			[34, 14],
			[57, 27],
			[81, 16],
			[87, 48],
			[67, 70],
			[50, 87],
			[29, 69],
			[12, 49]
		], l = /* @__PURE__ */ R([]), u = /* @__PURE__ */ R([]), d = /* @__PURE__ */ R([]);
		function f() {
			let e = [
				0,
				1,
				3,
				5,
				0,
				1,
				3,
				5
			];
			for (let t = e.length - 1; t > 0; t--) {
				let n = Math.floor(Math.random() * (t + 1));
				[e[t], e[n]] = [e[n], e[t]];
			}
			l.value = e, d.value = [], u.value = [];
		}
		f();
		let p = pm(() => t.page === "今日来信" || t.page === "约会签" && a.value || t.page === "点亮夜空" && s.value.length === c.length || t.page === "猫猫碰头" && d.value.length === 8);
		return (t, m) => (J(), Y("section", e1, [e.page === "今日来信" ? (J(), Y(K, { key: 0 }, [X("article", t1, [
			X("div", n1, [X("span", {
				class: "cat",
				style: k(z(__)(7))
			}, null, 4)]),
			X("small", null, "猫猫邮局　·　" + A(e.today.slice(5).replace("-", " / ")), 1),
			m[1] ||= X("h3", null, "给小妍的今日来信", -1),
			X("p", null, A(n[Number(e.today.slice(-2)) - 1]), 1),
			m[2] ||= X("footer", null, "小猫按爪　♡", -1)
		]), m[3] ||= X("p", null, "每天换一封，错过也不用补签。", -1)], 64)) : e.page === "约会签" ? (J(), Y(K, { key: 1 }, [
			m[5] ||= X("h3", null, "下一次，我们去做什么？", -1),
			X("article", r1, [
				m[4] ||= X("small", null, "双人票　·　不限日期", -1),
				X("span", {
					class: "cat",
					style: k(z(__)(a.value ? i.value % 9 : 4))
				}, null, 4),
				X("h3", null, A(a.value ? r[i.value][0] : "小妍和涵哥的约会签"), 1),
				X("p", null, A(a.value ? r[i.value][1] : "小猫藏了十二个约会点子"), 1)
			]),
			X("button", {
				class: "secondary",
				onClick: o
			}, A(a.value ? "换一张" : "抽一张约会签"), 1)
		], 64)) : e.page === "猫猫碰头" ? (J(), Y(K, { key: 2 }, [
			m[6] ||= X("h3", null, "让一样的小猫碰个头", -1),
			X("p", i1, A(p.value ? "四对小猫都找到彼此啦！" : u.value.length === 2 ? "这两只不一样，再翻一张试试。" : "找到 " + d.value.length / 2 + " / 4 对，不限时间"), 1),
			X("div", a1, [(J(!0), Y(K, null, U(l.value, (e, t) => (J(), Y("button", {
				key: t,
				disabled: d.value.includes(t),
				"aria-label": "第" + (t + 1) + "张" + (d.value.includes(t) ? "已配对" : u.value.includes(t) ? z(g_)[e] : "未翻开"),
				onClick: (e) => function(e) {
					d.value.includes(e) || (u.value.length === 2 && (u.value = []), u.value.includes(e) || (u.value.push(e), u.value.length === 2 && l.value[u.value[0]] === l.value[e] && (d.value.push(...u.value), u.value = [])));
				}(t)
			}, [u.value.includes(t) || d.value.includes(t) ? (J(), Y("span", {
				key: 0,
				class: "cat",
				style: k(z(__)(e))
			}, null, 4)) : (J(), Y("span", s1, "♡"))], 8, o1))), 128))]),
			p.value ? (J(), Y("p", c1, "在这么多张小脸里，还是一眼就找到了你。")) : Q("v-if", !0),
			X("button", {
				class: "text",
				onClick: f
			}, "重新洗牌")
		], 64)) : (J(), Y(K, { key: 3 }, [
			m[7] ||= X("h3", null, "给小妍点一片星空", -1),
			X("div", l1, [
				(J(), Y("svg", u1, [(J(), Y(K, null, U(c, ([e, t], n) => H(X("line", {
					key: n,
					x1: e,
					y1: t,
					x2: c[(n + 1) % c.length][0],
					y2: c[(n + 1) % c.length][1]
				}, null, 8, d1), [[ch, s.value.includes(n) && s.value.includes((n + 1) % c.length)]])), 64))])),
				(J(), Y(K, null, U(c, ([e, t], n) => X("button", {
					key: n,
					"aria-label": "第" + (n + 1) + "颗星",
					"aria-pressed": s.value.includes(n),
					style: k({
						left: e + "%",
						top: t + "%"
					}),
					onClick: (e) => function(e) {
						s.value.includes(e) || s.value.push(e);
					}(n)
				}, A(s.value.includes(n) ? "★" : "☆"), 13, f1)), 64)),
				p.value ? (J(), Y("span", {
					key: 0,
					class: "cat",
					style: k(z(__)(5))
				}, null, 4)) : Q("v-if", !0)
			]),
			X("p", p1, A(p.value ? "原来把想你连起来，是一颗心。" : "轻点星星，已经点亮 " + s.value.length + " / 9 颗"), 1)
		], 64)), p.value && e.bonus ? (J(), Y("button", {
			key: 4,
			class: "primary",
			onClick: m[0] ||= (e) => t.$emit("open")
		}, " 还有一封藏起来的信，拆开看看 ")) : Q("v-if", !0)]));
	}
}),
// ../src/World.vue?vue&type=script&setup=true&lang.ts
h1 = ["aria-busy"], g1 = {
	key: 1,
	class: "letter14"
}, _1 = ["data-room"], e0 = ["src"], t0 = ["src"], n0 = ["data-room"], r0 = {
	class: "shelf16",
	"aria-hidden": "true"
}, i0 = { key: 0 }, a0 = { class: "trail16" }, o0 = ["onClick"], s0 = { class: "board" }, c0 = ["onClick"], l0 = { class: "feelings" }, u0 = ["onClick"], d0 = ["data-room"], f0 = {
	class: "shelf16",
	"aria-hidden": "true"
}, p0 = { key: 0 }, m0 = ["value"], h0 = ["value"], g0 = { class: "grid16" }, _0 = ["onUpdate:modelValue"], ev = ["value"], tv = ["onClick"], nv = { class: "trail16" }, rv = ["onClick"], iv = { class: "board" }, av = ["onClick"], ov = ["onClick"], sv = { key: 0 }, cv = { key: 1 }, lv = {
	key: 3,
	class: "primary",
	"data-a": "security"
}, uv = ["disabled", "onClick"], dv = ["onClick"], fv = ["disabled"], pv = { role: "status" }, mv = "小妍，我想过你每天打开这里的样子。可能很忙，只想赶紧记完最后一笔，早点回家。所以我在账本里藏了一间小屋。你愿意的时候就来坐一会儿，今天的辛苦，到这里就可以放下了。",
// ../src/World.vue
hv = /*@__PURE__*/ rc({
	__name: "World",
	props: {
		today: {},
		occasion: {},
		theme: {},
		pose: {},
		days: {},
		dates: {},
		conditions: {},
		letters: {},
		gifts: {},
		opened: {},
		room: {},
		decor: {},
		shelf: {},
		secure: { type: Boolean },
		start: {},
		months: {},
		save: { type: Function },
		receive: { type: Function }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ R(t.start), r = /* @__PURE__ */ R(), i = /* @__PURE__ */ R(""), a = /* @__PURE__ */ R(!1), o = /* @__PURE__ */ R(t.room < 0 ? t.theme : t.room), s = /* @__PURE__ */ R(t.decor), c = /* @__PURE__ */ R((t.shelf || "000").split("")), l = /* @__PURE__ */ R([...t.opened]), u = /* @__PURE__ */ function(e) {
			return la(e, !0);
		}([...t.gifts]), d = [
			"有点累",
			"不开心",
			"受委屈了",
			"好开心",
			"想你了",
			"抱抱就好"
		], f = [
			"把肩膀放松一点，今天已经做得很好啦。",
			"不用急着好起来。要不要一起坐一会儿？",
			"小妍，先给你一个抱抱。等你想说了，我就听。",
			"好想听你从头讲一遍，连小细节也要听。",
			"我也想你啦。下次见面要多抱一会儿。",
			"好。什么都不问，抱紧你。"
		], p = [
			"我喜欢你讲起小事时，眼睛亮亮的样子。",
			"把这一颗存起来，下次见面换一个拥抱。",
			"晚风路过的时候，我托它带了一句想你。",
			"小猫把最暖和的位置留给你了。",
			"今天没有节日，只是想偏爱你一下。",
			"愿你有一整个不用赶时间的下午。"
		], m = [
			[
				"letters",
				"小妍的信箱",
				7
			],
			[
				"mood",
				"想被哄一下",
				6
			],
			[
				"room",
				"猫猫小屋",
				0
			],
			[
				"stars",
				"星星瓶",
				5
			],
			[
				"album",
				"时光放映机",
				3
			],
			[
				"gifts",
				"礼物抽屉",
				8
			]
		], h = (e, n = "") => l.value.includes(e.id) || (!e.date || e.date <= t.today) && (e.when === "随时" || t.conditions.includes(e.when) || e.when === n), g = pm(() => u.value.find((e) => e.when === n.value && !l.value.includes(e.id) && h(e, n.value))), _ = pm(() => u.value.filter((e) => h(e))), v = pm(() => _.value.filter((e) => !l.value.includes(e.id)));
		function y(e) {
			return { backgroundPosition: (e - 1) % 3 * 50 + "% " + Math.floor((e - 1) / 3) * 100 / 3 + "%" };
		}
		let b = [
			"雪夜来信",
			"草莓约定",
			"第一片新叶",
			"春日追蝶",
			"小小情书",
			"海风假期",
			"冰汽水",
			"夏末午睡",
			"桂花月亮",
			"橘子灯",
			"暖手口袋",
			"星光派对"
		], x = [
			"没有摆件",
			"一捧雏菊",
			"奶油蛋糕",
			"软软小熊",
			"贝壳风铃",
			"星星灯"
		];
		function S(e) {
			r.value = void 0, n.value = e, i.value = "", document.querySelector("dialog")?.scrollTo(0, 0);
		}
		function C(e, t, n = 7, i = o.value) {
			r.value = {
				id: "",
				body: t,
				label: e,
				pose: n,
				room: i
			};
		}
		async function w(e) {
			if (!a.value) {
				a.value = !0, i.value = "";
				try {
					await e();
				} catch (e) {
					i.value = e instanceof Error ? e.message : "请重试";
				} finally {
					a.value = !1;
				}
			}
		}
		function ee(e) {
			w(async () => {
				if (!l.value.includes(e.id)) {
					let n = [...l.value, e.id];
					await t.save({ opened: n }), l.value = n;
				}
				document.querySelector("dialog")?.scrollTo(0, 0), r.value = {
					id: e.id,
					label: e.title,
					body: e.text,
					photo: e.photo,
					audio: e.audio,
					pose: e.pose,
					room: e.cover
				};
			});
		}
		t.start === "why" && (S("wall"), C("为什么给你做这个账本", mv)), t.start === "goodnight" && (S("wall"), v.value.find((e) => e.when === "日结对平" || e.when === "第一次日结") ? S("gifts") : C("小妍，今天辛苦了", "今天的账已经算完啦。剩下的时间，记得留给自己。还有，记得想我。", 5, 5));
		let T = -1, E = 0;
		function te() {
			T = (T + 1 + Math.floor(Math.random() * (p.length - 1))) % p.length, C("摘到了一颗星", p[T], 5, 5);
		}
		let D = !1, ne = 0;
		function re(e) {
			let t = e.acceleration;
			n.value === "stars" && t && Date.now() - ne > 1600 && Math.hypot(t.x || 0, t.y || 0, t.z || 0) > 16 && (ne = Date.now(), te());
		}
		async function ie() {
			try {
				let e = DeviceMotionEvent.requestPermission;
				if (e && await e.call(DeviceMotionEvent) !== "granted") throw Error();
				window.addEventListener("devicemotion", re), D = !0, i.value = "现在可以轻轻摇一摇了";
			} catch {
				i.value = "这台设备无法使用摇动，点星星也可以。";
			}
		}
		il(() => {
			D && window.removeEventListener("devicemotion", re);
		});
		let ae = /* @__PURE__ */ R(), O = /* @__PURE__ */ R("");
		function oe() {
			w(async () => {
				if (!ae.value) throw Error("先选择礼物文件");
				let e = await t.receive(ae.value, O.value), n = new Set(u.value.map((e) => e.id)), r = e.filter((e) => !n.has(e.id));
				if (!r.length) throw Error("这份礼物已经在抽屉里啦");
				if (r.length + u.value.length > 500) throw Error("礼物抽屉最多放 500 封，这次未导入");
				let a = [...r, ...u.value];
				await t.save({ gifts: a }), u.value = a, O.value = "", S("gifts"), i.value = "新收好 " + r.length + " 封" + (r.length < e.length ? "，重复的信已跳过" : "") + "。到了约定的时刻就能拆开。", ae.value = void 0;
			});
		}
		function se() {
			w(async () => {
				await t.save({
					room: o.value,
					decor: s.value,
					shelf: c.value.join("")
				}), S("wall");
			});
		}
		function ce() {
			E++, C("小猫日记", [
				"今天的窗边有太阳，我给你占好座啦。",
				"你摸到了我的小耳朵。",
				"再摸一下就告诉你一个秘密。",
				mv
			][(E - 1) % 4], (E + 2) % 9);
		}
		return (p, T) => (J(), Y("div", {
			class: "world",
			"aria-busy": a.value
		}, [
			n.value !== "wall" || r.value ? (J(), Y("button", {
				key: 0,
				class: "text",
				onClick: T[0] ||= (e) => r.value ? r.value = void 0 : S("wall")
			}, " ‹ " + A(r.value ? "返回" : "回到彩蛋墙"), 1)) : Q("v-if", !0),
			r.value ? (J(), Y("article", g1, [
				r.value.month ? (J(), Y("div", {
					key: 0,
					class: "month14",
					style: k(y(r.value.month))
				}, null, 4)) : (J(), Y("div", {
					key: 1,
					class: "scene",
					"data-room": r.value.room
				}, [X("span", {
					class: "cat",
					style: k(z(__)(r.value.pose))
				}, null, 4)], 8, _1)),
				X("h3", null, A(r.value.label), 1),
				X("p", null, A(r.value.body), 1),
				r.value.photo ? (J(), Y("img", {
					key: 2,
					src: r.value.photo,
					alt: "信里的合照"
				}, null, 8, e0)) : Q("v-if", !0),
				r.value.audio ? (J(), Y("audio", {
					key: 3,
					src: r.value.audio,
					controls: "",
					preload: "none"
				}, null, 8, t0)) : Q("v-if", !0)
			])) : n.value === "wall" ? (J(), Y(K, { key: 2 }, [
				X("button", {
					class: "scene",
					"data-room": o.value,
					onClick: ce,
					"aria-label": "摸摸小猫"
				}, [
					X("span", {
						class: "cat",
						style: k(z(__)(e.pose))
					}, null, 4),
					X("span", r0, [(J(!0), Y(K, null, U(c.value, (e, t) => (J(), Y("span", { key: t }, A([
						"",
						"🪴",
						"🖼️",
						"🛋️",
						"🧶",
						"💐"
					][Number(e)]), 1))), 128))]),
					s.value ? (J(), Y("b", i0, A([
						"",
						"🌼",
						"🍰",
						"🧸",
						"🐚",
						"⭐"
					][s.value]), 1)) : Q("v-if", !0)
				], 8, n0),
				e.occasion.includes("生日") ? (J(), Y("button", {
					key: 0,
					class: "primary",
					onClick: T[1] ||= (e) => C("小妍，生日快乐！", "蜡烛点好啦。把最想实现的愿望留给自己，再许一个小小的愿望给我们。", 8, 1)
				}, " 吹蜡烛，许个愿 ")) : e.occasion.includes("纪念") ? (J(), Y("button", {
					key: 1,
					class: "primary",
					onClick: T[2] ||= (e) => C("又多了一页", "和你过的那些平常日子，翻回来都是很喜欢的片段。", 7, 3)
				}, " 翻开今天的纪念信 ")) : Q("v-if", !0),
				X("h3", null, A(e.occasion || "今天也给你留了位置"), 1),
				X("p", null, A(e.dates || "一起记下了 " + e.days + " 天"), 1),
				v.value.length ? (J(), Y("button", {
					key: 2,
					class: "primary",
					onClick: T[3] ||= (e) => ee(v.value[0])
				}, " 有 " + A(v.value.length) + " 份惊喜可以拆开 ", 1)) : Q("v-if", !0),
				X("div", a0, [(J(!0), Y(K, null, U(z(p_), (e, t) => (J(), Y("button", {
					key: e,
					onClick: (t) => S(e)
				}, [X("span", {
					class: "cat",
					style: k(z(__)([
						7,
						3,
						1,
						5
					][t]))
				}, null, 4), Z(A(e), 1)], 8, o0))), 128))]),
				X("div", s0, [(J(), Y(K, null, U(m, ([e, t, n]) => X("button", {
					key: e,
					onClick: (t) => S(e)
				}, [X("span", {
					class: "cat",
					style: k(z(__)(n))
				}, null, 4), Z(A(t), 1)], 8, c0)), 64))]),
				T[11] ||= X("button", {
					class: "secondary",
					"data-a": "together"
				}, "我们的小日子", -1),
				T[12] ||= X("button", {
					class: "text",
					"data-a": "studio"
				}, "陪伴勋章与装扮", -1),
				T[13] ||= X("br", null, null, -1),
				X("button", {
					class: "text",
					onClick: T[4] ||= (e) => C("为什么给你做这个账本", mv)
				}, " 为什么给你做这个账本 ♡ ")
			], 64)) : z(p_).includes(n.value) ? (J(), ip(m1, {
				key: n.value,
				page: n.value,
				today: e.today,
				bonus: !!g.value,
				onOpen: T[5] ||= (e) => g.value && ee(g.value)
			}, null, 8, [
				"page",
				"today",
				"bonus"
			])) : n.value === "mood" ? (J(), Y(K, { key: 4 }, [
				T[14] ||= X("h3", null, "小妍，今天过得怎么样？", -1),
				X("div", l0, [(J(), Y(K, null, U(d, (e, t) => X("button", { onClick: (e) => function(e) {
					let t = u.value.filter((t) => t.when === d[e] && h(t, d[e])), n = t.find((e) => !l.value.includes(e.id)) || t.at(-1);
					n ? ee(n) : C(d[e], f[e], [
						5,
						0,
						7,
						6,
						3,
						9
					][e]);
				}(t) }, A(e), 9, u0)), 64))]),
				T[15] ||= X("p", null, "心情只用来选信，不保存。", -1)
			], 64)) : n.value === "stars" ? (J(), Y(K, { key: 5 }, [
				X("button", {
					class: "jar",
					onClick: te,
					"aria-label": "摘一颗星"
				}, "✧ ★ ✦"),
				T[16] ||= X("p", null, "点一下，看看今天捞到了什么。", -1),
				X("button", {
					class: "secondary",
					onClick: ie
				}, "允许摇动摘星")
			], 64)) : n.value === "room" ? (J(), Y(K, { key: 6 }, [
				X("h3", null, "小屋里有 " + A(e.days) + " 天的脚印", 1),
				X("button", {
					class: "scene",
					"data-room": o.value,
					onClick: ce
				}, [
					X("span", {
						class: "cat",
						style: k(z(__)(e.pose))
					}, null, 4),
					X("span", f0, [(J(!0), Y(K, null, U(c.value, (e, t) => (J(), Y("span", { key: t }, A([
						"",
						"🪴",
						"🖼️",
						"🛋️",
						"🧶",
						"💐"
					][Number(e)]), 1))), 128))]),
					s.value ? (J(), Y("b", p0, A([
						"",
						"🌼",
						"🍰",
						"🧸",
						"🐚",
						"⭐"
					][s.value]), 1)) : Q("v-if", !0)
				], 8, d0),
				X("label", null, [T[17] ||= Z("窗外的风景", -1), H(X("select", { "onUpdate:modelValue": T[6] ||= (e) => o.value = e }, [(J(!0), Y(K, null, U(z(h_), (e, t) => (J(), Y("option", { value: t }, A(e), 9, m0))), 256))], 512), [[i_, o.value]])]),
				X("label", null, [T[18] ||= Z("桌上摆件", -1), H(X("select", { "onUpdate:modelValue": T[7] ||= (e) => s.value = e }, [(J(), Y(K, null, U(x, (e, t) => X("option", { value: t }, A(e), 9, h0)), 64))], 512), [[i_, s.value]])]),
				X("div", g0, [(J(), Y(K, null, U([
					"窗台",
					"书架",
					"地毯边"
				], (e, t) => X("label", { key: e }, [Z(A(e) + " ", 1), H(X("select", { "onUpdate:modelValue": (e) => c.value[t] = e }, [(J(), Y(K, null, U([
					"留白",
					"绿植",
					"照片",
					"台灯",
					"毛线球",
					"纪念花束"
				], (e, t) => X("option", {
					value: String(t),
					key: e
				}, A(e), 9, ev)), 64))], 8, _0), [[i_, c.value[t]]])])), 64))]),
				X("button", {
					class: "primary",
					onClick: se
				}, "布置好啦"),
				T[19] ||= X("button", {
					class: "text",
					"data-a": "looks"
				}, "给小猫换装", -1)
			], 64)) : n.value === "letters" ? (J(), Y(K, { key: 7 }, [
				T[20] ||= X("h3", null, "写给小妍", -1),
				(J(!0), Y(K, null, U(e.letters, (t, n) => (J(), Y("button", {
					class: "secondary",
					onClick: (r) => C("第 " + (e.letters.length - n) + " 封信", t)
				}, " 拆开第 " + A(e.letters.length - n) + " 封信 ", 9, tv))), 256)),
				T[21] ||= X("button", {
					class: "secondary",
					"data-a": "letter"
				}, "今天的小纸条", -1),
				T[22] ||= X("button", {
					class: "text",
					"data-a": "special"
				}, "纪念日与私人信件", -1)
			], 64)) : n.value === "album" ? (J(), Y(K, { key: 8 }, [
				T[23] ||= X("h3", null, "时光放映机", -1),
				T[24] ||= X("p", null, "只放回忆，不展示金额。", -1),
				X("div", nv, [(J(!0), Y(K, null, U(z(p_), (e, t) => (J(), Y("button", {
					key: e,
					onClick: (t) => S(e)
				}, [X("span", {
					class: "cat",
					style: k(z(__)([
						7,
						3,
						1,
						5
					][t]))
				}, null, 4), Z(A(e), 1)], 8, rv))), 128))]),
				X("div", iv, [(J(!0), Y(K, null, U(e.months, (e) => (J(), Y("button", {
					key: e,
					onClick: (t) => function(e) {
						let t = Number(e.slice(-2));
						r.value = {
							id: "",
							month: t,
							body: [
								"第一封信，写给冬天也暖乎乎的你。",
								"给你留了最大的一颗草莓。",
								"小小的叶子也在努力长大。",
								"你看，春天停在鼻尖上啦。",
								"有些喜欢要好好写下来。",
								"吹到海风的时候，替我许个愿。",
								"夏天有冰汽水，还有你。",
								"今天允许自己睡到自然醒。",
								"月亮和桂花，都分你一半。",
								"今晚的小灯笼给你带路。",
								"趁热喝，我替你捂着杯子。",
								"这一年，辛苦你了。下一年也想陪着你。"
							][t - 1],
							label: e + " · " + b[t - 1],
							room: 0,
							pose: 0
						};
					}(e)
				}, [X("span", {
					class: "month14",
					style: k(y(+e.slice(-2)))
				}, null, 4), Z(A(e) + " · " + A(b[e.slice(-2) - 1]), 1)], 8, av))), 128))]),
				(J(!0), Y(K, null, U(u.value.filter((e) => l.value.includes(e.id)), (e) => (J(), Y("button", {
					class: "secondary",
					onClick: (t) => ee(e)
				}, A(e.title), 9, ov))), 256)),
				T[25] ||= X("button", {
					"data-a": "yearbook",
					class: "text"
				}, "年度回忆册（含金额）", -1)
			], 64)) : n.value === "gifts" ? (J(), Y(K, { key: 9 }, [
				T[26] ||= X("h3", null, "礼物抽屉", -1),
				u.value.length ? (J(), Y("p", cv, "共 " + A(u.value.length) + " 封 · 已拆 " + A(l.value.length) + " 封", 1)) : (J(), Y("p", sv, "这里等着第一份礼物。")),
				e.secure ? (J(), Y("button", {
					key: 2,
					class: "primary",
					onClick: T[8] ||= (e) => S("receive")
				}, " 收下礼物 ")) : (J(), Y("button", lv, "先开启本机加密")),
				(J(!0), Y(K, null, U([..._.value, ...u.value.filter((e) => !h(e))], (e) => (J(), Y("div", {
					class: "giftrow",
					key: e.id
				}, [X("button", {
					disabled: !h(e),
					onClick: (t) => ee(e)
				}, A(l.value.includes(e.id) ? e.title : h(e) ? "拆开惊喜" : e.date && e.date > t.today ? e.date + " 以后再来" : d.includes(e.when) ? "想被哄一下 · " + e.when : p_.includes(e.when) ? "藏在「" + e.when + "」里" : "等到" + e.when), 9, uv), X("button", {
					class: "text",
					onClick: (n) => function(e) {
						w(async () => {
							if (!confirm("从抽屉移除这份礼物？请先留好原文件。")) return;
							let n = u.value.filter((t) => t.id !== e.id), r = l.value.filter((t) => t !== e.id);
							await t.save({
								gifts: n,
								opened: r
							}), l.value = r, u.value = n;
						});
					}(e)
				}, "移除", 8, dv)]))), 128)),
				T[27] ||= X("a", {
					href: "./gift.html",
					target: "_blank",
					rel: "noopener",
					class: "text"
				}, "打开礼物制作器 ↗", -1)
			], 64)) : n.value === "receive" ? (J(), Y("form", {
				key: 10,
				onSubmit: l_(oe, ["prevent"])
			}, [
				X("label", null, [T[28] ||= Z("选择 .xygift 单封信或礼物盒", -1), X("input", {
					type: "file",
					required: "",
					onChange: T[9] ||= (e) => ae.value = e.target.files?.[0]
				}, null, 32)]),
				X("label", null, [T[29] ||= Z("礼物密码", -1), H(X("input", {
					required: "",
					type: "password",
					"onUpdate:modelValue": T[10] ||= (e) => O.value = e,
					autocomplete: "off"
				}, null, 512), [[r_, O.value]])]),
				X("button", {
					class: "primary",
					disabled: a.value
				}, "解密并收好", 8, fv)
			], 32)) : Q("v-if", !0),
			X("p", pv, A(i.value), 1)
		], 8, h1));
	}
}),
// ../src/Maker.vue?vue&type=script&setup=true&lang.ts
gv = ["disabled"], _v = ["data-room"], ey = { class: "pair" }, ty = ["value"], ny = ["value"], ry = ["src"], iy = ["disabled"], ay = ["src"], oy = { class: "parcel16" }, sy = ["onUpdate:modelValue"], cy = ["onUpdate:modelValue"], ly = ["onUpdate:modelValue"], uy = ["onUpdate:modelValue"], dy = ["onClick"], fy = ["disabled"], py = ["disabled"], my = { role: "status" }, hy = ["href"],
// ../src/Maker.vue
gy = /*@__PURE__*/ rc({
	__name: "Maker",
	props: {
		photo: { type: Function },
		seal: { type: Function }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ na({
			id: "",
			title: "",
			text: "",
			date: "",
			when: "随时",
			pose: 7,
			cover: 0,
			photo: "",
			audio: ""
		}), r = /* @__PURE__ */ R([]);
		function i() {
			p(), r.value.length < 23 && r.value.push({
				id: crypto.randomUUID(),
				title: "",
				text: "",
				date: "",
				when: "随时",
				cover: (r.value.length + 1) % 6,
				pose: r.value.length % 9,
				photo: "",
				audio: ""
			});
		}
		let a = /* @__PURE__ */ R(""), o = /* @__PURE__ */ R(""), s = /* @__PURE__ */ R(""), c = /* @__PURE__ */ R(!1), l = /* @__PURE__ */ R(!1), u, d, f;
		function p() {
			s.value && URL.revokeObjectURL(s.value), s.value = "", o.value = "";
		}
		async function m(e) {
			if (!c.value) {
				p(), c.value = !0;
				try {
					await e();
				} catch (e) {
					o.value = e instanceof Error ? e.message : "处理失败，请重试";
				} finally {
					c.value = !1;
				}
			}
		}
		function h(e) {
			if (e.size > 3e6 || !/^audio\/(mpeg|mp4|webm|wav|x-wav|ogg|aac|x-m4a)(;|$)/i.test(e.type)) throw Error("请选 3 MB 以内的 MP3、M4A、WAV 或浏览器录音");
			return new Promise((t, r) => {
				let i = new FileReader();
				i.onload = () => {
					n.audio = String(i.result), t();
				}, i.onerror = () => r(Error("录音读取失败")), i.readAsDataURL(e.slice(0, e.size, e.type.split(";")[0]));
			});
		}
		function g(e, r) {
			let i = e.target, a = i.files?.[0];
			i.value = "", a && m(async () => {
				r ? n.photo = await t.photo(a) : await h(a);
			});
		}
		function _() {
			clearTimeout(d), u?.state === "recording" && (c.value = !0, u.stop()), f?.getTracks().forEach((e) => e.stop()), l.value = !1;
		}
		function v() {
			if (l.value) return _();
			m(async () => {
				try {
					if (f = await navigator.mediaDevices.getUserMedia({ audio: !0 }), document.hidden) {
						_();
						return;
					}
					u = new MediaRecorder(f);
					let e = [];
					u.ondataavailable = (t) => e.push(t.data), u.onstop = () => {
						_(), c.value = !1, e.some((e) => e.size) ? m(() => h(new Blob(e, { type: e[0].type }))) : o.value = "没有取得录音，请再试一次";
					}, u.start(), l.value = !0, d = window.setTimeout(_, 6e4);
				} catch {
					throw _(), Error("无法录音，请允许麦克风或选择已有录音");
				}
			});
		}
		function y() {
			document.hidden && _();
		}
		document.addEventListener("visibilitychange", y), il(() => {
			_(), p(), document.removeEventListener("visibilitychange", y);
		});
		function b() {
			m(async () => {
				if (l.value) throw Error("请先停止录音");
				if (!n.text.trim() || !n.title.trim()) throw Error("请先写好信和标题");
				if (r.value.some((e) => !e.title.trim() || !e.text.trim())) throw Error("请补齐每封信的标题和正文");
				let e = await t.seal([{
					...n,
					id: crypto.randomUUID()
				}, ...r.value.map((e) => ({
					...e,
					id: crypto.randomUUID()
				}))], a.value);
				s.value = URL.createObjectURL(new Blob([e], { type: "application/octet-stream" })), o.value = "已加密并验证。请单独告诉小妍密码。";
			});
		}
		return (e, t) => (J(), Y(K, null, [
			t[26] ||= X("h1", null, "给小妍的礼物", -1),
			t[27] ||= X("p", null, "只在这台设备制作，不读取账本。离开页面前请下载。", -1),
			X("form", {
				onSubmit: l_(b, ["prevent"]),
				onInput: p
			}, [X("fieldset", { disabled: c.value }, [
				X("div", {
					class: "scene",
					"data-room": n.cover
				}, [X("span", {
					class: "cat",
					style: k(z(__)(n.pose))
				}, null, 4)], 8, _v),
				X("div", ey, [X("label", null, [t[11] ||= Z("封面", -1), H(X("select", { "onUpdate:modelValue": t[0] ||= (e) => n.cover = e }, [(J(!0), Y(K, null, U(z(h_), (e, t) => (J(), Y("option", { value: t }, A(e), 9, ty))), 256))], 512), [[i_, n.cover]])]), X("label", null, [t[12] ||= Z("小猫动作", -1), H(X("select", { "onUpdate:modelValue": t[1] ||= (e) => n.pose = e }, [(J(!0), Y(K, null, U(z(g_), (e, t) => (J(), Y("option", { value: t }, A(e), 9, ny))), 256))], 512), [[i_, n.pose]])])]),
				X("label", null, [t[13] ||= Z("信封标题", -1), H(X("input", {
					"onUpdate:modelValue": t[2] ||= (e) => n.title = e,
					required: "",
					maxlength: "50"
				}, null, 512), [[
					r_,
					n.title,
					void 0,
					{ trim: !0 }
				]])]),
				X("label", null, [t[14] ||= Z("给小妍的话", -1), H(X("textarea", {
					"onUpdate:modelValue": t[3] ||= (e) => n.text = e,
					required: "",
					maxlength: "4000"
				}, null, 512), [[r_, n.text]])]),
				X("label", null, [t[15] ||= Z("最早拆信日期（可选）", -1), H(X("input", {
					"onUpdate:modelValue": t[4] ||= (e) => n.date = e,
					type: "date"
				}, null, 512), [[r_, n.date]])]),
				X("label", null, [t[16] ||= Z("还需要满足", -1), H(X("select", { "onUpdate:modelValue": t[5] ||= (e) => n.when = e }, [(J(!0), Y(K, null, U(z(m_), (e) => (J(), Y("option", null, A(e), 1))), 256))], 512), [[i_, n.when]])]),
				t[25] ||= X("p", null, "日期和条件用于制造惊喜，持有密码的人可以提前读取文件。", -1),
				X("label", null, [t[17] ||= Z("合照（可选）", -1), X("input", {
					type: "file",
					accept: "image/*",
					onChange: t[6] ||= (e) => g(e, !0)
				}, null, 32)]),
				n.photo ? (J(), Y("img", {
					key: 0,
					src: n.photo,
					alt: "照片预览"
				}, null, 8, ry)) : Q("v-if", !0),
				n.photo ? (J(), Y("button", {
					key: 1,
					type: "button",
					onClick: t[7] ||= (e) => {
						n.photo = "", p();
					}
				}, " 移除照片 ")) : Q("v-if", !0),
				X("label", null, [t[18] ||= Z("语音（可选）", -1), X("input", {
					type: "file",
					disabled: l.value,
					accept: "audio/*",
					onChange: t[8] ||= (e) => g(e, !1)
				}, null, 40, iy)]),
				X("button", {
					type: "button",
					class: "secondary",
					onClick: v
				}, A(l.value ? "停止录音" : "录一段话 · 最长 60 秒"), 1),
				n.audio ? (J(), Y("audio", {
					key: 2,
					controls: "",
					src: n.audio
				}, null, 8, ay)) : Q("v-if", !0),
				n.audio ? (J(), Y("button", {
					key: 3,
					type: "button",
					onClick: t[9] ||= (e) => {
						n.audio = "", p();
					}
				}, " 移除录音 ")) : Q("v-if", !0),
				X("section", oy, [
					X("h3", null, "一起装进礼物盒 · " + A(r.value.length + 1) + " / 24", 1),
					t[23] ||= X("p", null, "照片和录音放在第一封。其他信可分别指定拆信时机，只在本页暂存。", -1),
					(J(!0), Y(K, null, U(r.value, (e, n) => (J(), Y("article", { key: e.id }, [
						X("strong", null, "第 " + A(n + 2) + " 封", 1),
						X("label", null, [t[19] ||= Z("信封标题", -1), H(X("input", {
							"onUpdate:modelValue": (t) => e.title = t,
							required: "",
							maxlength: "50"
						}, null, 8, sy), [[
							r_,
							e.title,
							void 0,
							{ trim: !0 }
						]])]),
						X("label", null, [t[20] ||= Z("给小妍的话", -1), H(X("textarea", {
							"onUpdate:modelValue": (t) => e.text = t,
							maxlength: "4000",
							required: ""
						}, null, 8, cy), [[r_, e.text]])]),
						X("label", null, [t[21] ||= Z("拆信时机", -1), H(X("select", { "onUpdate:modelValue": (t) => e.when = t }, [(J(!0), Y(K, null, U(z(m_), (e) => (J(), Y("option", { key: e }, A(e), 1))), 128))], 8, ly), [[i_, e.when]])]),
						X("label", null, [t[22] ||= Z("最早日期（可选）", -1), H(X("input", {
							"onUpdate:modelValue": (t) => e.date = t,
							type: "date"
						}, null, 8, uy), [[r_, e.date]])]),
						X("button", {
							type: "button",
							class: "text",
							onClick: (e) => function(e) {
								let t = r.value[e];
								(!t.text && !t.title || confirm("移除这封还没下载的信？")) && (r.value.splice(e, 1), p());
							}(n)
						}, " 移除第 " + A(n + 2) + " 封 ", 9, dy)
					]))), 128)),
					X("button", {
						type: "button",
						class: "secondary",
						disabled: r.value.length >= 23,
						onClick: i
					}, " ＋ 再装一封信 ", 8, fy)
				]),
				X("label", null, [t[24] ||= Z("礼物密码", -1), H(X("input", {
					"onUpdate:modelValue": t[10] ||= (e) => a.value = e,
					required: "",
					type: "password",
					placeholder: "4 至 8 位",
					autocomplete: "new-password"
				}, null, 512), [[r_, a.value]])]),
				X("button", {
					class: "primary",
					disabled: l.value
				}, "制作加密礼物", 8, py)
			], 8, gv)], 32),
			X("p", my, A(o.value), 1),
			s.value ? (J(), Y("a", {
				key: 0,
				href: s.value,
				download: "给小妍.xygift",
				class: "primary"
			}, "下载礼物", 8, hy)) : Q("v-if", !0)
		], 64));
	}
}),
// ../src/Balance.vue?vue&type=script&setup=true&lang.ts
_y = { class: "balance" }, e2 = ["aria-label"], t2 = ["aria-label", "innerHTML"], n2 = { class: "balance-caption" }, r2 = ["data-sky"], i2 = ["aria-label"], a2 = ["aria-label"], o2 = {
	key: 2,
	class: "secretStar",
	"aria-label": "摘星星",
	"data-a": "world:stars"
}, s2 = { class: "stats" }, c2 = ["data-a"], l2 = ["innerHTML"],
// ../src/Balance.vue
u2 = /*@__PURE__*/ rc({
	__name: "Balance",
	props: {
		hidden: { type: Boolean },
		petName: {},
		periodLabel: {},
		net: {},
		caption: {},
		pose: {},
		night: { type: Boolean },
		icons: {},
		stats: {},
		occasion: {},
		weather: {},
		closed: { type: Boolean }
	},
	setup(e) {
		return (t, n) => (J(), Y("section", { class: he(["hero", {
			closed14: e.closed,
			party14: e.occasion
		}]) }, [
			X("div", _y, [
				X("div", null, [X("button", {
					class: "period15",
					"data-a": "balance15",
					"aria-label": e.periodLabel + "，切换日或月"
				}, A(e.periodLabel) + " ⇄ ", 9, e2), X("button", {
					"data-a": "hide",
					"aria-label": e.hidden ? "显示金额" : "隐藏金额",
					innerHTML: e.icons[e.hidden ? "eye-off" : "eye"]
				}, null, 8, t2)]),
				X("strong", { style: k({ fontSize: "clamp(17px," + Math.min(11, 64 / e.net.length) + "cqw,46px)" }) }, [n[0] ||= X("em", null, "¥", -1), Z(A(e.net), 1)], 4),
				X("small", n2, A(e.caption), 1)
			]),
			e.pose >= 0 && e.weather !== "sun" ? (J(), Y("div", {
				key: 0,
				class: "weather14",
				"data-sky": e.weather,
				"aria-hidden": "true"
			}, null, 8, r2)) : Q("v-if", !0),
			e.pose >= 0 ? (J(), Y("button", {
				key: 1,
				class: "kitty",
				"data-a": "letter",
				"aria-label": e.petName + " · 给小妍的信"
			}, [X("span", {
				class: "cat",
				role: "img",
				"aria-label": z(g_)[e.pose],
				style: k(z(__)(e.pose))
			}, null, 12, a2)], 8, i2)) : Q("v-if", !0),
			e.night && e.pose >= 0 ? (J(), Y("button", o2, " ✦ ")) : Q("v-if", !0),
			X("div", s2, [(J(!0), Y(K, null, U(e.stats, (t) => (J(), Y("button", {
				key: t.key,
				class: he(t.key),
				"data-a": "filter:" + t.key
			}, [X("span", null, [X("i", { innerHTML: e.icons[t.icon] }, null, 8, l2), Z(A(t.title), 1)]), X("b", null, A(t.value), 1)], 10, c2))), 128))])
		], 2));
	}
});
// ../src/main.ts
function d2(e, t) {
	let n = f_(hv, t);
	return n.mount(e), () => n.unmount();
}
function f2(e, t) {
	f_(gy, t).mount(e);
}
function p2(e, t) {
	let n = f_(u2, t);
	return n.mount(e), () => n.unmount();
}
export { p2 as mountBalance, f2 as mountMaker, d2 as mountWorld };
