
let
game_tick = 0,
game_time = 0.016,
game_real_time_last = 0,
game_message_timeout = 0,
game_fx_timeout = 0,
game_hit_timeout = 0,

game_entities = [],
game_entities_enemies = [],
game_entities_friendly = [],
game_entity_player = null,
game_map_index = 0,
game_jump_to_next_level = 0,

game_state = 'title', // 'title' | 'playing' | 'paused' | 'dead' | 'victory'
game_score = 0,
game_pb = 0,
game_run_start_pb = 0,
game_pb_announced = 0,
game_kills = 0,
game_level_enemies = 0,
game_level_kills = 0,
game_run_time = 0,
game_level_time = 0,
game_score_reported = 0,
game_pause_from_title = 0,
game_had_pointer_lock = 0,

PB_STORAGE_KEY = 'q1k3_arcade_pb_v1',
GAME_LEVEL_NAMES = ['E1M1 · ENTRYWAY', 'E1M2 · CITADEL'],
GAME_LEVEL_SHORT = ['E1M1', 'E1M2'],

game_load_pb = () => {
	try {
		let v = parseInt(localStorage.getItem(PB_STORAGE_KEY) || '0', 10);
		game_pb = Number.isFinite(v) && v > 0 ? v : 0;
	} catch (e) { game_pb = 0; }
},

game_save_pb = (score) => {
	let s = Math.round(score);
	if (s > game_pb) {
		game_pb = s;
		try { localStorage.setItem(PB_STORAGE_KEY, String(game_pb)); } catch (e) {}
		return 1;
	}
	return 0;
},

game_format_time = (sec) => {
	let s = Math.max(0, Math.floor(sec));
	let m = Math.floor(s / 60);
	let r = s % 60;
	return m + ':' + (r < 10 ? '0' : '') + r;
},

game_report_score = () => {
	if (game_score > 0 && game_score > game_score_reported) {
		game_score_reported = game_score;
		try {
			if (window.OWA && typeof window.OWA.score === 'function') {
				window.OWA.score(Math.round(game_score), { unit: 'pts' });
			}
		} catch (e) {}
	}
},

game_add_score = (pts) => {
	if (!pts) return;
	game_score += pts;
	let rounded = Math.round(game_score);
	let el = document.getElementById('hud-score');
	if (el) el.textContent = String(rounded);
	if (rounded > game_pb) {
		game_save_pb(rounded);
		if (game_run_start_pb > 0 && !game_pb_announced) {
			game_pb_announced = 1;
			audio_play_pb_fanfare();
			game_flash_fx('fx-pick', 240);
			game_show_message('★ NEW PERSONAL BEST! ★', 1);
		}
	}
},

game_update_top_hud = () => {
	let lvl = document.getElementById('hud-level');
	let kl = document.getElementById('hud-kills');
	let sc = document.getElementById('hud-score');
	let tm = document.getElementById('hud-time');
	let bestWrap = document.getElementById('hud-best-wrap');
	let bestEl = document.getElementById('hud-best');
	if (lvl) lvl.textContent = GAME_LEVEL_SHORT[game_map_index] || 'E1M1';
	if (kl) kl.textContent = game_level_kills + '/' + game_level_enemies;
	if (sc) sc.textContent = String(Math.round(game_score));
	if (tm) tm.textContent = game_format_time(game_run_time);
	if (bestWrap && bestEl) {
		bestWrap.hidden = game_pb <= 0;
		bestEl.textContent = String(game_pb);
	}
},

game_sync_hud = (weapon) => {
	if (!game_entity_player) return;
	let wName = document.getElementById('hud-weapon');
	if (wName && weapon) {
		if (weapon instanceof weapon_grenadelauncher_t) wName.textContent = 'GRENADE';
		else if (weapon instanceof weapon_nailgun_t) wName.textContent = 'NAILGUN';
		else wName.textContent = 'SHOTGUN';
	}
	let hasNG = game_entity_player._weapons.some(w => w instanceof weapon_nailgun_t);
	let hasGL = game_entity_player._weapons.some(w => w instanceof weapon_grenadelauncher_t);
	let slots = [
		[document.getElementById('ws-0'), 1, weapon instanceof weapon_shotgun_t],
		[document.getElementById('ws-1'), hasNG, weapon instanceof weapon_nailgun_t],
		[document.getElementById('ws-2'), hasGL, weapon instanceof weapon_grenadelauncher_t],
	];
	for (let [el, owned, active] of slots) {
		if (!el) continue;
		el.classList.toggle('is-owned', !!owned);
		el.classList.toggle('is-active', !!active);
	}
	let keyEl = document.getElementById('hud-key');
	if (keyEl) keyEl.classList.toggle('is-on', !!game_entity_player._has_key);
},

