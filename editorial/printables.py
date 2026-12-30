"""Create the four printable, write-in walking pad sheets and their previews.

Run in a Python environment with ReportLab and pypdf. FontTools can also
be installed in a separate system python3. Poppler pdftoppm renders previews.
On macOS the sips utility converts the supplied WebP artwork to JPEG.
"""
from pathlib import Path
import os
import subprocess
import tempfile
import sys
from reportlab.lib.colors import HexColor as colour
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
OUT=DIST/'downloads'
W,H=A4
L=40
R=W-L
MID=W/2
INK='#520d2a'
BERRY='#bd1048'
TEXT='#48232e'
MUTED='#684451'
PINK='#ffd4d4'
HAIR='#cea5a4'
DARKRULE='#a88386'
BG='#fff3ec'
F='Fraunces'; B='SansBold'; S='Sans'
URL='https://www.walkingpadcalculator.com/'
OUT.mkdir(parents=True,exist_ok=True)

def fonts(tmp):
    try:
        import fontTools
        python=sys.executable
    except ImportError:
        python=os.environ.get('FONTTOOLS_PYTHON','/usr/bin/python3')
    for f,file in ((F,'Fraunces_700Bold'),(S,'DMSans_400Regular'),(B,'DMSans_700Bold')):
        target=tmp/(f+'.ttf')
        subprocess.run([python,'-c',
            'from fontTools.ttLib import TTFont;import sys;f=TTFont(sys.argv[1]);f.flavor=None;f.save(sys.argv[2])',
            str(DIST/(file+'.woff')),str(target)],check=True)
        pdfmetrics.registerFont(TTFont(f,str(target)))

def width(t,f,size):
    return pdfmetrics.stringWidth(t,f,size)

def text(x,y,t,size=12,font=S,col=TEXT,maxw=None,align='left'):
    n=width(t,font,size)
    if maxw is not None:
        assert n<=maxw+.1,(t,n,maxw)
    if align=='right': x-=n
    if align=='centre': x-=n/2
    assert x>=20 and x+n<=W-20,(x,y,t,n)
    c.setFillColor(colour(col));c.setFont(font,size)
    c.drawString(x,H-y,t)

def wrap(x,y,t,w,size=12,leading=16,font=S,col=TEXT,bottom=None):
    lines=['']
    for word in t.split():
        test=(lines[-1]+' '+word).lstrip()
        if width(test,font,size)>w: lines.append(word)
        else: lines[-1]=test
    for i,ln in enumerate(lines):
        text(x,y+i*leading,ln,size,font,col,w)
    last=y+(len(lines)-1)*leading
    assert bottom is None or last<=bottom, (t,last,bottom)
    return last

def line(x,y,x2,y2,col=HAIR,weight=.7):
    c.setLineWidth(weight);c.setStrokeColor(colour(col))
    c.line(x,H-y,x2,H-y2)

def band(x,y,w,h,col):
    c.setFillColor(colour(col))
    c.rect(x,H-y-h,w,h,stroke=0,fill=1)

def wave(y):
    p=c.beginPath();p.moveTo(L,H-y)
    for i in range(8):
        v=(R-L)/8;a=L+v*i;d=3 if i%2==0 else -3
        p.curveTo(a+.31*v,H-y+d,a+.71*v,H-y-d*1.8,a+v,H-y)
    c.setStrokeColor(colour('#ea8e9c'));c.setLineWidth(1.65)
    c.drawPath(p,stroke=1,fill=0)

