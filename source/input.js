
// Layout-neutral keyboard + mouse input for Q1K3 Arcade Edition.
// Adds direct weapon hotkeys (1-3), pause (P/Esc), quick retry (R), mute (M),
// safe key clearing on blur/pause, and drag-look fallback if pointer lock is unavailable.

let keymap = {
		W: 1, p: 1, // Key[W] or ArrowU[p]
		A: 2, e: 2, // Key[A] or ArrowL[e]ft
		S: 3, o: 3, // Key[S] or ArrowD[o]wn
		D: 4, i: 4, // Key[D] or ArrowR[i]ght
		Q: 5,       // Key[Q]
		E: 6,       // Key[E]
		c: 9,       // KeySpa[c]e
	},
	keys = [
		0,
		0,0,0,0,
		0,0
	],
	key_up = 1,
	key_down = 3,
	key_left = 2,
	key_right = 4,
	key_prev = 5,
	key_next = 6,
	key_action = 7, // ev.button = 0
	key_jump = 9,   // ev.button = 2
	mouse_x = 0,
	mouse_y = 0,
	mouse_drag_fallback = 0,
	last_wheel_event = 0,

input_clear = () => {
	for (let i = 0; i < keys.length; i++) keys[i] = 0;
	keys[key_action] = 0;
	keys[key_jump] = 0;
	mouse_x = mouse_y = 0;
	mouse_drag_fallback = 0;
};

document.onkeydown = (ev) => {
	if (ev.code === 'KeyM') {
		ev.preventDefault();
		if (typeof game_toggle_mute === 'function') game_toggle_mute();
		return;
	}
	if (ev.code === 'KeyP') {
		ev.preventDefault();
		if (typeof game_toggle_pause === 'function') game_toggle_pause();
		return;
	}
	if (ev.code === 'Escape') {
		if (typeof game_on_escape === 'function') game_on_escape();
		return;
	}
	if (ev.code === 'KeyR') {
		if (typeof game_on_restart_key === 'function' && game_on_restart_key()) {
			ev.preventDefault();
			return;
		}
	}
	if (ev.code === 'Digit1' || ev.code === 'Digit2' || ev.code === 'Digit3') {
		if (typeof game_select_weapon === 'function') {
			game_select_weapon(parseInt(ev.code[5], 10) - 1);
		}
		return;
	}

	let k = keymap[ev.code[6] || ev.code[3]];
	if (k) {
		ev.preventDefault();
		keys[k] = 1;
	}
};

document.onkeyup = (ev) => {
	let k = keymap[ev.code[6] || ev.code[3]];
	if (k) {
		ev.preventDefault();
		keys[k] = 0;
	}
};

document.onwheel = (ev) => {
	if (typeof game_state !== 'undefined' && game_state !== 'playing') return;
	if (game_time - last_wheel_event > 0.1) {
		keys[key_prev + (ev.deltaY > 1 ? 1 : 0)] = 1;
		last_wheel_event = game_time;
	}
};

c.onmousemove = (ev) => {
	if (typeof game_state !== 'undefined' && game_state !== 'playing') return;
	if (document.pointerLockElement === c || mouse_drag_fallback) {
		mouse_x += ev.movementX;
		mouse_y += ev.movementY;
	}
};

c.onmousedown = (ev) => {
	if (typeof game_state !== 'undefined' && game_state !== 'playing') return;
	ev.preventDefault();
	if (audio_ctx && audio_ctx.state === 'suspended') audio_ctx.resume().catch(() => {});
	if (document.pointerLockElement !== c) {
		try {
			let p = c.requestPointerLock && c.requestPointerLock();
			if (p && typeof p.catch === 'function') p.catch(() => {});
		} catch (e) {}
		mouse_drag_fallback = 1;
	}
	keys[key_action + ev.button] = 1;
};

window.addEventListener('mouseup', (ev) => {
	keys[key_action + ev.button] = 0;
	mouse_drag_fallback = 0;
});

c.addEventListener('contextmenu', (ev) => ev.preventDefault());
window.addEventListener('blur', input_clear);