game_flash_fx = (cls, ms = 140) => {
	let fx = document.getElementById('fx');
	if (!fx) return;
	fx.className = cls;
	clearTimeout(game_fx_timeout);
	game_fx_timeout = setTimeout(() => { fx.className = ''; }, ms);
},

game_on_enemy_hit = (enemy, killed) => {
	audio_play_hit_tick(killed ? 1 : 0);
	let xh = document.getElementById('xhair');
	if (xh) {
		xh.classList.add('is-hit');
		clearTimeout(game_hit_timeout);
		game_hit_timeout = setTimeout(() => xh.classList.remove('is-hit'), killed ? 150 : 95);
	}
},

game_on_enemy_kill = (enemy) => {
	game_kills++;
	game_level_kills++;
	let pts = 120;
	let name = 'ENEMY';
	if (enemy instanceof entity_enemy_hound_t) { pts = 100; name = 'HOUND'; }
	else if (enemy instanceof entity_enemy_grunt_t) { pts = 120; name = 'GRUNT'; }
	else if (enemy instanceof entity_enemy_zombie_t) { pts = 150; name = 'ZOMBIE'; }
	else if (enemy instanceof entity_enemy_enforcer_t) { pts = 200; name = 'ENFORCER'; }
	else if (enemy instanceof entity_enemy_ogre_t) { pts = 300; name = 'OGRE'; }
	game_add_score(pts);
	game_update_top_hud();
	if (pts >= 200) {
		game_show_message(name + ' SLAIN +' + pts);
	}
},

game_on_pickup = (label, pts = 25) => {
	game_flash_fx('fx-pick', 130);
	game_add_score(pts);
	if (label) game_show_message(label);
},

game_select_weapon = (slot) => {
	if (game_state !== 'playing' || !game_entity_player) return;
	let targetClass = slot === 0 ? weapon_shotgun_t : (slot === 1 ? weapon_nailgun_t : weapon_grenadelauncher_t);
	let idx = game_entity_player._weapons.findIndex(w => w instanceof targetClass);
	if (idx > -1 && idx !== game_entity_player._weapon_index) {
		game_entity_player._weapon_index = idx;
		audio_play_weapon_switch();
	}
},

game_set_hud_visible = (show) => {
	let top = document.getElementById('hud-top');
	let bar = document.getElementById('hud-bar');
	let xh = document.getElementById('xhair');
	if (top) top.classList.toggle('is-on', !!show);
	if (bar) bar.classList.toggle('is-on', !!show);
	if (xh) xh.classList.toggle('is-on', !!(show && game_settings.crosshair));
},

game_request_lock = () => {
	try {
		if (c && c.requestPointerLock) {
			let p = c.requestPointerLock();
			if (p && typeof p.catch === 'function') p.catch(() => {});
		}
	} catch (e) {}
},

game_release_lock = () => {
	try {
		if (document.pointerLockElement && document.exitPointerLock) {
			document.exitPointerLock();
		}
	} catch (e) {}
},

game_init = (map_index, reset_run = 0) => {
	ts.hidden = true;
	document.getElementById('pause-menu').hidden = true;
	document.getElementById('end-screen').hidden = true;

	if (reset_run) {
		game_score = 0;
		game_kills = 0;
		game_run_time = 0;
		game_score_reported = 0;
		game_run_start_pb = game_pb;
		game_pb_announced = 0;
	}

	game_entities = [];
	game_entities_enemies = [];
	game_entities_friendly = [];
	game_level_kills = 0;
	game_level_time = 0;
	game_jump_to_next_level = 0;
	game_real_time_last = 0;

	game_map_index = map_index;
	map_init(map_data[game_map_index]);
	game_level_enemies = game_entities.filter(e => e instanceof entity_enemy_t).length;

	game_state = 'playing';
	game_pause_from_title = 0;
	audio_ducked = 0;
	audio_sync_gains();
	input_clear();
	game_set_hud_visible(1);
	game_update_top_hud();
	if (game_entity_player) game_sync_hud(game_entity_player._weapons[0]);
	game_show_message(GAME_LEVEL_NAMES[game_map_index] || 'E1M1');
	game_request_lock();
},

