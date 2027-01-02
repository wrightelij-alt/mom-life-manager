import {describe,it,expect} from 'vitest';
import {readSteps,learningProgress} from './PersonalLearning';
describe('Personal Learning milestones',()=>{it('handles old records without milestones',()=>expect(readSteps(undefined)).toEqual([]));it('ignores malformed milestone data',()=>expect(readSteps('{oops')).toEqual([]));it('counts completed milestones',()=>expect(learningProgress([{label:'Read',done:true},{label:'Practice',done:false}])).toEqual({done:1,total:2}));});
