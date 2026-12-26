"""Rebuild the guide's original educational brake assembly with Blender in background mode."""
import math
from pathlib import Path

import bpy
from mathutils import Vector


def material(name, rgb, metal, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    for key, value in [("Base Color", (*rgb, 1)), ("Metallic", metal), ("Roughness", roughness)]:
        shader.inputs[key].default_value = value
    return mat


def arc(name, inner, outer, start, stop, z_low, z_high, mat):
    # Sweep a rectangular cross-section around the axle. Full rings share their seam.
    closed = stop - start == 360
    segments = max(4, math.ceil((stop - start) / 3))
    verts, faces = [], []
    for i in range(segments + (0 if closed else 1)):
        angle = math.radians(start + (stop - start) * i / segments)
        for radius, z in [(inner, z_low), (outer, z_low), (outer, z_high), (inner, z_high)]:
            verts.append((radius * math.cos(angle), radius * math.sin(angle), z))
    for i in range(segments):
        a, b = 4 * i, (4 * i + 4) % len(verts)
        for j in range(4):
            k = (j + 1) % 4
            faces.append((a+j, b+j, b+k, a+k))
    if not closed:
        faces.extend([(0,1,2,3), tuple(reversed(range(len(verts)-4, len(verts))))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = axle
    mesh.materials.append(mat)
    bevel = obj.modifiers.new("Edge radii", "BEVEL")
    bevel.width = 0.00065
    bevel.segments = 2
    obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def separate(obj, offset):
    obj.keyframe_insert(data_path="location", frame=1)
    obj.location += Vector(offset)
    obj.keyframe_insert(data_path="location", frame=49)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_end = 49
axle = bpy.data.objects.new("Axle orientation", None)
bpy.context.collection.objects.link(axle)
axle.rotation_euler.x = math.pi / 2
carbon = material("Carbon-carbon rotor", (.085,.092,.097), .13, .68)
pad = material("Graphite friction pads", (.040,.045,.048), .08, .76)
alloy = material("Illustrative teal caliper", (.035,.31,.30), .58, .32)
hub = material("Disc mounting bell", (.19,.19,.18), .76, .35)
arc("Brake disc", .094,.166, 0,360, -.015,.015, carbon)
arc("Mounting bell", .048,.095, 0,360, -.009,.009, hub)
for side in [-1,1]:
    inner_z, outer_z = sorted((side*.0155, side*.026))
    shoe = arc("Brake pad", .111,.161, -18,54, inner_z,outer_z, pad)
    separate(shoe, (0,0,side*.061))
    inner_z, outer_z = sorted((side*.027, side*.049))
    cheek = arc("Caliper housing", .111,.177, -23,59, inner_z,outer_z, alloy)
    separate(cheek, (.099,.032,0))
for angle in [-20,13,45]:
    bridge = arc("Caliper bridge", .169,.182, angle,angle+12, -.04,.04, alloy)
    separate(bridge, (.099,.032,0))
scene.frame_set(1)
out = Path(__file__).resolve().parents[1] / "models" / "guide-brake.glb"
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_apply=True,
                          export_animation_mode="SCENE", export_anim_scene_split_object=False,
                          export_nla_strips_merged_animation_name="Assembly spacing", export_frame_range=True)
