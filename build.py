"""Build the first visit from template.html, app.css, src/ and the bundled artwork."""
from pathlib import Path
import base64, gzip, io, json, re
from fontTools import subset
from PIL import Image

def data(content, mime):
    return 'data:'+mime+';base64,'+base64.b64encode(content).decode()

preview_chars = {}
def face(name, text):
    font = subset.load_font(next(Path('assets/fonts').glob(name+'.*.woff2')), subset.Options())
    keep = subset.Subsetter()
    keep.populate(text=text)
    keep.subset(font)
    buf = io.BytesIO()
    font.flavor = 'woff2'
    font.save(buf)
    if name in ('LongCang','MaShanZheng'):
        preview_chars[name] = ''.join(map(chr,font.getBestCmap()))
        name += 'Preview'
    ranges = ','.join('U+%X'%cp for cp in sorted(font.getBestCmap()))
    return '@font-face{font-family:%s;src:url(%s) format("woff2");unicode-range:%s;font-display:swap}'%(name,data(buf.getvalue(),'font/woff2'),ranges)

html = Path('template.html').read_text().replace('<link rel="stylesheet" href="./ui.css" />','')
css = Path('app.css').read_text()+'\n'+Path('ui.css').read_text()
pattern = r'<script defer src="([^"?]+)(?:\?[^"]+)?"></script>'
sources = [Path(f).read_text() for f in re.findall(pattern,html)]
html = re.sub(pattern,'',html)
latin = ''.join(map(chr,range(32,127)))+'º·…—’'
sample = '天温柔阳光瞬间拿手一束藏后远处提着鞋也水声移走那坐儿把有只为了记颜色山里起雾远处树淡下去在路边会听见水声还脚松针轻响有些日子不需要住时间提鞋海岸风日常手帐旅行花草自然我的书架内页教程使用排版从新建相框纸编辑照片换封面全部跨组加入今日心情光线特别好阳斜地落进房间窗帘被微风轻吹起我坐在边慢喝完了咖啡看着板上移动原来平凡的子里也藏这么多温柔瞬间木有声潮水退去留下细纹路剪短枝把玻璃瓶往旁挪一点和影之出小片明亮空白想写很沿长海岸走久段到时候已经鞋提手只为记住颜色山雾远处树淡听见脚松针响。，…「」、？｜＋'
sample+=''.join(re.findall('[一-龥]',sources[1].split('function sample()')[1].split('let films')[0]))
# Keep the navigation and layout names available on the first mobile paint.
labels = (Path('src/texture.js').read_text().split('const letters')[0]
          + Path('src/paper.js').read_text().split('const titlesEN')[0]
          + '精选单图双多旧版册留白换封面跨页页览保存导出重做撤销返回书架转本加排版插入新款选择照片文字图层贴纸纱纸胶带相框使用本机手帐设置名称分类开始记录自选封面与内页取消上下一组')
sample += ''.join(sorted(set(re.findall('[一-龥]',labels))))
for name,text in [('LongCang',sample+latin),('MaShanZheng','日常手帐一段小的今天风很轻。沿着长的海岸，走了久'),('Allura',latin)]:
    css+=face(name,text)

previews={}
for num in [84,90,94,86,87,88,91,92,93,95,96,97,106,110,12,13,14,15,16,18,26,28]:
    path=next(Path('assets').glob('*/%03d.*.webp'%num))
    im=Image.open(path)
    size=360 if num in (84,90,94) else 224 if num in (86,87,88,92,93,95,106) else 144
    im.thumbnail((size,size),Image.Resampling.LANCZOS)
    buf=io.BytesIO()
    im.save(buf,'WEBP',quality=64,method=5)
    previews[str(path)]=data(buf.getvalue(),'image/webp')
# Show a small photographic book while the rest of the response streams in.
cover = next(v for k,v in previews.items() if '/084.' in k)
intro = """<style>
#arrival{position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:24px;background:#f1f1f3;color:#463e35;font:600 23px Georgia,serif}
#arrival span{display:grid;place-items:center;width:110px;height:148px;border-radius:3px 9px 9px 3px;background:linear-gradient(90deg,#b49f83,transparent 7%,#a3947e 8%,transparent 10%),repeating-linear-gradient(0deg,#fff2 0 1px,transparent 1px 3px),#ddcab1;box-shadow:0 3px #fffaf2,0 5px #c7b294,1px 12px 20px #3c281e29;transform:rotate(-5deg)}
#arrival img{width:64px;height:75px;object-fit:cover;box-shadow:0 0 0 3px #fffcf8}
</style><body><div id="arrival" role="status" aria-label="正在打开书架"><span><img alt="" src="%s"></span>Still.</div>""".replace("%s",cover)
html=html.replace('</title>', '</title><link rel="icon" href="data:,">'+intro)
html=re.sub(r'<link rel="stylesheet"[^>]*>',lambda _: '<style>'+css+'</style>',html)
def bootstrap(code):
    return '<script>'+code.replace('</script>',r'<\/script>')+'</script>\n'
html+=bootstrap('const previewChars='+json.dumps(preview_chars)+';const previewAssets='+json.dumps(previews)+';')
for source in sources:
    source=re.sub(r'"assets/[^"]+[.]webp"',lambda m:'previewAssets['+m[0]+']' if m[0][1:-1] in previews else m[0],source)
    html+=bootstrap(source)
html+=bootstrap(Path('src/first-view.js').read_text())
Path('index.html').write_text(html)
print('HTML',len(html.encode()),'gzip',len(gzip.compress(html.encode())))
