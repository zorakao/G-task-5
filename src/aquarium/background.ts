// Keep the approved native bitmap aspect ratio; logical/backing size stays960×600.
export function backgroundRect(width:number,height:number){
 const scale=Math.min(960/width,600/height),w=width*scale,h=height*scale;
 return {x:(960-w)/2,y:(600-h)/2,width:w,height:h};
}
export function drawBackground(ctx:CanvasRenderingContext2D,image:HTMLImageElement){
 const r=backgroundRect(image.naturalWidth,image.naturalHeight);
 ctx.fillStyle='#143e40';ctx.fillRect(0,0,960,600);
 ctx.drawImage(image,r.x,r.y,r.width,r.height);
}
