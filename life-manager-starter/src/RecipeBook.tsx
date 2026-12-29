import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';

export function RecipeBook({user}:{user:User}){
  const [recipes,setRecipes]=useState<StoredRecord[]>([]);
  const [title,setTitle]=useState('');const [ingredients,setIngredients]=useState('');const [instructions,setInstructions]=useState('');
  const [editing,setEditing]=useState<string|null>(null);const [search,setSearch]=useState('');
  const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const repo=db?createRecordsRepository(db,user.uid):null;
  const load=useCallback(async()=>{
    setLoading(true);setError('');
    if(!db){setError('Database is not configured.');setLoading(false);return;}
    try{const rows=await createRecordsRepository(db,user.uid).list();setRecipes(rows.filter(r=>r.moduleId==='recipes'&&r.workspaceId==='personal'&&typeof r.values?.title==='string'));}
    catch{setError('Could not load recipes. Please retry.');}
    finally{setLoading(false);}
  },[user.uid]);
  useEffect(()=>{void load();},[load]);
  const clear=()=>{setEditing(null);setTitle('');setIngredients('');setInstructions('');};
  async function save(e:FormEvent){
    e.preventDefault();
    if(!repo||busy||!title.trim()||title.trim().length>160||!ingredients.trim()||!instructions.trim()||ingredients.length>4000||instructions.length>8000)return;
    setBusy(true);setError('');
    try{
      const values={title:title.trim(),ingredients:ingredients.trim(),instructions:instructions.trim()};
      if(editing)await repo.update(editing,values);else await repo.create({moduleId:'recipes',workspaceId:'personal',values});
      clear();await load();
    }catch{setError('Save failed. Your recipe remains in the form.');}
    finally{setBusy(false);}
  }
  async function remove(recipe:StoredRecord){
    if(!repo||busy||!window.confirm('Delete this recipe?'))return;
    setBusy(true);setError('');
    try{await repo.remove(recipe.id);if(editing===recipe.id)clear();await load();}
    catch{setError('Delete failed. Please retry.');}
    finally{setBusy(false);}
  }
  const visible=recipes.filter(r=>[r.values.title,r.values.ingredients].some(v=>(v||'').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())));
  return <section aria-labelledby="recipe-heading"><h2 id="recipe-heading">Recipe Book</h2><p>Save favorite recipes with their ingredients and preparation steps.</p><p className="warning">Private personal recipes. Development preview: use sample information.</p>
    {error&&<div className="panel" role="alert"><p>{error}</p><button type="button" disabled={busy||loading} onClick={()=>void load()}>Retry loading</button></div>}
    <form className="panel" onSubmit={e=>void save(e)}><h3>{editing?'Edit recipe':'Add a recipe'}</h3>
      <label>Recipe name<input required maxLength={160} disabled={busy} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>Ingredients (one per line)<textarea required rows={5} maxLength={4000} disabled={busy} value={ingredients} onChange={e=>setIngredients(e.target.value)}/></label>
      <label>Instructions<textarea required rows={6} maxLength={8000} disabled={busy} value={instructions} onChange={e=>setInstructions(e.target.value)}/></label>
      <button className="primary" type="submit" disabled={busy||!repo||!title.trim()||!ingredients.trim()||!instructions.trim()}>{busy?'Saving...':editing?'Save changes':'Save recipe'}</button>
      {editing&&<button type="button" disabled={busy} onClick={clear}>Cancel editing</button>}
    </form>
    <label>Search recipes<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name or ingredient"/></label>
    <h3>Saved recipes {loading?'':`(${recipes.length})`}</h3>
    {loading?<p role="status">Loading recipes...</p>:error&&!recipes.length?<p>Recipes cannot be displayed until loading succeeds.</p>:visible.length===0?<div className="panel"><p>{recipes.length?'No recipes match your search.':'No recipes saved yet. Add your first recipe above.'}</p></div>:<div className="records">{visible.map(recipe=><article className="panel" key={recipe.id}><h4>{recipe.values.title}</h4><h5>Ingredients</h5><p style={{whiteSpace:'pre-wrap'}}>{recipe.values.ingredients}</p><h5>Instructions</h5><p style={{whiteSpace:'pre-wrap'}}>{recipe.values.instructions}</p><button type="button" disabled={busy} onClick={()=>{setEditing(recipe.id);setTitle(recipe.values.title);setIngredients(recipe.values.ingredients||'');setInstructions(recipe.values.instructions||'');}}>Edit</button><button type="button" disabled={busy} onClick={()=>void remove(recipe)}>Delete</button></article>)}</div>}
  </section>;
}
