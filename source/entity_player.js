
class entity_player_t extends entity_t {
	_init() {
		this.s = vec3(12,24,12);
		this.f = 10;
		this._speed = 3000;
		this._step_height = 17;
		this._can_jump = 0;
		this._can_shoot_at = 0;
		this._health = 100;
		this._has_key = 0;

		this._check_against = ENTITY_GROUP_ENEMY;

		this._weapons = [new weapon_shotgun_t];
		this._weapon_index = 0;

		// Map 1 needs some rotation of the starting look-at direction
		this._yaw += game_map_index * Math.PI;
		this._bob = 0;
		this._last_step_phase = 0;
		this._was_on_ground = 1;
		this._air_vy = 0;
		this._damage_kick = 0;

		game_entity_player = this;
		game_entities_friendly.push(this);
	}

	_update() {
		// Mouse look
		this._pitch = clamp(this._pitch + mouse_y * m.value * (mi.checked ? -0.00015 : 0.00015), -1.5, 1.5);
		this._yaw = (this._yaw + mouse_x * m.value * 0.00015) % (Math.PI*2);

		// Acceleration in movement direction
		this.a = vec3_mulf(
			vec3_rotate_y(
				vec3(
					keys[key_right] - keys[key_left],
					0,
					keys[key_up] - keys[key_down]
				),
				this._yaw
			),
			this._speed * (this._on_ground ? 1 : 0.3)
		);

		if (keys[key_jump] && this._on_ground && this._can_jump) {
			this.v.y = 400;
			this._on_ground = 0;
			this._can_jump = 0;
			audio_play_jump();
		}
		if (!keys[key_jump]) {
			this._can_jump = 1;
		}

		let prev_weapon = this._weapon_index;
		this._weapon_index = (
			this._weapon_index + keys[key_next] + this._weapons.length - keys[key_prev]
		) % this._weapons.length;
		if (this._weapon_index !== prev_weapon) {
			audio_play_weapon_switch();
		}

		let shoot_wait = this._can_shoot_at - game_time,
			weapon = this._weapons[this._weapon_index];

		// Shoot Weapon
		if (keys[key_action] && shoot_wait < 0) {
			this._can_shoot_at = game_time + weapon._reload;

			if (weapon._needs_ammo && weapon._ammo == 0) {
				audio_play(sfx_no_ammo);
			}
			else {
				weapon._shoot(this.p, this._yaw, this._pitch);
				game_spawn(entity_light_t, this.p, 10, 0xff)._die_at = game_time + 0.1;
			}
		}

		let move_len = vec3_length(this.a);
		this._bob += move_len * 0.0001;
		if (this._on_ground && move_len > 200) {
			let phase = Math.floor(this._bob / Math.PI);
			if (phase !== this._last_step_phase) {
				this._last_step_phase = phase;
				audio_play_footstep();
			}
		}

		if (!this._on_ground) {
			this._air_vy = Math.min(this._air_vy, this.v.y);
		}

		this.f = this._on_ground ? 10 : 2.5;
		let prev_ground = this._on_ground;
		this._update_physics();

		if (!prev_ground && this._on_ground && this._air_vy < -180) {
			audio_play_land(Math.min(1, Math.abs(this._air_vy) / 550));
			this._air_vy = 0;
		}
		if (this._on_ground) {
			this._air_vy = 0;
		}

		this._damage_kick = Math.max(0, this._damage_kick - game_tick * 4.5);

		r_camera.x = this.p.x;
		r_camera.z = this.p.z;

		// Smooth step up on stairs
		r_camera.y = this.p.y + 8 - clamp(game_time - this._stepped_up_at, 0, 0.1) * -160;

		r_camera_yaw = this._yaw;
		r_camera_pitch = clamp(this._pitch - this._damage_kick * 0.08, -1.5, 1.5);

		// Draw weapon at camera position at an offset and add the current
		// recoil (calculated from shoot_wait and weapon._reload) accounting
		// for the current view yaw/pitch
		r_draw(
			vec3_add(
				r_camera,
				vec3_rotate_yaw_pitch(
					vec3(
						0,
						-10 + Math.sin(this._bob)*0.3,
						12 + clamp(scale(shoot_wait, 0, weapon._reload, 5, 0), 0, 5)
					),
					this._yaw, this._pitch
				)
			),
			this._yaw + Math.PI/2, this._pitch,
			weapon._texture, weapon._model.f[0], weapon._model.f[0], 0,
			weapon._model.nv
		);

		let hp = Math.max(0, this._health | 0);
		h.textContent = hp;
		h.classList.toggle('q-blood', hp <= 25);
		h.classList.toggle('q-gold', hp > 25);
		a.textContent = weapon._needs_ammo ? weapon._ammo : '∞';
		if (typeof game_sync_hud === 'function') game_sync_hud(weapon);
	}

	_receive_damage(from, amount) {
		audio_play(sfx_hurt);
		this._damage_kick = Math.min(1.4, this._damage_kick + Math.max(0.35, amount / 30));
		if (typeof game_flash_fx === 'function') game_flash_fx('fx-dmg', 160);
		super._receive_damage(from, amount);
	}

	_kill() {
		super._kill();
		h.textContent = 0;
		h.classList.add('q-blood');
		h.classList.remove('q-gold');
		if (typeof game_on_player_death === 'function') {
			game_on_player_death();
		}
	}
}
