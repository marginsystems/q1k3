
class entity_pickup_grenadelauncher_t extends entity_pickup_t {
	_init() {
		super._init();
		this._texture = 21;
		this._model = model_pickup_grenadelauncher;
	}

	_update() {
		this._yaw += 0.02;
		super._update();
	}

	_pickup() {
		audio_play(sfx_pickup);
		let idx = game_entity_player._weapons.findIndex(w => w instanceof weapon_grenadelauncher_t);
		if (idx > -1) {
			game_entity_player._weapons[idx]._ammo += 10;
			game_entity_player._weapon_index = idx;
		} else {
			game_entity_player._weapon_index = game_entity_player._weapons.push(new weapon_grenadelauncher_t) - 1;
		}
		if (typeof game_on_pickup === 'function') game_on_pickup('GRENADE LAUNCHER ACQUIRED', 75);
		this._kill();
	}
}