game_pause = (from_title = 0) => {
	if (!from_title && game_state !== 'playing') return;
	game_pause_from_title = from_title ? 1 : 0;
	if (!from_title) game_state = 'paused';
	audio_ducked = 1;
	audio_sync_gains();
	input_clear();
	game_release_lock();
	let xh = document.getElementById('xhair');
	if (xh) xh.classList.remove('is-on');
	if (msg) msg.style.display = 'none';

	let menu = document.getElementById('pause-menu');
	let pTitle = document.getElementById('pause-title');
	let pSub = document.getElementById('pause-sub');
	let btnResume = document.getElementById('btn-resume');
	let btnRestart = document.getElementById('btn-restart');
	let btnHome = document.getElementById('btn-menu-home');

	if (pTitle) pTitle.textContent = from_title ? 'OPTIONS' : 'PAUSED';
	if (pSub) pSub.textContent = from_title ? 'Q1K3 · ARCADE EDITION' : (GAME_LEVEL_NAMES[game_map_index] || 'E1M1');
	if (btnResume) btnResume.textContent = from_title ? 'BACK' : 'RESUME';
	if (btnRestart) btnRestart.hidden = !!from_title;
	if (btnHome) btnHome.hidden = !!from_title;
	if (menu) menu.hidden = false;
},

game_resume = () => {
	document.getElementById('pause-menu').hidden = true;
	if (game_pause_from_title) {
		game_pause_from_title = 0;
		audio_ducked = 0;
		audio_sync_gains();
		return;
	}
	if (game_state !== 'paused') return;
	game_state = 'playing';
	game_real_time_last = 0;
	audio_ducked = 0;
	audio_sync_gains();
	input_clear();
	game_set_hud_visible(1);
	game_request_lock();
},

game_toggle_pause = () => {
	if (game_state === 'playing') game_pause(0);
	else if (game_state === 'paused') game_resume();
},

game_on_escape = () => {
	if (game_pause_from_title) {
		game_resume();
	} else if (game_state === 'playing') {
		game_pause(0);
	} else if (game_state === 'paused') {
		game_resume();
	}
},

game_on_restart_key = () => {
	if (game_state === 'dead') {
		game_init(game_map_index, 1);
		return 1;
	}
	if (game_state === 'victory') {
		game_init(0, 1);
		return 1;
	}
	if (game_state === 'paused') {
		game_init(game_map_index, 1);
		return 1;
	}
	return 0;
},

game_return_title = () => {
	game_release_lock();
	input_clear();
	game_state = 'title';
	game_pause_from_title = 0;
	audio_ducked = 0;
	audio_sync_gains();
	document.getElementById('pause-menu').hidden = true;
	document.getElementById('end-screen').hidden = true;
	ts.hidden = false;
	game_set_hud_visible(0);
	r_camera = vec3(0, 0, -64);
	r_camera_pitch = 0.16;
	r_camera_yaw = 0;
},

game_show_end_screen = (victory) => {
	game_release_lock();
	input_clear();
	game_set_hud_visible(0);
	audio_ducked = 1;
	audio_sync_gains();

	let scr = document.getElementById('end-screen');
	let title = document.getElementById('end-title');
	let sub = document.getElementById('end-sub');
	let pbBanner = document.getElementById('end-pb');
	let note = document.getElementById('end-note');
	let retry = document.getElementById('btn-end-retry');

	let finalScore = Math.round(game_score);
	let isNewPb = finalScore > 0 && finalScore > game_run_start_pb;
	if (isNewPb) {
		game_save_pb(finalScore);
		audio_play_pb_fanfare();
	}

	if (title) {
		title.textContent = victory ? 'CITADEL CLEARED' : 'YOU DIED';
		title.className = 'q-scrim-title ' + (victory ? 'q-gold' : 'q-blood');
	}
	if (sub) sub.textContent = victory ? 'CAMPAIGN COMPLETE' : (GAME_LEVEL_NAMES[game_map_index] || 'E1M1');
	if (pbBanner) pbBanner.hidden = !isNewPb;
	if (note) {
		if (isNewPb && game_run_start_pb > 0) {
			note.textContent = 'Congratulations! You beat your personal best of ' + game_run_start_pb.toLocaleString() + ' pts — saved to Open Web Arcade.';
		} else if (isNewPb) {
			note.textContent = 'Congratulations! New personal best set — saved to Open Web Arcade.';
		} else if (victory) {
			note.textContent = 'Both realms conquered. Final score submitted to Open Web Arcade.';
		} else if (finalScore > 0) {
			note.textContent = 'Run score submitted to Open Web Arcade. Press R to beat your ' + game_pb.toLocaleString() + ' pts best.';
		} else {
			note.textContent = 'Press R to jump right back into the fray.';
		}
	}
	if (retry) retry.textContent = victory ? 'PLAY AGAIN [R]' : 'RETRY LEVEL [R]';

	let sc = document.getElementById('end-score');
	let bs = document.getElementById('end-best');
	let kl = document.getElementById('end-kills');
	let tm = document.getElementById('end-time');
	if (sc) sc.textContent = String(finalScore);
	if (bs) bs.textContent = String(game_pb);
	if (kl) kl.textContent = victory ? String(game_kills) : (game_level_kills + '/' + game_level_enemies);
	if (tm) tm.textContent = game_format_time(game_run_time);
	if (scr) scr.hidden = false;
},

