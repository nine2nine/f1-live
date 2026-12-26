extends Node3D

const Circuit = preload("res://circuit.gd")
const Car = preload("res://formula-car.glb")
const LAPS := 2
const COLOURS := ["#fc4539", "#2caff0", "#ffd35a", "#15c49b", "#a988ff"]
var track := Circuit.new()
var cam := Camera3D.new()
var cars: Array[Node3D] = []
var racers: Array[Dictionary] = []
var bridge: JavaScriptObject
var phase := "grid"
var countdown := 3.0
var elapsed := 0.0
var lap_started := 0.0
var completed := 0
var best_lap := 0.0
var hud_clock := 0.0
var position_in_race := 5
var steer := 0.0
var paused_race := false

func _ready() -> void:
	var tracks: Array = JSON.parse_string(FileAccess.get_file_as_string("res://circuits.json"))
	var selected: Dictionary = tracks[0]
	if OS.has_feature("web"):
		bridge = JavaScriptBridge.get_interface("racePad")
		if bridge:
			for item in tracks:
				if item.id == bridge.track:
					selected = item
	add_child(track)
	track.build(selected.points)
	_light_world()
	var patch := PlaneMesh.new()
	patch.size = Vector2(2.6,5.7)
	var shadow_shader := Shader.new()
	shadow_shader.code = "shader_type spatial; render_mode unshaded, depth_draw_never; void fragment(){ ALBEDO=vec3(0.027,0.033,0.039); ALPHA=0.56*(1.0-smoothstep(0.28,0.50,length(UV-vec2(0.5)))); }"
	var shade := ShaderMaterial.new()
	shade.shader = shadow_shader
	patch.material = shade
	var liveries: Array = []
	if bridge and bridge.liveries:
		liveries = JSON.parse_string(bridge.liveries)
	for i in COLOURS.size():
		var car := Node3D.new()
		var shadow := MeshInstance3D.new()
		shadow.mesh = patch
		shadow.position.y = -0.035
		car.add_child(shadow)
		var body: Node3D = Car.instantiate()
		body.rotate_y(PI / 2)
		car.add_child(body)
		var livery: Dictionary = liveries[i] if i < liveries.size() else {}
		for part in body.find_children("*", "MeshInstance3D", true, false):
			if livery.get("useModelPaint", false):
				continue
			if part.name == "number":
				part.visible = false
			if part.name in ["team","nose","halo","mirrors"] or (livery.is_empty() and part.name == "helmet"):
				var paint := StandardMaterial3D.new()
				paint.albedo_color = Color(livery.get(String(part.name), COLOURS[i]))
				paint.metallic = 0.26
				paint.roughness = 0.37
				part.material_override = paint
		add_child(car)
		cars.append(car)
		racers.append({"s":float(i*8-46), "lane":-2.65 if i%2 else 2.65, "speed":0.0})
	add_child(cam)
	cam.near = 0.3
	cam.far = 1600
	cam.fov = 61
	_place_cars()
	_update_hud()

func _light_world() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	var sky := ProceduralSkyMaterial.new()
	sky.sky_top_color = Color("#5289b7")
	sky.sky_horizon_color = Color("#cddfdf")
	sky.ground_horizon_color = Color("#bdcfc0")
	env.sky.sky_material = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#e1edff")
	env.ambient_light_energy = 0.78
	env.fog_enabled = true
	env.fog_density = 0.0011
	env.fog_sky_affect = 0.12
	env.fog_light_color = Color("#bed0cf")
	var world := WorldEnvironment.new()
	world.environment = env
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52,-35,0)
	sun.light_energy = 1.25
	add_child(sun)

