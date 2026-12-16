// A native modal backdrop retargets pointer events to its dialog element.
// Require both gesture endpoints outside, so text selection/drag-out is safe.
export function outsideDialog(dialog:HTMLDialogElement,target:EventTarget|null,x:number,y:number){
 const r=dialog.getBoundingClientRect();
 return target===dialog&&(x<r.left||x>r.right||y<r.top||y>r.bottom);
}
