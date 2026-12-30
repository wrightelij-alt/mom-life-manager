import type {StoredRecord} from './recordsRepository';
/** Match a journal entry by title, reflection, or its saved local date. */
export function matchesJournalQuery(record:StoredRecord,query:string):boolean {
 const needle=query.trim().toLocaleLowerCase();
 if(!needle)return true;
 const {title='',reflection='',date=''}=record.values;
 return [title,reflection,date].some(value=>value.toLocaleLowerCase().includes(needle));
}