def trainer():
    # The site’s trainer logo, redrawn as native PDF paths.
    c.saveState();c.translate(L, H-27);c.scale(.515,-.515)
    c.setLineCap(1);c.setLineJoin(1);c.setLineWidth(3);c.setStrokeColor(colour(BERRY))
    c.saveState();c.translate(48,39);c.rotate(-8);c.translate(-48,-39)
    p=c.beginPath();p.moveTo(4,48);p.curveTo(4,45,5,43,10,42)
    p.curveTo(24,42,30,39,39,29);p.lineTo(54,9);p.curveTo(56,6,58,7,60,10)
    p.lineTo(62,16);p.curveTo(68,20,72,19,76,13);p.curveTo(77,11,79,12,81,15)
    p.lineTo(86,37);p.curveTo(87,40,85,42,82,43);p.lineTo(45,56)
    p.curveTo(32,61,20,61,8,56);p.curveTo(5,55,4,52,4,48);p.close()
    p.moveTo(5,48);p.curveTo(17,54,29,54,41,50);p.lineTo(84,35)
    p.moveTo(66,41);p.curveTo(66,35,73,29,82,24)
    p.moveTo(54,14);p.curveTo(64,22,73,23,79,16)
    c.drawPath(p,stroke=1)
    for a,b,j,k in [(47,17,57,21),(43,22,54,26),(39,27,49,31),(35,32,45,36),(30,37,37,40)]:
        c.line(a,b,j,k)
    c.restoreState()
    for a,b,j,k in [(7,29,21,28),(15,14,26,20),(28,7,32,13),(73,56,86,50),(81,63,89,60)]:
        c.line(a,b,j,k)
    c.restoreState()

