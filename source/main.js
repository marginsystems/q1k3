
let
map_data,
model_data,

// Particles
model_explosion,
model_blood,
model_gib,
model_gib_pieces = [],

// Enemies
model_grunt,
model_enforcer,
model_ogre,
model_zombie,
model_hound,

// Map Objects
model_barrel,
model_torch,

// Weapon view models
model_shotgun,
model_nailgun,
model_grenadelauncher,

// Pickups
model_pickup_nailgun,
model_pickup_grenadelauncher,
model_pickup_box,
model_pickup_grenades,
model_pickup_key,
model_door,

// Projectiles
model_grenade,
model_plasma, // aka. nail

// Sounds
sfx_enemy_hit,
sfx_enemy_gib,
sfx_enemy_hound_attack,

sfx_no_ammo,
sfx_hurt,
sfx_pickup,

sfx_plasma_shoot,

sfx_shotgun_shoot,
sfx_shotgun_reload,

sfx_nailgun_shoot,
sfx_nailgun_hit,

sfx_grenade_shoot,
sfx_grenade_bounce,
sfx_grenade_explode,

audio_assets_ready = 0,
music_started = 0,

SETTINGS_KEY = 'q1k3_arcade_settings_v1',
game_settings = {
	mouseSpeed: 10,
	invertY: false,
	resolution: 180,
	crosshair: true,
	music: true,
	sfx: true,
},

settings_load = () => {
	try {
		let raw = localStorage.getItem(SETTINGS_KEY);
		if (raw) {
			let parsed = JSON.parse(raw);
			if (parsed && typeof parsed === 'object') {
				if (typeof parsed.mouseSpeed === 'number') game_settings.mouseSpeed = Math.max(1, Math.min(50, Math.round(parsed.mouseSpeed)));
				if (typeof parsed.invertY === 'boolean') game_settings.invertY = parsed.invertY;
				if (parsed.resolution === 180 || parsed.resolution === 270 || parsed.resolution === 450) game_settings.resolution = parsed.resolution;
				if (typeof parsed.crosshair === 'boolean') game_settings.crosshair = parsed.crosshair;
				if (typeof parsed.music === 'boolean') game_settings.music = parsed.music;
				if (typeof parsed.sfx === 'boolean') game_settings.sfx = parsed.sfx;
			}
		}
	} catch (e) {}
},

settings_save = () => {
	try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(game_settings)); } catch (e) {}
},

settings_apply_ui = () => {
	m.value = String(game_settings.mouseSpeed);
	let mOut = document.getElementById('m-out');
	if (mOut) mOut.textContent = String(game_settings.mouseSpeed);
	mi.checked = !!game_settings.invertY;

	let invBtn = document.getElementById('btn-invert');
	if (invBtn) {
		invBtn.textContent = game_settings.invertY ? 'ON' : 'OFF';
		invBtn.classList.toggle('is-on', !!game_settings.invertY);
	}
	let xhBtn = document.getElementById('btn-xhair');
	if (xhBtn) {
		xhBtn.textContent = game_settings.crosshair ? 'ON' : 'OFF';
		xhBtn.classList.toggle('is-on', !!game_settings.crosshair);
	}
	let musBtn = document.getElementById('btn-music');
	if (musBtn) {
		musBtn.textContent = game_settings.music ? 'ON' : 'OFF';
		musBtn.classList.toggle('is-on', !!game_settings.music);
	}
	let sfxBtn = document.getElementById('btn-sfx');
	if (sfxBtn) {
		sfxBtn.textContent = game_settings.sfx ? 'ON' : 'OFF';
		sfxBtn.classList.toggle('is-on', !!game_settings.sfx);
	}
	document.querySelectorAll('#res-seg button').forEach(b => {
		b.classList.toggle('is-on', parseInt(b.dataset.res, 10) === game_settings.resolution);
	});

	audio_music_enabled = game_settings.music ? 1 : 0;
	audio_sfx_enabled = game_settings.sfx ? 1 : 0;
	audio_sync_gains();

	let muteBtn = document.getElementById('btn-mute');
	if (muteBtn) {
		let silenced = audio_muted || (!audio_music_enabled && !audio_sfx_enabled);
		muteBtn.textContent = silenced ? 'MUTED' : 'SFX ON';
		muteBtn.classList.toggle('is-muted', !!silenced);
	}

	let xh = document.getElementById('xhair');
	if (xh && game_state === 'playing') {
		xh.classList.toggle('is-on', !!game_settings.crosshair);
	}

	if (typeof r_resize === 'function' && gl) {
		r_resize(game_settings.resolution);
	}
},

game_toggle_mute = () => {
	audio_muted = audio_muted ? 0 : 1;
	settings_apply_ui();
	if (game_state === 'playing') {
		game_show_message(audio_muted ? 'AUDIO MUTED' : 'AUDIO ENABLED');
	}
},

