export type NavPosition={left:number;top:number};
export function clampNavPosition(position:NavPosition,viewportWidth:number,viewportHeight:number,size=56):NavPosition {
 if(![position.left,position.top,viewportWidth,viewportHeight,size].every(Number.isFinite)||viewportWidth<0||viewportHeight<0||size<=0)throw new Error('Invalid navigation geometry');
 return {left:Math.max(0,Math.min(position.left,Math.max(0,viewportWidth-size))),top:Math.max(0,Math.min(position.top,Math.max(0,viewportHeight-size)))};
}
export function movedEnough(startX:number,startY:number,x:number,y:number,threshold=6):boolean {return Math.hypot(x-startX,y-startY)>=threshold;}
