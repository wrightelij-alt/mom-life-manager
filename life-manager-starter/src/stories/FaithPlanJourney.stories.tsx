import preview from '../../.storybook/preview';
import {expect,fn,userEvent,within} from 'storybook/test';
import {FaithPlanJourney} from '../FaithPlanJourney';
import type {StoredRecord} from '../recordsRepository';

const records:StoredRecord[]=[
 {id:'first',moduleId:'spiritual-goals',workspaceId:'personal',values:{title:'Morning reflection',stage:'planned',date:'2026-12-30',notes:'Begin with five quiet minutes'}},
 {id:'second',moduleId:'spiritual-goals',workspaceId:'personal',values:{title:'Evening gratitude',stage:'practicing',date:'2026-12-31',notes:'Name one gift each evening'}},
];
const meta=preview.meta({title:'Faith/Planning journey',component:FaithPlanJourney,args:{kind:'spiritual-goals',stages:['planned','practicing','completed'],items:records,filter:'all',onFilter:fn(),onFocus:fn(),onNew:fn()}});
export const SelectAndEdit=meta.story({
 play:async({canvasElement,args})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByText('Begin with five quiet minutes')).toBeVisible();
  await userEvent.click(canvas.getByRole('button',{name:/Evening gratitude/}));
  await expect(canvas.getByText('Name one gift each evening')).toBeVisible();
  await userEvent.click(canvas.getByRole('button',{name:/Open and edit/}));
  await expect(args.onFocus).toHaveBeenCalledWith(records[1]);
 },
});