ensure_audio_ready = () => {
	audio_init();
	if (!audio_assets_ready) {
		audio_assets_ready = 1;
		// Generate Sonant-X sound effects
		sfx_enemy_hit = audio_create_sound(135, [8,0,0,1,148,1,3,5,0,0,139,1,0,2653,0,2193,255,2,639,119,2,23,0,0,0,0,0,0,0]);
		sfx_enemy_gib = audio_create_sound(140, [7,0,0,1,148,1,7,5,0,1,139,1,0,4611,789,15986,195,2,849,119,3,60,0,0,0,1,10,176,1]);
		sfx_enemy_hound_attack = audio_create_sound(132, [8,0,0,1,192,1,8,0,0,1,120,1,0,5614,0,20400,192,1,329,252,1,55,0,0,1,1,8,192,3]);

		sfx_no_ammo = audio_create_sound(120, [8,0,0,0,96,1,8,0,0,0,0,0,255,0,0,1075,232,1,2132,255,0,0,0,0,0,0,0,0,0]);
		sfx_hurt = audio_create_sound(135, [7,3,140,1,232,3,8,0,9,1,139,3,0,4611,1403,34215,256,4,1316,255,0,0,0,1,0,1,7,255,0]);
		sfx_pickup = audio_create_sound(140, [7,0,0,1,187,3,8,0,0,1,204,3,0,4298,927,1403,255,0,0,0,3,35,0,0,0,0,0,0,0]);

		sfx_plasma_shoot = audio_create_sound(135, [8,0,0,1,147,1,6,0,0,1,159,1,0,197,1234,21759,232,2,2902,255,2,53,0,0,0,0,0,0,0]);

		sfx_shotgun_shoot = audio_create_sound(135, [7,3,0,1,255,1,6,0,0,1,255,1,112,548,1979,11601,255,2,2902,176,2,77,0,0,1,0,10,255,1]);
		sfx_shotgun_reload = audio_create_sound(125, [9,0,0,1,131,1,0,0,0,0,0,3,255,137,22,1776,255,2,4498,176,2,36,2,84,0,0,3,96,0]);

		sfx_nailgun_shoot = audio_create_sound(130, [7,0,0,1,132,1,8,4,0,1,132,2,162,0,0,8339,232,2,2844,195,2,40,0,0,0,0,0,0,0]);
		sfx_nailgun_hit = audio_create_sound(135, [8,0,0,1,148,1,0,0,0,0,0,1,255,0,0,2193,128,2,6982,119,2,23,0,0,0,0,0,0,0]);

		sfx_grenade_shoot = audio_create_sound(127, [8,0,0,1,171,1,9,3,0,1,84,3,96,2653,0,13163,159,2,3206,255,2,64,0,0,0,1,9,226,0]);
		sfx_grenade_bounce = audio_create_sound(168, [7,0,124,0,128,0,8,5,127,0,128,0,125,88,0,2193,125,1,1238,240,1,91,3,47,0,0,0,0,0]);
		sfx_grenade_explode = audio_create_sound(135, [8,0,0,1,195,1,6,0,0,1,127,1,255,197,1234,21759,232,2,1052,255,4,73,3,25,1,0,10,227,1]);
	}
	if (!music_started) {
		music_started = 1;
		// Build soundtrack off the first click frame so playback starts smoothly without hitching
		setTimeout(() => {
			if (!audio_ctx) return;
			let song = audio_create_song(...music_data);
			audio_play(song, 1.35, 1, 0);
		}, 30);
	}
},

