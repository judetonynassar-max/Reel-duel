# one place as a wide picture from one spot: 150 by 88 degrees, straight ahead of where the guard faces there
import bpy,math
from lib import R,link
PLON,PLAT=75,44
def pano(eye,aim,px=10):
    """aim: 0 looks along +y, 90 to the left (port), 180 behind"""
    s=bpy.context.scene;s.render.resolution_x=int(2*PLON*px);s.render.resolution_y=int(2*PLAT*px)
    c=bpy.data.cameras.new('p');c.type='PANO';t=c if hasattr(c,'panorama_type') else c.cycles;t.panorama_type='EQUIRECTANGULAR';t.latitude_min,t.latitude_max=R(-PLAT),R(PLAT);t.longitude_min,t.longitude_max=R(-PLON),R(PLON);c.clip_start=.02;o=link(bpy.data.objects.new('p',c),None,eye,(90,0,aim));s.camera=o;return o
def region(b):
    """b: lon0, lon1, lat0, lat1"""
    r=bpy.context.scene.render;r.use_border=r.use_crop_to_border=True;r.border_min_x=(b[0]+PLON)/(2*PLON);r.border_max_x=(b[1]+PLON)/(2*PLON);r.border_min_y=(b[2]+PLAT)/(2*PLAT);r.border_max_y=(b[3]+PLAT)/(2*PLAT)
