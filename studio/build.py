"""Noctiluca / 2026
Build with Blender 4.3.2: blender -b --factory-startup --python build.py
Run in plain Python + NumPy for just the point stream. No external assets.
After editing the four base meshes (positions and lumen, preserve point count):
blender -b Noctiluca.blend --python-exit-code 1 --python build.py -- --export
The export reads base vertices and object transforms, not point radius or optics.
Check the resulting shell.bin beside this script before replacing the web asset.

Authoring space has Y up / Z toward the viewer. Transform into Blender as
(X,-Z,Y). Parts of the membrane are carried on slightly offset currents.
All stochastic events use fixed independent seed streams.
"""
import pathlib
import sys
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
LAYERS = [(74500,'Tide'),(52000,'Fold'),(31000,'Veil'),(17500,'Spray')]
TAU = 2.0 * np.pi

def wave(p, scale, key, count=7):
    """Isotropic band-limited noise as a sum of noncommensurate plane waves."""
    rng = np.random.default_rng(key)
    f = np.zeros_like(p[0])
    for _ in range(count):
        v = rng.normal(size=3)
        v *= (scale*rng.uniform(.74,1.29) / np.linalg.norm(v))
        f += np.sin(v[0]*p[0]+v[1]*p[1]+v[2]*p[2]+rng.uniform(-np.pi,np.pi))
    return f * np.sqrt(2/count)

def membrane(index, n):
    rng = np.random.default_rng(30261+index)
    az, z = rng.uniform(0,TAU,n), rng.uniform(-1,1,n)
    xy = np.sqrt(1-z*z)
    x,y = xy*np.cos(az), xy*np.sin(az)
    direction = np.stack((x,y,z))
    # A slanting, sheared flow redirects the fabric around the sphere.
    k = [0,.39,-.43,.21][index]
    h = .79*y - .44*x + .42*z
    a = .36*h+.14*np.sin(h*4)+.08*k
    u,v = np.cos(a)*x - np.sin(a)*z, np.sin(a)*x + np.cos(a)*z
    p = np.stack((u, .81*y-.42*u+.35*v, v-.18*y))
    p += np.stack([wave(p,3.9, i+36) for i in range(3)])*.082
    # Offset layers share their principal shape but each folds differently.
    tide = np.tanh(.85*wave(direction,4.3,8))
    flow = wave(p,6,27)
    crest = wave(p,10,42)
    filament = wave(p,14,176)
    wisp = wave(p,23,771)
    phase = (flow*.57+crest*.29+filament*.23)+k
    breadth = [.094,.079,.046,.058][index]
    r = [.961,1.014,1.060,.996][index] + tide*.061
    r += breadth*(np.tanh(phase*1.76)+.28*np.tanh(crest+wisp*.22+k))
    r += [.025,.017,.012,.028][index]*np.sin(phase*3+.45*wisp)
    r += .005*wave(p,41,17) + .0025*wave(p,78,16)
    # The outer layer sheds grains irregularly; maintain crisp edges elsewhere.
    cloud = .5+.5*np.tanh(1.43*wave(p,5,399))
    sigma = [.003,.0023,.0019,.031][index] + cloud**3*[.020,.016,.007,.044][index]
    r += rng.normal(size=n)*sigma
    # Soft compression preserves occasional outliers without radial clipping.
    r = np.where(r>1.17,1.17+.057*np.tanh((r-1.17)/.057),r)
    energy = rng.lognormal(-.105,.48,n)*(.85+.26*np.tanh(crest*.67+flow*.49+filament*.21))
    energy *= [1.12,1.04,.86,.76][index] * (1.04-.13*cloud)
    return np.column_stack(((direction*r).T,np.clip(energy,.10,1.95)))

def write_points(parts):
    points = np.concatenate(parts)
    if points.shape != (sum(n for n,_ in LAYERS), 4):
        raise ValueError('Expected 175000 points over four mesh layers.')
    if not np.all(np.isfinite(points)) or np.abs(points[:,:3]).max() >= 1.9999:
        raise ValueError('Coordinates must be finite and within the fixed point range.')
    points[:,3] = np.clip(points[:,3], .1, 1.95)
    # Shuffle so a reduced point budget still samples each membrane uniformly.
    np.random.default_rng(198906).shuffle(points)
    np.rint(points*16384).astype('<i2').tofile(HERE/'shell.bin')
    print('count',len(points),'radial extent',np.linalg.norm(points[:,:3],axis=1).max(),'mean light',points[:,3].mean())

