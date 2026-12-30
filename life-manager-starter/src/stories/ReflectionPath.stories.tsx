import preview from '../../.storybook/preview';
import {expect,fn,userEvent,within} from 'storybook/test';
import {ReflectionPath} from '../ReflectionPath';
const meta=preview.meta({title:'Faith/Catholic Home reflection path',component:ReflectionPath,args:{onChoose:fn()}});
export const ChoosePrayer=meta.story({
 play:async({canvasElement,args})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByText('Where did I notice a gift today?')).toBeVisible();
  await userEvent.click(canvas.getByRole('button',{name:/02 Prayer/}));
  await expect(canvas.getByText('Who or what needs my prayer today?')).toBeVisible();
  await userEvent.click(canvas.getByRole('button',{name:/Reflect on this/}));
  await expect(args.onChoose).toHaveBeenCalledWith('Who or what needs my prayer today?');
 },
});
