extends Node2D
# Web host handles accessible menus, shaped type, simulation and gestures.
# This independent camera renders the national relief, selection, freight and boat traffic.
var host
var terrain: ImageTexture
var places: ImageTexture
var regions := []
var scene := {}
var revision := -1
var clock := 0.0
var sent_ready := false
var change := true
const CITIES := [Vector2(1828,877),Vector2(2254,1250),Vector2(2260,579),Vector2(1303,723),Vector2(1590,1122)]
const FLOATS := [[6,1690,1595,93],[7,2012,1554,76],[8,1348,1650,65]]
const GRID := [12,8,61,53,26]

func unpack_webp(buf: PackedByteArray) -> ImageTexture:
 var img = Image.new()
 if img.load_webp_from_buffer(buf) != OK:
  return null
 img.generate_mipmaps()
 return ImageTexture.create_from_image(img)

func _ready():
 texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
 var raw
 if OS.has_feature("web"):
  host = JavaScriptBridge.get_interface("window")
  terrain = unpack_webp(JavaScriptBridge.js_buffer_to_packed_byte_array(host.atlasTerrain))
  places = unpack_webp(JavaScriptBridge.js_buffer_to_packed_byte_array(host.atlasPlaces))
  raw = JSON.parse_string(host.atlasRegions)
 else:
  var dir = ProjectSettings.globalize_path("res://").path_join("../docs/")
  terrain = unpack_webp(FileAccess.get_file_as_bytes(dir+"art/map.webp"))
  places = unpack_webp(FileAccess.get_file_as_bytes(dir+"art/places.webp"))
  raw = JSON.parse_string(FileAccess.get_file_as_string(dir+"atlas.json"))
  scene = {"x":683,"y":384,"z":0.42,"w":1366,"h":768,"active":12,"hover":-1,"routes":[],"overlay":[],"still":false,"season":0}
 for d in raw.regions:
  var shapes = []
  for path in d.p:
   var points = PackedVector2Array()
   for p in path:
    var v = Vector2(p[0],p[1])
    if points.is_empty() or v != points[-1]:
     points.append(v)
   if points.size() < 4:
    continue
   # GeoJSON coastlines can touch themselves after simplification.
   # Border rendering remains available if a ring cannot be triangulated.
   var ring = points.slice(0,-1)
   shapes.append([points,ring,not Geometry2D.triangulate_polygon(ring).is_empty()])
  regions.append(shapes)
 queue_redraw()

func _process(delta):
 if host and host.atlasRevision != revision:
  revision = host.atlasRevision
  scene = JSON.parse_string(host.atlasCamera)
  change = true
 if scene.is_empty():
  return
 # Keep polling the bridge, but only spend GPU time on visible motion or a new view.
 var animate = not scene.still and not (host and host.atlasPaused)
 var redraw = change or animate or not sent_ready
 if RenderingServer.render_loop_enabled != redraw:
  RenderingServer.render_loop_enabled = redraw
 if redraw:
  if animate:clock += minf(delta,0.1)
  queue_redraw()
  change = false
 if not sent_ready and host and terrain and places:
  sent_ready = true
  RenderingServer.frame_post_draw.connect(func(): host.atlasLive=true,CONNECT_ONE_SHOT)

func highlight(i, tone, line, thickness):
 if i<0:return
 for p in regions[i]:
  if p[2]:draw_colored_polygon(p[1],tone)
  if thickness>0:draw_polyline(p[0],line,thickness,true)

func freight(i,j,sz,t):
 var a=CITIES[i]
 var b=CITIES[j]
 var ctrl=(a+b)*.5+(b-a).orthogonal()*.2
 var line=PackedVector2Array()
 for k in range(61):
  var u=k/60.0
  line.append(a.bezier_interpolate(ctrl,ctrl,b,u))
 draw_polyline(line,Color("173b3b"),5.5/sz,true)
 for k in range(0,59,3):
  draw_polyline(line.slice(k,k+3),Color("ffe6a5"),2.5/sz,true)
 var spot=a.bezier_interpolate(ctrl,ctrl,b,fmod(t*.13+i*.23,1))
 draw_circle(spot,6/sz,Color("173b3b"))
 draw_circle(spot,4/sz,Color("ffdda0"))

func sprite(idx, center, size):
 var src=Rect2(240*(idx%3)+3,240*floori(idx/3.0)+2,234,237)
 var dest=Rect2(center-Vector2.ONE*size*.5,Vector2.ONE*size)
 draw_texture_rect_region(places,Rect2(dest.position+Vector2(2,5),dest.size),src,Color(0.09,0.12,0.11,.36))
 draw_texture_rect_region(places,dest,src)

func _draw():
 if scene.is_empty() or not terrain or not places:return
 var z=scene.z
 var scale_factor=get_viewport_rect().size/Vector2(scene.w,scene.h)
 var origin=Vector2(scene.x,scene.y)-Vector2(1800,900)*z
 draw_set_transform(origin*scale_factor,0,Vector2.ONE*z*scale_factor)
 var t=clock if not scene.still else 0.0
 var light=[Color.WHITE,Color(.84,.96,1),Color(.98,1,.99),Color(1,.95,.82),Color(.96,.96,.98),Color(.96,1,.93)][int(scene.season)]
 # Stretch only the distant periphery to cover extra-wide or portrait displays.
 var xs=[-6000.0,-1150.0,-150.0,390.0,3210.0,3750.0,4750.0,9600.0]
 var ys=[-3800.0,-400.0,2200.0,5600.0]
 var us=[0.0,40.0,230.0,590.0,3410.0,3770.0,3960.0,4000.0]
 var vs=[0.0,100.0,2700.0,2800.0]
 for a in range(xs.size()-1):
  for b in range(3):
   var frame=Rect2(xs[a],ys[b],xs[a+1]-xs[a]+0.25,ys[b+1]-ys[b]+0.25)
   var patch=Rect2(us[a],vs[b],us[a+1]-us[a],vs[b+1]-vs[b])
   draw_texture_rect_region(terrain,frame,patch,light)
 for shade in scene.overlay:
  highlight(int(shade[0]),Color(shade[1]),Color("fff9cd"),1.6/z)
 highlight(int(scene.hover),Color("ffefb657"),Color("fff3c4"),1.8/z)
 highlight(int(scene.active),Color("ffd45d70"),Color("613e26"),5/z)
 highlight(int(scene.active),Color("ffd45d14"),Color("ffdb78"),2.75/z)
 for i in range(scene.routes.size()):freight(i,int(scene.routes[i]),z,t)
 for v in FLOATS:
  var center=Vector2(v[1]+sin(t*.16+v[0])*24,v[2]+sin(t*1.7)*2)
  sprite(v[0],center,v[3]*clampf(.54/z,.6,1.45))
 # Winter fog; in monsoon, rain over the delta.
 if int(scene.season)==1 and not scene.still:
  for j in range(160):
   var loc=Vector2(1100+fmod(j*401+t*51,1450),160+fmod(j*599+t*390,1220))
   draw_line(loc,loc+Vector2(3,14),Color(1,1,1,.38),1.2/z,true)
 if int(scene.season)==4:
  draw_rect(Rect2(-6000,-3800,15600,9400),Color(.97,.97,.89,.13))
