const os=require('os'),path=require('path'),fs=require('fs');
const {createCanvas,loadImage,GlobalFonts}=require(path.join(os.homedir(),'vocrehab-system','도구','node_modules','@napi-rs','canvas'));
GlobalFonts.registerFromPath('C:/Windows/Fonts/segoeuib.ttf','SegoeB');
GlobalFonts.registerFromPath('C:/Windows/Fonts/seguisb.ttf','SegoeSB');
const [src,site]=process.argv.slice(2);
(async()=>{
  const img=await loadImage(src);
  // crop away the bottom-right Gemini sparkle: keep x 100..2240, y 60..1180 (≈1.91:1)
  const sx=100,sy=60,sw=2140,sh=1120;
  // 1) OG 1200x630
  const W=1200,H=630,c=createCanvas(W,H),g=c.getContext('2d');
  g.drawImage(img,sx,sy,sw,sh,0,0,W,H);
  const grad=g.createLinearGradient(0,0,W*.62,0);grad.addColorStop(0,'rgba(15,23,42,.92)');grad.addColorStop(.7,'rgba(15,23,42,.55)');grad.addColorStop(1,'rgba(15,23,42,0)');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  const mark=await loadImage(fs.readFileSync(path.join(site,'img/brand/mark.svg')));
  g.drawImage(mark,72,168,150,105);
  g.fillStyle='#fff';g.font='86px SegoeB';g.fillText('tflowpix',72,372);
  g.fillStyle='#00E5FF';g.font='24px SegoeB';
  const t='VISUALS  •  MOTION  •  AI';let x=76;for(const ch of t){g.fillStyle=ch==='•'?'#FF4E88':'#00E5FF';g.fillText(ch,x,424);x+=g.measureText(ch).width+3;}
  g.fillStyle='#C3CBE0';g.font='30px SegoeSB';g.fillText('Flowing pixels, infinite creation.',74,478);
  fs.writeFileSync(path.join(site,'img/brand/og.jpg'),c.toBuffer('image/jpeg',84));
  // 2) hero background 1600 wide jpg
  const HW=1600,HH=Math.round(1600*sh/sw),h=createCanvas(HW,HH);h.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,HW,HH);
  fs.writeFileSync(path.join(site,'img/brand/hero.jpg'),h.toBuffer('image/jpeg',78));
  for(const f of ['og.jpg','hero.jpg'])console.log(f,(fs.statSync(path.join(site,'img/brand',f)).size/1024).toFixed(0)+'KB');
})();