def create_points():
    parts = [membrane(i, n) for i,(n,_) in enumerate(LAYERS)]
    # Store exact multiples of the web precision in the editable source.
    parts = [np.rint(p*16384)/16384 for p in parts]
    write_points(parts)
    return parts

def export_edited():
    import bpy
    parts = []
    for _,name in LAYERS:
        obj = bpy.data.objects[name]
        mesh = obj.data
        xyz = np.empty(len(mesh.vertices)*3, 'f')
        lumen = np.empty(len(mesh.vertices), 'f')
        mesh.vertices.foreach_get('co',xyz)
        mesh.attributes['lumen'].data.foreach_get('value',lumen)
        transform = np.asarray(obj.matrix_world)
        coords = xyz.reshape((-1,3)) @ transform[:3,:3].T + transform[:3,3]
        x,y,z = coords.T
        parts.append(np.column_stack((x,z,-y,lumen)))
    write_points(parts)

def build_scene(parts):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'Noctiluca • Long Distance'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.preview_samples = 8
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 0
    scene.render.resolution_x = scene.render.resolution_y = 1280
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('Interstellar black')
    scene.world.color = (0.0004,0.0005,0.0009)

    def node(tree, name, x, y, label=''):
        n=tree.nodes.new(name)
        n.location=(x,y)
        if label:
            n.label=label
        return n

    def wire(tree, value, port):
        if isinstance(value, bpy.types.NodeSocket):
            tree.links.new(value, port)
        else:
            port.default_value=value

    # The rim follows the eye in 3D. Disconnect the rim node to see raw energies.
    mat = bpy.data.materials.new('Cold Light • view dependent')
    mat.use_nodes = True
    mat.diffuse_color = (.69,.77,.97,1)
    t=mat.node_tree
    t.nodes.clear()
    def calc(op, a, b, x, y):
        m=node(t,'ShaderNodeMath',x,y)
        m.operation=op
        wire(t,a,m.inputs[0])
        if b is not None:
            wire(t,b,m.inputs[1])
        return m.outputs[0]
    src=node(t,'ShaderNodeNewGeometry',-1530,340)
    radial=node(t,'ShaderNodeVectorMath',-1300,600,'From centre')
    radial.operation='NORMALIZE'
    wire(t,src.outputs['Position'],radial.inputs[0])
    angle=node(t,'ShaderNodeVectorMath',-1060,400,'Silhouette')
    angle.operation='DOT_PRODUCT'
    wire(t,radial.outputs[0],angle.inputs[0])
    wire(t,src.outputs['Incoming'],angle.inputs[1])
    a=calc('ABSOLUTE',angle.outputs[1],None,-860,350)
    b=calc('SUBTRACT',1,a,-660,350)
    c=calc('POWER',b,2.25,-460,350)
    d=calc('ADD',c,.025,-260,350)
    attr=node(t,'ShaderNodeAttribute',-250,-20,'Grain energy')
    attr.attribute_name='lumen'
    energy=calc('MULTIPLY',d,attr.outputs['Fac'],-50,350)
    gain=calc('MULTIPLY',energy,4.5,150,350)
    emitter=node(t,'ShaderNodeEmission',360,350,'Ice')
    emitter.inputs['Color'].default_value=(.71,.80,1.,1.)
    wire(t,gain,emitter.inputs['Strength'])
    out=node(t,'ShaderNodeOutputMaterial',620,350)
    wire(t,emitter.outputs[0],out.inputs['Surface'])

    graph=bpy.data.node_groups.new('Noctiluca • point optics','GeometryNodeTree')
    graph.interface.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    scale=graph.interface.new_socket(name='Radius', in_out='INPUT', socket_type='NodeSocketFloat')
    scale.default_value=.00185
    scale.min_value=.0001
    scale.max_value=.01
    graph.interface.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    inputs=node(graph,'NodeGroupInput',-680,240)
    size=node(graph,'GeometryNodeInputNamedAttribute',-680,-80,'Grain size')
    size.data_type='FLOAT'
    size.inputs['Name'].default_value='lumen'
    curve=node(graph,'ShaderNodeMath',-450,-90)
    curve.operation='POWER'
    curve.inputs[1].default_value=.35
    wire(graph,size.outputs['Attribute'],curve.inputs[0])
    product=node(graph,'ShaderNodeMath',-230,70)
    product.operation='MULTIPLY'
    wire(graph,inputs.outputs['Radius'],product.inputs[0])
    wire(graph,curve.outputs[0],product.inputs[1])
    cloud=node(graph,'GeometryNodeMeshToPoints',0,240,'Dust')
    cloud.mode='VERTICES'
    wire(graph,inputs.outputs['Geometry'],cloud.inputs['Mesh'])
    wire(graph,product.outputs[0],cloud.inputs['Radius'])
    assign=node(graph,'GeometryNodeSetMaterial',230,240,'Luminance')
    assign.inputs['Material'].default_value=mat
    wire(graph,cloud.outputs['Points'],assign.inputs['Geometry'])
    result=node(graph,'NodeGroupOutput',450,240)
    wire(graph,assign.outputs['Geometry'],result.inputs['Geometry'])

    col=bpy.data.collections.new('Membranes')
    scene.collection.children.link(col)
    for i,(part,(_,title)) in enumerate(zip(parts,LAYERS)):
        mesh=bpy.data.meshes.new(title)
        coords=part[:,[0,2,1]].copy()
        coords[:,1]*=-1
        mesh.vertices.add(len(part))
        mesh.vertices.foreach_set('co',coords.ravel().astype('f'))
        mesh.attributes.new('lumen',type='FLOAT',domain='POINT')
        mesh.attributes['lumen'].data.foreach_set('value',part[:,3].astype('f'))
        mesh.materials.append(mat)
        mesh.update()
        layer=bpy.data.objects.new(title, mesh)
        col.objects.link(layer)
        mod=layer.modifiers.new('Dust optics','NODES')
        mod.node_group=graph
        mod[scale.identifier]=[.00185,.00174,.00162,.00129][i]
        layer['Role']=['Body','Secondary membrane','Outer luminous film','Scattered particles'][i]

    bpy.ops.object.camera_add(location=(0,-6,0), rotation=(np.pi/2,0,0))
    cam=bpy.context.object
    cam.name='Portrait • orthographic'
    cam.data.type='ORTHO'
    cam.data.ortho_scale=2.79
    cam.data.passepartout_alpha=1
    scene.camera=cam
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=None

    scene.use_nodes=True
    comp=scene.node_tree
    comp.nodes.clear()
    layers=node(comp,'CompositorNodeRLayers',-360,20)
    halo=node(comp,'CompositorNodeGlare',0,20,'Diffusion')
    halo.glare_type='FOG_GLOW'
    halo.quality='HIGH'
    halo.threshold=1.
    halo.size=7
    halo.mix=-.65
    wire(comp,layers.outputs['Image'],halo.inputs[0])
    final=node(comp,'CompositorNodeComposite',240,20)
    wire(comp,halo.outputs['Image'],final.inputs['Image'])

    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.overlay.show_overlays=False
            v.region_3d.view_perspective='CAMERA'
            v.shading.type='SOLID'
            v.shading.light='FLAT'
            v.shading.background_type='WORLD'
    guide=bpy.data.texts.new('About Noctiluca')
    guide.write('Long Distance   /   Noctiluca\n\n'
                'Four particle layers. Adjust Radius in each Geometry Nodes modifier.\n'
                'The lumen vertex attribute sets both light and size.\n'
                'Switch to Rendered or press F12 for the camera-dependent silhouette and diffusion.\n'
                'The companion build.py regenerates both the Blender and WebGL point data.\n'
                'The camera looks along +Y. Export (X,Z,-Y) for the web.\n')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Noctiluca.blend'), compress=True)

if __name__ == '__main__' and '--export' in sys.argv:
    export_edited()
elif __name__ == '__main__':
    parts = create_points()
    try:
        import bpy
    except ImportError:
        pass
    else:
        build_scene(parts)
