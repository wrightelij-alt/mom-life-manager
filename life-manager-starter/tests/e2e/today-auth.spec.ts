import {test,expect,type Page} from '@playwright/test';

function localDate(offset=0){
 const d=new Date();d.setDate(d.getDate()+offset);
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

async function openNavItem(page:Page,name:string|RegExp){
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 const toggle=nav.locator('.nav-orb');
 await toggle.focus();
 if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.press('Enter');
 const item=nav.getByRole('button',{name,exact:true});
 await expect(item).toBeVisible({timeout:10000});
 await item.focus();
 await item.press('Enter');
}

test('authenticated Today keeps focus, quick wins and completed task history on desktop and phone',async({page,request})=>{
 const email='today-test-'+Date.now()+'-'+Math.floor(Math.random()*100000)+'@example.test';
 const password='TodayTestOnly123!';
 const authOrigin=['http:','','127.0.0.1:9099'].join('/');
 const signup=await request.post(authOrigin+'/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',{data:{email,password,returnSecureToken:true}});
 expect(signup.ok(),await signup.text()).toBeTruthy();
 await page.goto('/');await page.getByLabel('Email').fill(email);await page.getByLabel('Password').fill(password);
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByText('Signed in',{exact:true})).toBeVisible({timeout:15000});
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 const capture=page.locator('details.today-progressive').filter({has:page.getByText('Capture and sort thoughts')});
 await capture.locator('summary').click();
 const title='School form '+Date.now();
 await capture.getByLabel('Quick thought').fill(title);
 await capture.getByRole('button',{name:'Catch this thought'}).click();
 const unsorted=capture.locator('.today-brain-dump-grid > div').first();
 await expect(unsorted.getByText(title,{exact:true})).toBeVisible({timeout:15000});
 await unsorted.getByRole('button',{name:'Make task'}).click();
 await expect(unsorted.getByText(title,{exact:true})).toHaveCount(0);
 const quick=page.locator('details.today-quick-wins');await quick.locator('summary').click();
 await quick.getByLabel('Choose an unfinished task to keep handy').selectOption({label:title});
 await quick.getByRole('button',{name:'Add quick win'}).click();
 await expect(quick.getByText(title,{exact:true})).toBeVisible();
 const focus=page.locator('.focus-companion');
 await focus.getByLabel('Choose a focus task').selectOption({label:title});
 await focus.getByLabel("What's one small next step?").fill('Put form in backpack');
 await focus.getByRole('button',{name:'Add step'}).click();
 await expect(focus.getByText('Put form in backpack',{exact:true}).first()).toBeVisible({timeout:15000});
 await page.reload();
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 const after=page.locator('details.today-quick-wins');await after.locator('summary').click();
 await expect(after.getByText(title,{exact:true})).toBeVisible({timeout:15000});
 const resumed=page.locator('.focus-companion');
 await expect(resumed.getByText('Put form in backpack',{exact:true}).first()).toBeVisible({timeout:15000});
 // Low-energy mode must keep the same focus and quick-win shortcuts, not duplicate records.
 await page.getByRole('button',{name:'I need a simpler view'}).click();
 await expect(page.getByRole('button',{name:'Show my full day'})).toBeVisible();
 await expect(resumed.getByText('Put form in backpack',{exact:true}).first()).toBeVisible();
 await expect(after.getByText(title,{exact:true})).toBeVisible();
 await expect(page.locator('.today-low-energy')).toBeVisible();
 await expect(page.locator('details.today-progressive')).toHaveCount(0);
 await page.getByRole('button',{name:'Show my full day'}).click();
 await expect(page.locator('details.today-progressive')).toHaveCount(3);
 await resumed.getByRole('button',{name:'Mark task complete'}).click();
 await expect(resumed.getByText('Task completed. It remains in Task Manager with its steps and linked notes.')).toBeVisible({timeout:15000});
 await expect(resumed.getByLabel('Choose a focus task')).not.toContainText(title);
 await expect(after.getByText(title,{exact:true})).toHaveCount(0);
 // The completed record and its step must still be present in the original Task Manager.
 await page.getByRole('button',{name:'I need a simpler view'}).click();
 await page.locator('.today-low-energy').getByRole('button',{name:'Open Task Manager'}).click();
 await expect(page.getByRole('heading',{name:'Tasks',exact:true})).toBeVisible({timeout:15000});
 const saved=page.locator('.records article').filter({has:page.getByText(title,{exact:true})});
 await expect(saved).toBeVisible({timeout:15000});
 await expect(saved.getByRole('checkbox',{name:'Complete'})).toBeChecked();
 await expect(saved.getByRole('list',{name:`Subtasks for ${title}`})).toContainText('Put form in backpack');
});

