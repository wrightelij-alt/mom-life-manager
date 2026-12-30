import preview from '../../.storybook/preview';
import {expect,fn,userEvent,within} from 'storybook/test';
import {IntentionGarden} from '../IntentionGarden';
import type {StoredRecord} from '../recordsRepository';
const records:StoredRecord[]=[
 {id:'a',moduleId:'prayers',workspaceId:'personal',values:{title:'Sample intention',status:'active'}},
 {id:'b',moduleId:'prayers',workspaceId:'personal',values:{title:'Answered sample',status:'answered'}},
 {id:'c',moduleId:'prayers',workspaceId:'personal',values:{title:'Archived sample',status:'archived'}},
];
const meta=preview.meta({title:'Faith/Intention garden',component:IntentionGarden,args:{items:records,filter:'active',onFilter:fn(),onNew:fn()}});
export const FilterAndCreate=meta.story({
 play:async({canvasElement,args})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByText('Your garden of intentions')).toBeVisible();
  await userEvent.click(canvas.getByRole('button',{name:/answered 1 intentions/i}));
  await expect(args.onFilter).toHaveBeenCalledWith('answered');
  await userEvent.click(canvas.getByRole('button',{name:/Add an intention/}));
  await expect(args.onNew).toHaveBeenCalled();
 },
});