def picture(i,x,y,size):
    # Use the supplied picture sheet unchanged, showing just one quadrant
    # through a square PDF clipping window.
    c.saveState();p=c.beginPath()
    p.rect(x,H-y-size,size,size);c.clipPath(p,stroke=0)
    c.drawImage(str(art),x-(i%2)*size,H-y-(2-i//2)*size,2*size,2*size)
    c.restoreState()

def field(label,x,y,w,h=22,draw_line=True):
    # All fields print empty ruled areas on paper and take plain text in a PDF reader.
    num=len(fields)+1;key='entry_%02d'%num
    for a,b,d,e in fields:
        assert x+w<=a+.1 or x>=a+d-.1 or y<=b-e+.1 or y-h>=b-.1,(label,x,y,w,h,a,b,d,e)
    assert x>=L-.1 and x+w<R+.1 and y<790
    fields.append((x,y,w,h))
    c.acroForm.textfield(name=key,tooltip=label,fontName='Helvetica',fontSize=11,
        x=x+.5,y=H-y+1.5,width=w-1,height=h-2,maxlen=max(4,int(w/6.2)),
        fillColor=colour('#ffffff'),textColor=colour(INK),borderWidth=0,
        borderColor=colour('#ffffff'),annotationFlags='print')
    if draw_line:line(x,y,x+w,y,DARKRULE)

def label_field(x,y,w,label):
    text(x,y,label,10.6,B,INK,w)
    field(label,x,y+29,w,24)

def start(slug,title,kicker):
    global c,fields,file
    file=OUT/(slug+'.pdf')
    fields=[]
    c=Canvas(str(file),pagesize=A4,pageCompression=1,invariant=True)
    c.setTitle(title);c.setAuthor('Walking Pad Calculator')
    c.setSubject('An A4 sheet to print or fill in on screen')
    c.setCreator('Walking Pad Calculator')
    trainer();text(L+52,42,'Walking Pad',15.5,F,INK);text(L+52,56,'Calculator',15.5,F,INK)
    text(R,49,kicker,11,B,BERRY,align='right')
    line(L,73,R,73)
    wave(783)
    text(L,808,'walkingpadcalculator.com',11.4,B,INK)
    text(R,808,'Print a copy or type in the spaces',10.2,S,MUTED,align='right')
    c.linkURL(URL,(L,H-812,L+145,H-796),relative=0,thickness=0)

def end():
    c.showPage();c.save()
    reader=PdfReader(file)
    assert len(reader.pages)==1
    page=reader.pages[0]
    assert len(reader.get_fields())==len(fields)
    widgets=[item.get_object() for item in page['/Annots'] if item.get_object()['/Subtype']=='/Widget']
    assert len(widgets)==len(fields)
    assert all('/N' in wid['/AP'] and wid['/V']=='' for wid in widgets)
    assert 'walkingpadcalculator.com' in page.extract_text()
    assert reader.metadata.author == 'Walking Pad Calculator'
    print(file.name,len(fields),'fields',file.stat().st_size,'bytes')
    subprocess.run(['pdftoppm','-singlefile','-scale-to-x','450','-scale-to-y','-1',
                    '-jpeg','-jpegopt','quality=87,optimize=y',str(file),str(file.with_suffix(''))],check=True)

def first_week():
    start('first-week','Your first week with a walking pad','Getting started')
    picture(0,R-130,81,135)
    text(L,123,'Your first week',38,F,INK,378)
    text(L,163,'with a walking pad',38,F,INK,385)
    y=wrap(L,193,'Try three little walks over the week. Leave a day or two between them if you like. You can repeat the one you enjoy.',365,12,16)
    assert y<=228
    tasks=[
        ('A walk for one song','Pick a familiar tune and try the pad at a pace that suits you. When the song finishes, see how you feel about a second one.','The song I’d play again'),
        ('A walk with company','Ask a mate if they fancy a ten-minute catch-up on the phone. You could walk indoors while they take the long way home.','A time that worked for us'),
        ('A walk in front of the telly','Choose a programme with a natural pause. Try the first quiz round or the first dish in a cookery show, then settle in for the rest.','The bit I’d walk through again')]
    for i,(title,words,prompt) in enumerate(tasks):
        y=249+129*i
        line(L,y,R,y)
        c.setFillColor(colour(PINK));c.circle(L+18,H-y-34,18,fill=1,stroke=0)
        text(L+18,y+41,str(i+1),20,F,INK,align='centre')
        text(L+51,y+33,title,20.5,F,INK,450)
        wrap(L+51,y+55,words,R-L-52,11.8,15.5,bottom=y+76)
        x=L+51
        text(x,y+103,prompt,10.8,B,BERRY)
        field(prompt,x+width(prompt,B,10.8)+10,y+106,R-x-width(prompt,B,10.8)-10,23)
    band(L,639,R-L,40,BG)
    text(L+12,665,'Next week, I’ll make time for…',17.6,F,INK)
    label_field(L,707,302,'What I’d like to do again')
    label_field(L+326,707,R-L-326,'When I could fit it in')
    end()

def weekly_planner():
    start('weekly-planner','A week of walks','Weekly planner')
    picture(1,R-116,82,117)
    text(L,131,'A week of walks',39.5,F,INK,390)
    text(L,171,'Week beginning',11.5,B,INK)
    field('Week beginning',L+102,175,196,26)
    text(L,221,'Pencil in the walks that appeal to you. Fill in the minutes afterwards.',12.5,S,TEXT,510)
    a,b,d=L+75,L+299,L+377
    band(L,247,R-L,38,PINK)
    for x,name in [(L+9,'Day'),(a+9,'When and what I fancy'),(b+9,'Minutes'),(d+9,'How it went')]:
        text(x,271,name,11.3,B,INK)
    days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
    for i,day in enumerate(days):
        y=285+48*i
        text(L+7,y+29,day,10.6,B,INK,68)
        field(day+' plans',a+4,y+36,b-a-8,26,False)
        field(day+' minutes walked',b+5,y+36,d-b-10,26,False)
        field(day+' notes',d+5,y+36,R-d-10,26,False)
        line(L,y+48,R,y+48)
    for x in (a,b,d):line(x,285,x,621)
    text(L,659,'One for next week',19,F,INK)
    text(b-5,658,'Total minutes',11,B,INK)
    field('Total minutes',b+79,662,R-b-79,25)
    text(L,690,'Which walk would you gladly do again?',12,S,TEXT)
    field('Walk to repeat next week',L,728,R-L,27)
    field('Extra notes for next week',L,757,R-L,27)
    end()

def step_check():
    start('step-check','How long is your step?','Step length worksheet')
    picture(2,R-158,78,159)
    text(L,128,'How long is',40,F,INK)
    text(L,172,'your step?',40,F,INK)
    wrap(L,205,'Your step length helps turn the distance on your pad into an estimate of how many steps you took.',358,12.2,16,bottom=222)
    line(L,250,R,250)
    text(L,282,'1. Measure a few steps on the floor',19,F,INK)
    wrap(L,305,'Mark your left heel on the floor. Step forward with your right foot and count that as one. Walk straight ahead at your usual pad pace. Mark where your last heel lands and measure between the two marks.',R-L,12,16,bottom=340)
    text(L,367,'A step is one footfall. Left to right counts as one, then right to left makes two.',11.6,B,BERRY,R-L)
    text(L,408,'2. Work out your average step length',19,F,INK)
    text(L,431,'For example, 600 cm over 10 steps gives an average step length of 60 cm.',12,S,TEXT,R-L)
    xs=[L,226,394]
    for x,w,title in zip(xs,[130,110,160],['Distance in cm','Steps counted','Step length in cm']):
        label_field(x,465,w,title)
    for x,op in [(200,'÷'),(365,'=')]:text(x,491,op,20,F,BERRY,align='centre')
    text(L,538,'3. Try it with a walk on your pad',19,F,INK)
    wrap(L,561,'Take the distance in kilometres from your display. Multiply by 100,000 to get centimetres, then divide by your average step length. Round to the nearest step.',R-L,12,16,bottom=596)
    band(L,616,R-L,40,BG)
    text(MID,641,'Example     1.2 km × 100,000 ÷ 60 cm = 2,000 steps',14.2,B,INK,490,'centre')
    for x,w,title in zip(xs,[130,110,160],['Walk in km','Step length in cm','Estimated steps']):
        label_field(x,685,w,title)
    text(L,748,'Or enter your step length and pace in the online calculator.',11.6,S,MUTED,R-L)
    end()

def space_check():
    start('space-check','Will it fit?','Desk and storage checklist')
    picture(3,R-155,77,151)
    text(L,133,'Will it fit?',43,F,INK)
    wrap(L,165,'Grab a tape measure and your pad’s dimensions. Write everything in centimetres, including the feet and any bits that stick out.',320,12.1,16,bottom=198)
    line(L,224,R,224)
    text(L,255,'1. Check the desk and floor',19,F,INK)
    wrap(L,278,'Measure the narrowest gap between the desk feet at floor level. Compare it with the full width of the pad, including the casing on both sides of the belt.',R-L,12,16,bottom=312)
    rows=[('Desk gap','Pad width','Width left across both sides'),
          ('Floor length','Pad length','Length left in the room')]
    for i,labels in enumerate(rows):
        y=327+i*57
        for x,w,t in zip([L,212,374],[125,115,180],labels):label_field(x,y,w,t)
        for x,op in [(188,'-'),(351,'=')]:text(x,y+25,op,20,F,BERRY,align='centre')
    wrap(L,449,'Check the clear space required in the manual. Include that room around the pad when you mark its position on the floor with tape.',R-L,11.8,15.5,B,BERRY,bottom=481)
    text(L,509,'2. Measure the storage space',19,F,INK)
    wrap(L,532,'Look underneath the sofa or bed for a centre support. Use the lowest gap and the pad’s size in the position you plan to store it.',R-L,12,16,bottom=564)
    band(L,580,R-L,30,PINK)
    for x,t in [(L+9,'Measurements in cm'),(244,'Length'),(353,'Width'),(457,'Height')]:
        text(x,600,t,11,B,INK)
    for i,t in enumerate(['Storage space','Pad as stored']):
        y=610+39*i
        text(L+9,y+25,t,11.2,B,INK)
        for x,lbl in zip([238,347,451],['length','width','height']):
            field(t+' '+lbl,x,y+32,93,26,False)
        line(L,y+39,R,y+39)
    for x in [228,337,441]:line(x,610,x,688)
    text(L,721,'Can it turn the corner on the way in? Note any tight spots.',11.6,B,INK,R-L)
    field('Tight spots to check on the route into storage',L,754,R-L,27)
    end()

with tempfile.TemporaryDirectory() as folder:
    tmp=Path(folder)
    fonts(tmp)
    art=tmp/'site-art.jpg'
    # Convert only the file format for PDF compatibility. All layout and
    # clipping use the original square sheet in the PDF coordinate space.
    if Path('/usr/bin/sips').exists():
        subprocess.run(['/usr/bin/sips','-s','format','jpeg','-s','formatOptions','90',
                        str(DIST/'spots.webp'),'--out',str(art)],check=True,stdout=subprocess.DEVNULL)
    else:
        art=DIST/'spots.webp'
    first_week()
    weekly_planner()
    step_check()
    space_check()