test('recurring tasks completed from Today focus and One thing right now advance once, like Task Manager',async({page,request})=>{
 const email='today-recurring-'+Date.now()+'-'+Math.floor(Math.random()*100000)+'@example.test';
 const password='TodayTestOnly123!';
 const authOrigin=['http:','','127.0.0.1:9099'].join('/');
 const signup=await request.post(authOrigin+'/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',{data:{email,password,returnSecureToken:true}});
 expect(signup.ok(),await signup.text()).toBeTruthy();
 const day=localDate(0),nextWeek=localDate(7),nextDay=localDate(1);
 await page.goto('/');await page.getByLabel('Email').fill(email);await page.getByLabel('Password').fill(password);
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByText('Signed in',{exact:true})).toBeVisible({timeout:15000});
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});

 await openNavItem(page,'Tasks');
 await expect(page.getByRole('heading',{name:'Tasks',exact:true})).toBeVisible({timeout:15000});
 await page.getByText('Add a task',{exact:true}).click();
 const form=page.locator('form.panel');
 const viaPathway='Weekly reset '+Date.now();
 await form.getByLabel('Task title').fill(viaPathway);
 await form.getByLabel('Due date').fill(day);
 await form.getByLabel('Repeat preview').selectOption('weekly');
 await form.getByRole('button',{name:'Add task'}).click();
 await expect(page.locator('.records article').filter({hasText:viaPathway})).toBeVisible({timeout:15000});
 const viaCompanion='Daily reset '+Date.now();
 await form.getByLabel('Task title').fill(viaCompanion);
 await form.getByLabel('Due date').fill(day);
 await form.getByLabel('Repeat preview').selectOption('daily');
 await form.getByRole('button',{name:'Add task'}).click();
 await expect(page.locator('.records article').filter({hasText:viaCompanion})).toBeVisible({timeout:15000});

 // Today Focus pathway: completing the weekly task moves it to next week and keeps it open.
 await openNavItem(page,'Today');
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 const pathway=page.locator('.today-focus');
 await expect(pathway.getByText(viaPathway,{exact:true})).toBeVisible({timeout:15000});
 await pathway.getByRole('button',{name:`Complete ${viaPathway}`}).click();
 await expect(pathway.getByText(viaPathway,{exact:true})).toHaveCount(0,{timeout:15000});

 // One thing right now: completing the daily task resets its checked step and stays selected.
 const companion=page.locator('.focus-companion');
 await companion.getByLabel('Choose a focus task').selectOption({label:viaCompanion});
 await companion.getByLabel("What's one small next step?").fill('Reset the chalkboard');
 await companion.getByRole('button',{name:'Add step'}).click();
 await expect(companion.getByText('Reset the chalkboard',{exact:true}).first()).toBeVisible({timeout:15000});
 await companion.getByRole('checkbox').click();
 await expect(companion.getByText('1 of 1 small steps done',{exact:true})).toBeVisible({timeout:15000});
 await companion.getByRole('button',{name:'Mark task complete'}).click();
 await expect(companion.getByText(`Occurrence completed. The next one is due ${nextDay}. Your small steps are ready to use again.`,{exact:true})).toBeVisible({timeout:15000});
 await expect(companion.getByText('0 of 1 small steps done',{exact:true})).toBeVisible();
 await expect(companion.getByRole('checkbox')).not.toBeChecked();
 await expect(companion.getByLabel('Choose a focus task')).toContainText(viaCompanion);

 // Task Manager history shows both tasks advanced, unfinished, with the step kept.
 await openNavItem(page,'Tasks');
 await expect(page.getByRole('heading',{name:'Tasks',exact:true})).toBeVisible({timeout:15000});
 const weekly=page.locator('.records article').filter({hasText:viaPathway});
 await expect(weekly.getByText(`Due: ${nextWeek}`)).toBeVisible({timeout:15000});
 await expect(weekly.getByRole('checkbox',{name:'Complete'})).not.toBeChecked();
 const daily=page.locator('.records article').filter({hasText:viaCompanion});
 await expect(daily.getByText(`Due: ${nextDay}`)).toBeVisible({timeout:15000});
 await expect(daily.getByRole('checkbox',{name:'Complete'})).not.toBeChecked();
 await expect(daily.getByRole('list',{name:`Subtasks for ${viaCompanion}`})).toContainText('Reset the chalkboard');
});