func _physics_process(dt: float) -> void:
	if bridge:
		paused_race = bridge.paused
	if paused_race or phase == "finish":
		return
	if phase == "grid":
		countdown -= dt
		if countdown <= 0:
			phase = "racing"
		_update_hud_throttled(dt)
		return
	elapsed += dt
	var driver := racers[0]
	var input := Input.get_axis("ui_left","ui_right")
	var braking := Input.is_key_pressed(KEY_SPACE) or Input.is_action_pressed("ui_down")
	if bridge:
		input = bridge.steer
		braking = bridge.brake
	steer = move_toward(steer, input, 5.0*dt)
	var speed: float = driver.speed
	if braking:
		speed = move_toward(speed, 0, dt * 37)
	else:
		speed = move_toward(speed, 86, dt * lerpf(13.0, 4.0, speed / 86.0))
	var lane: float = driver.lane
	var drift := clampf(track.bend(driver.s) * speed * speed * 0.31, -20, 20)
	lane += dt * (steer * minf(speed * 0.55, 14) + drift)
	if absf(lane) > Circuit.HALF_ROAD - 0.85:
		speed = move_toward(speed, minf(speed, 27), dt * 34)
	driver.lane = clampf(lane,-12.2,12.2)
	driver.speed = speed
	var last_distance: float = driver.s
	driver.s += speed * dt
	for i in range(1,racers.size()):
		_drive_rival(i,dt)
		var rival := racers[i]
		if absf(driver.s-rival.s)<4.7 and absf(driver.lane-rival.lane)<1.8:
			# Side contact nudges the cars apart; a car directly ahead checks your speed.
			var side := 1.0 if driver.lane >= rival.lane else -1.0
			driver.lane = clampf(driver.lane + side*4*dt,-12.2,12.2)
			if driver.s < rival.s:
				driver.speed = minf(driver.speed, maxf(14,rival.speed-2))
	position_in_race = 1
	for i in range(1,racers.size()):
		if racers[i].s > driver.s:
			position_in_race += 1
	if driver.s >= (completed + 1) * track.length:
		var crossing: float = elapsed - dt * (driver.s - (completed+1)*track.length) / maxf(0.001,driver.s-last_distance)
		var lap_time: float = crossing-lap_started
		best_lap = lap_time if best_lap == 0 else minf(best_lap,lap_time)
		completed += 1
		lap_started = crossing
		if completed == LAPS:
			elapsed = crossing
			phase = "finish"
		_update_hud()
	_place_cars()
	_update_hud_throttled(dt)

func _drive_rival(i: int, dt: float) -> void:
	var r := racers[i]
	var s: float = r.s
	var corner := maxf(absf(track.bend(s+14)),absf(track.bend(s+42)))
	var target := clampf(sqrt(24.0 / maxf(corner,0.001)), 25+i, 72+i*1.6)
	r.speed = move_toward(r.speed,target,dt*(23.0 if r.speed>target else 8.6+i*0.25))
	var lane := sin(s/105.0+i*1.84)*2.5 + clampf(track.bend(s+18)*100,-2.5,2.5)
	for other in racers:
		var gap: float = other.s-s
		if gap>0 and gap<15 and absf(other.lane-r.lane)<2.6:
			lane = -3.8 if other.lane>=0 else 3.8
			break
	r.lane = move_toward(r.lane,lane,dt*4.1)
	r.s += r.speed*dt

func _place_cars() -> void:
	for i in racers.size():
		var r := racers[i]
		var car := cars[i]
		var f := track.heading(r.s)
		car.position = track.point(r.s,r.lane) + Vector3.UP*0.06
		car.look_at(car.position + f)
		if i==0:
			car.rotate_object_local(Vector3.UP,-steer*0.09)
	var driver := racers[0]
	var s: float = driver.s
	var distance: float = 8.5 + driver.speed*0.011
	var f := track.heading(s)
	cam.position = cars[0].position - f*distance + Vector3.UP*4.1
	cam.look_at(cars[0].position + f*19 + Vector3.UP*0.15)

func _update_hud_throttled(dt: float) -> void:
	hud_clock -= dt
	if hud_clock <= 0:
		hud_clock = 0.1
		_update_hud()

func _update_hud() -> void:
	if bridge:
		bridge.update(phase, maxi(1,ceili(countdown)), mini(completed+1,LAPS),position_in_race,roundi(racers[0].speed*3.6), elapsed,best_lap,absf(racers[0].lane)>7.15)
