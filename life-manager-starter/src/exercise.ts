import {isValidDay} from './mealPlan';
export const exerciseKinds=['walking','strength','cardio','stretching'] as const;
export type ExerciseKind=typeof exerciseKinds[number];
export function validateExercise(day:string,kind:string,minutes:number):string|null {if(!isValidDay(day))return 'Choose a valid date';if(!exerciseKinds.includes(kind as ExerciseKind))return 'Choose a supported activity';if(!Number.isInteger(minutes)||minutes<1||minutes>1440)return 'Minutes must be between 1 and 1440';return null;}
