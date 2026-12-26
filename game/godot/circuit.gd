extends Node3D

const HALF_ROAD := 8.0
const SAMPLE := 5.0
var path := Curve3D.new()
var length := 0.0
var ribbon := SurfaceTool.new()
var instances := {}

func build(points: Array) -> void:
	var coords := PackedVector3Array()
	for pair in points:
		coords.append(Vector3(pair[0], 0, pair[1]))
	path.bake_interval = 2.0
	for i in range(coords.size() + 1):
		var p := coords[i % coords.size()]
		var prev := coords[posmod(i - 1, coords.size())]
		var next := coords[(i + 1) % coords.size()]
		var tangent := ((p - prev).normalized() + (next - p).normalized()).normalized()
		# Short handles round the sampled line without cutting across the chicanes.
		var handle := minf(12.0, minf(p.distance_to(prev), p.distance_to(next)) / 3.0)
		path.add_point(p, -tangent * handle, tangent * handle)
	length = path.get_baked_length()
	_build_surface()
	_build_scenery()

func center(s: float) -> Vector3:
	return path.sample_baked(fposmod(s, length))

func heading(s: float) -> Vector3:
	return (center(s + 3.0) - center(s - 3.0)).normalized()

func right(s: float) -> Vector3:
	var f := heading(s)
	return Vector3(-f.z, 0, f.x)

func point(s: float, lane: float) -> Vector3:
	return center(s) + right(s) * lane

func bend(s: float) -> float:
	return heading(s - 8.0).cross(heading(s + 8.0)).y / 16.0

func _quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, tint: Color) -> void:
	for v in [a, b, c, a, c, d]:
		ribbon.set_color(tint)
		ribbon.add_vertex(v)

func _build_surface() -> void:
	ribbon.begin(Mesh.PRIMITIVE_TRIANGLES)
	var count := ceili(length / SAMPLE)
	for i in count:
		var s := length * i / count
		var t := length * (i + 1) / count
		var a := center(s)
		var b := center(t)
		var r := right(s)
		var q := right(t)
		_quad(a - r * 7.7, a + r * 7.7, b + q * 7.7, b - q * 7.7, Color("#45494d"))
		if i % 3 == 0 and (s < 90 or s > length-85):
			for slot: float in [-2.65,2.65]:
				var up := Vector3.UP * 0.025
				_quad(point(s,slot-1.05)+up,point(s,slot+1.05)+up,point(s+0.17,slot+1.05)+up,point(s+0.17,slot-1.05)+up, Color("#ece5d7"))
		for side: float in [-1, 1]:
			var v := r * side
			var w := q * side
			_quad(a + v * 7.7, a + v * 8, b + w * 8, b + w * 7.7, Color("#e0e5df"))
			var kerb := Color("#d94b39") if i % 2 == 0 else Color("#f5e7d0")
			_quad(a + v * 8, a + v * 9.15, b + w * 9.15, b + w * 8, kerb)
			_quad(a + v * 9.15, a + v * 13, b + w * 13, b + w * 9.15, Color("#548976"))
	for row in 2:
		for col in 16:
			var x := float(col) - 8
			var y := float(row) * 0.85
			var up := Vector3.UP * 0.035
			_quad(point(y,x)+up,point(y,x+1)+up,point(y+0.85,x+1)+up,point(y+0.85,x)+up,Color.WHITE if (col+row)%2 else Color("#222a32"))
	var paint := StandardMaterial3D.new()
	paint.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	paint.vertex_color_use_as_albedo = true
	paint.vertex_color_is_srgb = true
	paint.cull_mode = BaseMaterial3D.CULL_DISABLED
	ribbon.set_material(paint)
	var road := MeshInstance3D.new()
	road.mesh = ribbon.commit()
	add_child(road)
	var ground := MeshInstance3D.new()
	var field := PlaneMesh.new()
	field.size = Vector2(6000,6000)
	field.subdivide_width = 64
	field.subdivide_depth = 64
	ground.mesh = field
	ground.position.y = -0.5
	var grass := StandardMaterial3D.new()
	grass.albedo_color = Color("#729052")
	ground.material_override = grass
	add_child(ground)

