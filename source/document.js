// Build the full-viewport Q1K3 stage, carved Quake HUD, and borderless in-game overlays.
// Keeps core element IDs (c, g, h, a, msg, ts, m, mi, f) compatible with original Q1K3 scripts.
document.body.innerHTML =
	'<div id="g">' +
		'<canvas id="c" width="320" height="180"></canvas>' +
		'<div id="fx" aria-hidden="true"></div>' +
		'<div id="xhair" aria-hidden="true">' +
			'<i class="xh-t"></i><i class="xh-b"></i><i class="xh-l"></i><i class="xh-r"></i><i class="xh-c"></i>' +
		'</div>' +

		'<div id="hud-top">' +
			'<div class="hud-meta">' +
				'<span class="m-map" id="hud-level">E1M1</span>' +
				'<div><span>KILLS</span><b id="hud-kills">0/0</b></div>' +
				'<div class="m-score"><span>SCORE</span><b id="hud-score">0</b></div>' +
				'<div id="hud-best-wrap" hidden><span>BEST</span><b id="hud-best">0</b></div>' +
				'<div><span>TIME</span><b id="hud-time">0:00</b></div>' +
			'</div>' +
			'<div class="hud-btns">' +
				'<button type="button" class="hud-ghost-btn" id="btn-mute">SFX ON</button>' +
				'<button type="button" class="hud-ghost-btn" id="btn-pause">ESC · MENU</button>' +
			'</div>' +
		'</div>' +

		'<div id="msg" role="status" aria-live="polite"></div>' +

		'<div id="hud-bar">' +
			'<div class="hud-readout">' +
				'<span class="hud-readout-lbl">' +
					'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z"/></svg>' +
					'HEALTH' +
				'</span>' +
				'<span class="hud-num q-gold" id="h">100</span>' +
			'</div>' +
			'<div class="hud-weapons">' +
				'<span class="wslot is-owned is-active" id="ws-0">1·SG</span>' +
				'<span class="wslot" id="ws-1">2·NG</span>' +
				'<span class="wslot" id="ws-2">3·GL</span>' +
				'<span class="key-badge" id="hud-key">' +
					'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3a4 4 0 1 0 3.46 6H11v2h2V9h2V7H8.46A4 4 0 0 0 5 3zm0 2.2A1.8 1.8 0 1 1 5 8.8 1.8 1.8 0 0 1 5 5.2z"/></svg>' +
					'KEY' +
				'</span>' +
			'</div>' +
			'<div class="hud-readout is-right">' +
				'<span class="hud-readout-lbl">' +
					'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2h3l1 3v9H3V5zm6 0h3l1 3v9H9V5z"/></svg>' +
					'AMMO' +
				'</span>' +
				'<span class="hud-num q-gold" id="a">&infin;</span>' +
				'<span class="hud-sub" id="hud-weapon">SHOTGUN</span>' +
			'</div>' +
		'</div>' +

		'<div id="ts">' +
			'<h1 class="title-logo q-gold">Q1K3</h1>' +
			'<div class="q-menu-list">' +
				'<button type="button" class="q-menu-item is-primary" id="btn-start">PLAY E1M1 · ENTRYWAY</button>' +
				'<button type="button" class="q-menu-item" id="btn-start-m2">PLAY E1M2 · CITADEL</button>' +
				'<button type="button" class="q-menu-item" id="btn-title-settings">OPTIONS</button>' +
			'</div>' +
			'<div class="title-hint">WASD Move · Mouse Aim · LMB Fire · Space/RMB Jump · 1-3/Q/E Weapons · Esc Pause · M Mute</div>' +
			'<div class="title-credit">Original by Dominic Szablewski (MIT) · Music by Andy L&ouml;sch · Arcade Edition Dec 2026</div>' +
		'</div>' +

		'<div class="q-scrim" id="pause-menu" hidden>' +
			'<h2 class="q-scrim-title q-gold" id="pause-title">PAUSED</h2>' +
			'<div class="q-scrim-sub" id="pause-sub">E1M1 · ENTRYWAY</div>' +
			'<div class="q-opts">' +
				'<div class="q-opt-row">' +
					'<span>Mouse Speed</span>' +
					'<div class="q-opt-ctrl"><input id="m" type="range" value="10" min="1" max="50"><output id="m-out">10</output></div>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Invert Y</span>' +
					'<button type="button" class="q-inline-btn" id="btn-invert">OFF</button>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Resolution</span>' +
					'<div class="q-seg" id="res-seg">' +
						'<button type="button" class="q-inline-btn is-on" data-res="180">Retro</button>' +
						'<button type="button" class="q-inline-btn" data-res="270">Classic</button>' +
						'<button type="button" class="q-inline-btn" data-res="450">Sharp</button>' +
					'</div>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Crosshair</span>' +
					'<button type="button" class="q-inline-btn is-on" id="btn-xhair">ON</button>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Music</span>' +
					'<button type="button" class="q-inline-btn is-on" id="btn-music">ON</button>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Sound FX</span>' +
					'<button type="button" class="q-inline-btn is-on" id="btn-sfx">ON</button>' +
				'</div>' +
				'<div class="q-opt-row">' +
					'<span>Fullscreen</span>' +
					'<button type="button" class="q-inline-btn" id="btn-fs">TOGGLE</button>' +
				'</div>' +
			'</div>' +
			'<div class="q-menu-list">' +
				'<button type="button" class="q-menu-item is-primary" id="btn-resume">RESUME</button>' +
				'<button type="button" class="q-menu-item" id="btn-restart">RESTART LEVEL</button>' +
				'<button type="button" class="q-menu-item" id="btn-menu-home">MAIN MENU</button>' +
			'</div>' +
		'</div>' +

		'<div class="q-scrim" id="end-screen" hidden>' +
			'<h2 class="q-scrim-title q-blood" id="end-title">YOU DIED</h2>' +
			'<div class="q-scrim-sub" id="end-sub">E1M1 · ENTRYWAY</div>' +
			'<div class="q-pb-banner" id="end-pb" hidden>&#9733; NEW PERSONAL BEST! &#9733;</div>' +
			'<p class="q-end-note" id="end-note"></p>' +
			'<div class="q-end-stats">' +
				'<div class="q-end-stat"><span>SCORE</span><b id="end-score">0</b></div>' +
				'<div class="q-end-stat"><span>BEST</span><b id="end-best">0</b></div>' +
				'<div class="q-end-stat"><span>KILLS</span><b id="end-kills">0/0</b></div>' +
				'<div class="q-end-stat"><span>TIME</span><b id="end-time">0:00</b></div>' +
			'</div>' +
			'<div class="q-menu-list">' +
				'<button type="button" class="q-menu-item is-primary" id="btn-end-retry">RETRY LEVEL [R]</button>' +
				'<button type="button" class="q-menu-item" id="btn-end-title">MAIN MENU</button>' +
			'</div>' +
		'</div>' +

		'<input type="checkbox" id="mi" class="sr-only-legacy" tabindex="-1" aria-hidden="true">' +
		'<input type="button" id="f" class="sr-only-legacy" tabindex="-1" aria-hidden="true">' +
	'</div>';
