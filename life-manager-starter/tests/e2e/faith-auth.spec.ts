import {test,expect} from '@playwright/test';
const pages=['Catholic Home Dashboard','Prayer Intentions','Spiritual Journal','Daily Mass Readings','Prayer Dashboard','Rosary Companion','Divine Mercy Chaplet','Liturgy of the Hours','Saints Library','Liturgical Calendar','Confession Planner','Adoration Planner','Catholic Family Activities','Homily Notes','Retreat Planner','Spiritual Goals'];
async function openFaithPage(page:import('@playwright/test').Page,name:string){
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 const toggle=nav.locator('.nav-orb');
 // Use the keyboard path: pointer hover can expand or collapse the floating menu
 // while Playwright moves the mouse between its controls on desktop.
 await toggle.focus();
 if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.press('Enter');
 const faith=nav.getByRole('button',{name:/Faith.*Pages/});
 await expect(faith).toBeVisible({timeout:10000});
 await faith.focus();
 await faith.press('Enter');
 const article=page.locator('.section-directory-list article').filter({has:page.getByRole('heading',{name,exact:true})});
 await expect(article).toBeVisible();
 await article.getByRole('button',{name:/Open page/}).click();
 await expect(page.getByRole('heading',{name,exact:true}).first()).toBeVisible({timeout:15000});
 await expect(page.getByText('Setup incomplete.')).toHaveCount(0);
}
test('authenticated test account can visit all 16 Faith pages and persist private notes',async({page,request})=>{
 const email='faith-test-'+Date.now()+'-'+Math.floor(Math.random()*100000)+'@example.test',password='FaithTestOnly123!';
 const authOrigin=['http:','','127.0.0.1:9099'].join('/');
 const signup=await request.post(authOrigin+'/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',{data:{email,password,returnSecureToken:true}});
 expect(signup.ok(),await signup.text()).toBeTruthy();
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByLabel('Email').fill(email);await page.getByLabel('Password').fill(password);
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByText('Signed in',{exact:true})).toBeVisible({timeout:15000});
 let savedTitle='';
 for(const name of pages){
  await openFaithPage(page,name);
  if(name==='Spiritual Journal'){
   savedTitle='Faith acceptance sample '+Date.now();
   await page.getByText('Add a private note',{exact:true}).click();
   await page.getByLabel('Title').fill(savedTitle);
   await page.getByLabel('Notes').fill('Temporary test reflection.');
   await page.getByRole('button',{name:'Save entry'}).click();
   await expect(page.getByText(savedTitle,{exact:true})).toBeVisible({timeout:10000});
  }
  if(name==='Liturgical Calendar'){
   const href=await page.getByRole('link',{name:/official calendar PDF/}).getAttribute('href');
   expect(href).toMatch(/^https:\/\//);
   expect(href).toMatch(/\/resources\/20\d\dcal\.pdf$/);
  }
  if(name==='Saints Library'){
   const href=await page.getByRole('link',{name:/complete Vatican saints index/}).getAttribute('href');
   expect(href).toMatch(/^https:\/\//);
   expect(href).toMatch(/\/news_services\/liturgy\/documents\/index_saints_en\.html$/);
  }
 }
 await openFaithPage(page,'Spiritual Journal');
 await expect(page.getByText(savedTitle,{exact:true})).toBeVisible({timeout:10000});
 expect(errors).toEqual([]);
});