# Batch repeated trackside objects by shape and material for mobile GPUs.
func _prop(key: String, at: Vector3, scale_to: Vector3, forward: Vector3) -> void:
	if not instances.has(key):
		instances[key] = []
	var basis := Basis.looking_at(forward, Vector3.UP).scaled_local(scale_to)
	instances[key].append(Transform3D(basis, at))

func _build_scenery() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = roundi(length)
	for i in ceili(length / 18):
		var s := i * 18.0
		var side := 1.0 if i % 2 else -1.0
		var forward := heading(s)
		var tree := point(s, side * rng.randf_range(35, 83))
		var h := rng.randf_range(5, 11)
		_prop("trunk", tree + Vector3.UP*h*0.18, Vector3(0.6,h*0.4,0.6), forward)
		_prop("tree", tree + Vector3.UP * h * 0.70, Vector3(h*0.82,h*0.82,h*0.85), forward)
		for edge: float in [-1,1]:
			_prop("rail", point(s, edge*16) + Vector3.UP*0.65, Vector3(0.45,1.25,18.3), forward)
		if i % 24 == 4:
			for tier in 4:
				_prop("stand",point(s,-23-tier*2.8)+Vector3.UP*(1+tier*0.8),Vector3(2.9,1.5+tier,30),forward)
				for seat in 10:
					var crowd := "crowd_red" if (seat+tier)%3==0 else "crowd_blue"
					_prop(crowd,point(s+seat*2.6-12,-23-tier*2.8)+Vector3.UP*(2.1+tier*1.3),Vector3(0.8,0.65,1.3),forward)
			_prop("roof",point(s,-28)+Vector3.UP*8,Vector3(15,0.55,32),forward)
			for offset: float in [-12, 12]:
				_prop("roof",point(s+offset,-33)+Vector3.UP*4,Vector3(0.38,8,0.38),forward)
	# A starting gantry and the pit garages make the finish line visible from a distance.
	var f := heading(0)
	for side: float in [-1,1]:
		_prop("roof",point(0,side*10.2)+Vector3.UP*3.5,Vector3(0.8,7,1),f)
	_prop("gantry", center(0)+Vector3.UP*7, Vector3(21,1.4,1.1), f)
	for col in 10:
		for row in 2:
			_prop("roof" if (row+col)%2 else "stand",point(-0.62,-2.25+col*0.5)+Vector3.UP*(6.75+row*0.5),Vector3(0.5,0.5,0.1),f)
	for i in 8:
		var s := float(i*12)
		_prop("garage",point(s,23)+Vector3.UP*2.0,Vector3(10,4,11.6),heading(s))
	var colors := {"tree":"#527350","trunk":"#75604a","rail":"#a7b2b0","stand":"#526376","crowd_red":"#af554c","crowd_blue":"#506580","roof":"#cdd2ce","gantry":"#343e46","garage":"#c0c7be"}
	for key in instances:
		var mesh: PrimitiveMesh = BoxMesh.new()
		if key == "tree":
			var canopy := SphereMesh.new()
			canopy.height = 1
			canopy.radius = 0.5
			canopy.radial_segments = 7
			canopy.rings = 3
			mesh = canopy
		var mat := StandardMaterial3D.new()
		mat.albedo_color = Color(colors[key])
		mesh.material = mat
		var batch := MultiMesh.new()
		batch.transform_format = MultiMesh.TRANSFORM_3D
		batch.mesh = mesh
		batch.instance_count = instances[key].size()
		for i in batch.instance_count:
			batch.set_instance_transform(i, instances[key][i])
		var group := MultiMeshInstance3D.new()
		group.multimesh = batch
		add_child(group)