bind_arcade_ui = () => {
	const startLevel = (idx) => {
		ensure_audio_ready();
		audio_play_menu_click();
		game_init(idx, 1);
	};

	document.getElementById('btn-start').addEventListener('click', () => startLevel(0));
	document.getElementById('btn-start-m2').addEventListener('click', () => startLevel(1));
	document.getElementById('btn-title-settings').addEventListener('click', () => {
		ensure_audio_ready();
		audio_play_menu_click();
		game_pause(1);
	});

	document.getElementById('btn-pause').addEventListener('click', (ev) => {
		ev.stopPropagation();
		audio_play_menu_click();
		game_pause(0);
	});
	document.getElementById('btn-mute').addEventListener('click', (ev) => {
		ev.stopPropagation();
		game_toggle_mute();
	});

	document.getElementById('btn-resume').addEventListener('click', () => {
		audio_play_menu_click();
		game_resume();
	});
	document.getElementById('btn-restart').addEventListener('click', () => {
		audio_play_menu_click();
		game_init(game_map_index, 1);
	});
	document.getElementById('btn-menu-home').addEventListener('click', () => {
		audio_play_menu_click();
		game_return_title();
	});

	document.getElementById('btn-end-retry').addEventListener('click', () => {
		audio_play_menu_click();
		game_init(game_state === 'victory' ? 0 : game_map_index, 1);
	});
	document.getElementById('btn-end-title').addEventListener('click', () => {
		audio_play_menu_click();
		game_return_title();
	});

	m.addEventListener('input', () => {
		game_settings.mouseSpeed = parseInt(m.value, 10) || 10;
		settings_save();
		settings_apply_ui();
	});
	document.getElementById('btn-invert').addEventListener('click', () => {
		audio_play_menu_click();
		game_settings.invertY = !game_settings.invertY;
		settings_save();
		settings_apply_ui();
	});
	document.getElementById('btn-xhair').addEventListener('click', () => {
		audio_play_menu_click();
		game_settings.crosshair = !game_settings.crosshair;
		settings_save();
		settings_apply_ui();
	});
	document.getElementById('btn-music').addEventListener('click', () => {
		audio_play_menu_click();
		game_settings.music = !game_settings.music;
		if (game_settings.music) audio_muted = 0;
		settings_save();
		settings_apply_ui();
	});
	document.getElementById('btn-sfx').addEventListener('click', () => {
		game_settings.sfx = !game_settings.sfx;
		if (game_settings.sfx) audio_muted = 0;
		settings_save();
		settings_apply_ui();
		audio_play_menu_click();
	});
	document.getElementById('btn-fs').addEventListener('click', () => {
		audio_play_menu_click();
		try {
			if (document.fullscreenElement) {
				document.exitFullscreen().catch(() => {});
			} else if (g.requestFullscreen) {
				g.requestFullscreen().catch(() => {});
			}
		} catch (e) {}
	});
	document.querySelectorAll('#res-seg button').forEach(btn => {
		btn.addEventListener('click', () => {
			audio_play_menu_click();
			game_settings.resolution = parseInt(btn.dataset.res, 10) || 180;
			settings_save();
			settings_apply_ui();
		});
	});

	// Clicking directly on the spinning 3D Q canvas on title screen starts E1M1
	c.addEventListener('click', () => {
		if (game_state === 'title' && !game_pause_from_title) {
			startLevel(0);
		}
	});

	// Auto-pause whenever Pointer Lock is exited (e.g. pressing Esc) so enemies never ambush a paused player
	document.addEventListener('pointerlockchange', () => {
		let locked = document.pointerLockElement === c;
		if (locked) {
			game_had_pointer_lock = 1;
		} else if (game_had_pointer_lock && game_state === 'playing') {
			game_had_pointer_lock = 0;
			game_pause(0);
		}
	});

	window.addEventListener('resize', () => {
		if (typeof r_resize === 'function' && gl) {
			r_resize(game_settings.resolution);
		}
	});
},

run_loop = (time_now) => {
	game_step(time_now);
	requestAnimationFrame(run_loop);
},

game_load = async () => {
	settings_load();
	if (typeof game_load_pb === 'function') game_load_pb();
	r_init();
	settings_apply_ui();

	// Create textures
	ttt(texture_data).map(r_create_texture);

	// Load map & model containers
	map_data = await map_load_container('build/l.bin');
	model_data = await model_load_container('build/m.bin');

	// Create models. Many models share the same geometry just with different
	// sizes and textures.
	// 0: generic blob
	// 1: humanoid
	// 2: barrel
	// 3: q logo
	// 4: hound
	// 5: box
	// 6: nailgun
	// 7: torch

	model_q = model_init(model_data[3]);

	model_explosion = model_init(model_data[0], 0.1,0.1,0.1);
	model_blood = model_init(model_data[0], 0.1,0.2,0.1);
	model_gib = model_init(model_data[0], 0.3,0.6,0.3);

	model_grunt = model_init(model_data[1], 2.5,2.2,2.5);
	model_enforcer = model_init(model_data[1], 3,2.7,3);
	model_zombie = model_init(model_data[1], 1.5,2,1.5);
	model_ogre = model_init(model_data[1], 4,3,4);
	model_hound = model_init(model_data[4],2.5,2.5,2.5);

	model_barrel = model_init(model_data[2], 2, 2, 2);
	model_torch = model_init(model_data[7], 0.6,1,0.6);

	model_pickup_nailgun = model_init(model_data[6], 1, 1, 1);
	model_pickup_grenadelauncher = model_init(model_data[2], 1, 0.5, 0.5);
	model_pickup_box = model_init(model_data[5], 0.7, 0.7, 0.7);
	model_pickup_grenades = model_init(model_data[5], 0.5, 1, 0.5);
	model_pickup_key = model_init(model_data[5], 0.1, 0.7, 0.1);

	model_door = model_init(model_data[5], 5, 5, 0.5);

	model_shotgun = model_init(model_data[2], 1,0.2,0.2);
	model_grenadelauncher = model_init(model_data[2], 0.7,0.4,0.4);
	model_nailgun = model_init(model_data[6], 0.7,0.7,0.7);

	model_grenade = model_init(model_data[2], 0.3,0.3,0.3);
	model_nail = model_init(model_data[2], 0.5,0.1,0.1);

	// Take some parts from the grunt model and build individual giblet models
	for (let i = 0; i < 204; i+=34) {
		let m = model_init(model_data[1], 2,1,2);
		m.f[0] += i;
		m.nv = 34;
		model_gib_pieces.push(m);
	}

	r_submit_buffer();
	bind_arcade_ui();
	requestAnimationFrame(run_loop);
};

game_load();
