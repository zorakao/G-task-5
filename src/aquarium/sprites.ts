import fishURL from '../assets/fish-atlas.png';
import environmentURL from '../assets/environment-atlas.png';
export const fishRows=[[0,238],[238,565],[565,779],[779,1045],[1045,1250],[1250,1536]];
function image(url:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});}
function clean(image:HTMLImageElement){const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d')!;x.drawImage(image,0,0);const data=x.getImageData(0,0,c.width,c.height);for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]<100?0:Math.min(255,(data.data[i]-100)*255/155);x.putImageData(data,0,0);return c;}
let pending:Promise<{sprites:HTMLCanvasElement;objects:HTMLCanvasElement}>|undefined;
export function loadSprites(){return pending??=Promise.all([image(fishURL),image(environmentURL)]).then(([fish,decor])=>({sprites:clean(fish),objects:clean(decor)}));}