game_on_player_death = () => {
	game_state = 'dead';
	game_report_score();
	game_show_end_screen(0);
},

game_next_level = () => {
	game_jump_to_next_level = 1;
},

game_spawn = (type, pos, p1, p2) => {
	let entity = new (type)(pos, p1, p2);
	game_entities.push(entity);
	return entity;
},

game_show_message = (text, is_pb = 0) => {
	msg.textContent = text;
	msg.classList.toggle('is-pb', !!is_pb);
	msg.style.display = 'block';
	clearTimeout(game_message_timeout);
	game_message_timeout = setTimeout(() => { msg.style.display = 'none'; msg.classList.remove('is-pb'); }, is_pb ? 3000 : 2200);
},

title_show_message = (heading, sub = '') => {
	game_show_message(heading + (sub ? ' — ' + sub : ''));
},

game_step = (time_now) => {
	if (game_state === 'title') {
		r_prepare_frame(0.03, 0.02, 0.015);
		r_draw(
			vec3(0, 9, 0), 0, 0, 1,
			model_q.f[0], model_q.f[0], 0,
			model_q.nv
		);
		r_push_light(
			vec3(Math.sin(time_now*0.00033)*200, 100, -100),
			10, 255,192,32
		);
		r_push_light(
			vec3_rotate_y(vec3(0, 0, 100), time_now*0.00063),
			10, 32,64,255
		);
		r_push_light(
			vec3_rotate_y(vec3(100, 0, 0), time_now*0.00053),
			10, 196,128,255
		);
		r_end_frame();
		return;
	}

	let now_sec = time_now * 0.001;
	if (game_state === 'playing') {
		game_tick = Math.min((now_sec - (game_real_time_last || now_sec)), 0.05);
		game_real_time_last = now_sec;
		game_time += game_tick;
		game_run_time += game_tick;
		game_level_time += game_tick;
	} else {
		game_tick = 0;
		game_real_time_last = now_sec;
	}

	r_prepare_frame(0.08, 0.09, 0.14);

	if (game_state === 'playing') {
		let alive_entities = [];
		for (let entity of game_entities) {
			if (!entity._dead) {
				entity._update();
				alive_entities.push(entity);
			}
		}
		game_entities = alive_entities;
		game_update_top_hud();
	} else {
		// Frozen scene render behind pause / death / victory overlay
		if (game_state === 'victory') {
			r_camera_yaw = Math.sin(now_sec * 0.18) * 0.35;
		}
		for (let entity of game_entities) {
			if (!entity._dead && entity._model && entity !== game_entity_player) {
				entity._draw_model();
			}
			if (entity instanceof entity_torch_t || entity instanceof entity_light_t) {
				r_push_light(entity.p, entity._light || 8, 255, 192, 64);
			}
		}
	}

	map_draw();
	r_end_frame();

	mouse_x = mouse_y = 0;
	keys[key_next] = keys[key_prev] = 0;

	if (game_state === 'playing' && game_jump_to_next_level) {
		game_jump_to_next_level = 0;
		let hp_bonus = game_entity_player ? Math.max(0, Math.round(game_entity_player._health)) * 5 : 0;
		let speed_bonus = Math.max(0, Math.round((120 - game_level_time) * 10));
		game_add_score(500 + hp_bonus + speed_bonus);

		game_map_index++;
		if (game_map_index >= 2) {
			game_add_score(1000);
			game_report_score();
			game_state = 'victory';
			if (game_entity_player) game_entity_player._dead = 1;

			// Classic end-screen camera vista
			r_camera = vec3(1856, 784, 2272);
			r_camera_yaw = 0;
			r_camera_pitch = 0.5;
			game_show_end_screen(1);
		}
		else {
			game_report_score();
			game_init(game_map_index, 0);
		}
	}
};
