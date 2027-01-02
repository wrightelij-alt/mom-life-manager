import {test,expect,type Page} from '@playwright/test';

function localDate(offset=0){
 const d=new Date();d.setDate(d.getDate()+offset);
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

async function openFromDirectory(page:Page,section:RegExp,pageName:string,expectedHeading:string=pageName){
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 const toggle=nav.locator('.nav-orb');
 await toggle.focus();
 if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.press('Enter');
 const sectionButton=nav.getByRole('button',{name:section});
 await expect(sectionButton).toBeVisible({timeout:10000});
 await sectionButton.focus();
 await sectionButton.press('Enter');
 const article=page.locator('.section-directory-list article').filter({has:page.getByRole('heading',{name:pageName,exact:true})});
 await expect(article).toBeVisible();
 await article.getByRole('button',{name:/Open page/}).click();
 await expect(page.getByRole('heading',{name:expectedHeading,exact:true}).first()).toBeVisible({timeout:15000});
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

test('authenticated Family Hub, Meetings and Activities persist records, follow-ups and dates on desktop and phone',async({page,request})=>{
 const email='family-test-'+Date.now()+'-'+Math.floor(Math.random()*100000)+'@example.test';
 const password='FamilyTestOnly123!';
 const authOrigin=['http:','','127.0.0.1:9099'].join('/');
 const signup=await request.post(authOrigin+'/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',{data:{email,password,returnSecureToken:true}});
 expect(signup.ok(),await signup.text()).toBeTruthy();
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const day=localDate(0);

 await page.goto('/');
 await page.getByLabel('Email').fill(email);await page.getByLabel('Password').fill(password);
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByText('Signed in',{exact:true})).toBeVisible({timeout:15000});
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});

 // Family Hub: circular Family Constellation centerpiece and live counts.
 await openFromDirectory(page,/Family.*Pages/,'Family Hub','Family Constellation');
 const heart=page.locator('.family-dashboard-heart');
 await expect(heart).toBeVisible();
 await expect(heart.locator('strong')).toHaveText('0',{timeout:15000});
 await expect(page.getByText('0 meeting topics still open · 0 linked tasks awaiting completion')).toBeVisible();
 const heartBox=await heart.boundingBox();
 expect(heartBox).not.toBeNull();
 expect(Math.abs(heartBox!.width-heartBox!.height)).toBeLessThanOrEqual(1);
 expect(await heart.evaluate(el=>getComputedStyle(el).borderRadius)).toBe('50%');

 // Family Meetings / Conversation Circle: add a topic with a decision and date.
 await page.locator('.family-group summary').filter({hasText:'People & connection'}).click();
 await page.getByRole('button',{name:/Family Meetings/}).click();
 await expect(page.getByRole('heading',{name:'Family Meetings',exact:true})).toBeVisible({timeout:15000});
 const meeting=page.locator('.family-meeting-center');
 const ring=meeting.locator('.family-meeting-ring');
 await expect(ring).toBeVisible();
 const ringBox=await ring.boundingBox();
 expect(ringBox).not.toBeNull();
 expect(Math.abs(ringBox!.width-ringBox!.height)).toBeLessThanOrEqual(1);
 const topic='Family game night '+Date.now();
 await meeting.locator('summary').filter({hasText:'Add agenda topic'}).click();
 await meeting.getByLabel('Topic',{exact:true}).fill(topic);
 await meeting.getByLabel('Person or next step').fill('Everyone picks one game');
 await meeting.getByLabel('Follow-up due date (optional)').fill(day);
 await meeting.getByLabel('Discussion notes').fill('Decision: Friday supper then games.');
 await meeting.getByRole('button',{name:'Add topic'}).click();
 await expect(meeting.getByText(topic,{exact:true})).toBeVisible({timeout:15000});
 await expect(meeting.getByText('0 of 1 topics followed up.',{exact:true})).toBeVisible();
 const item=meeting.locator('li').filter({hasText:topic});
 await item.getByRole('button',{name:'Mark discussed'}).click();
 await expect(item.getByText('Status: discussed',{exact:true})).toBeVisible({timeout:15000});
 await item.getByRole('button',{name:'Add follow-up to Tasks'}).click();
 await expect(meeting.getByText('Follow-up added to Tasks.',{exact:true})).toBeVisible({timeout:15000});
 await expect(item.getByText('Linked task: Open',{exact:true})).toBeVisible();
 await expect(item.getByRole('button',{name:'Add follow-up to Tasks'})).toHaveCount(0);
 // Edit the saved decision.
 await item.getByRole('button',{name:'Edit'}).click();
 await meeting.getByLabel('Discussion notes').fill('Decision: Friday supper, then board games.');
 await meeting.getByRole('button',{name:'Save changes'}).click();
 await expect(item.getByText('Decision: Friday supper, then board games.',{exact:true})).toBeVisible({timeout:15000});

 // Refresh: Today shows the dated meeting and the agenda still has its record and linked task.
 await page.reload();
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 const todayMeeting=page.locator('.today-horizon li').filter({hasText:topic}).filter({hasText:'Family meeting'});
 await expect(todayMeeting).toBeVisible({timeout:15000});
 await expect(todayMeeting).toContainText('Family meeting');
 await openFromDirectory(page,/Family.*Pages/,'Family Meetings');
 const reloadedItem=page.locator('.family-meeting-center li').filter({hasText:topic});
 await expect(reloadedItem.getByText('Decision: Friday supper, then board games.',{exact:true})).toBeVisible({timeout:15000});
 await expect(reloadedItem.getByText('Linked task: Open',{exact:true})).toBeVisible();
 await expect(page.locator('.family-meeting-ring')).toContainText('0/1');
 await reloadedItem.getByRole('button',{name:'Mark followed up'}).click();
 await expect(reloadedItem.getByText('Status: followed up',{exact:true})).toBeVisible({timeout:15000});
 await expect(page.locator('.family-meeting-ring')).toContainText('1/1');

 // The follow-up became a real task in Task Manager.
 await reloadedItem.getByRole('button',{name:'Open Tasks →'}).click();
 await expect(page.getByRole('heading',{name:'Tasks',exact:true})).toBeVisible({timeout:15000});
 const taskArticle=page.locator('.records article').filter({hasText:topic});
 await expect(taskArticle).toBeVisible({timeout:15000});
 // The follow-up keeps the data captured when it was created; later Task Manager edits are not overwritten.
 await expect(taskArticle).toContainText('Everyone picks one game');
 await expect(taskArticle.getByRole('checkbox',{name:'Complete'})).not.toBeChecked();

 // Family Activities: Adventure Trail with a planned date that reaches Today and Master Calendar.
 await openFromDirectory(page,/Family.*Pages/,'Family Activities');
 await expect(page.getByText('Showing 0 of 0 entries')).toBeVisible({timeout:15000});
 await expect(page.locator('.family-studio.family-trail .family-center').getByRole('heading',{name:'Adventure Trail',exact:true})).toBeVisible();
 const activity='Library story trail '+Date.now();
 await page.locator('.family-add summary').click();
 await page.getByLabel('Title').fill(activity);
 await page.getByLabel('Location or occasion').fill('Neighbourhood library');
 await page.getByLabel('Planned date (optional)').fill(day);
 await page.getByLabel('Notes').fill('Bring library cards.');
 await page.getByRole('button',{name:'Save entry'}).click();
 await expect(page.locator('.family-collection').getByText(activity,{exact:true})).toBeVisible({timeout:15000});
 await expect(page.getByText('Showing 1 of 1 entries')).toBeVisible();
 const selected=page.locator('.family-selected');
 await expect(selected).toContainText(`Planned for ${day}`);
 await expect(selected.getByText('idea',{exact:true})).toBeVisible();
 await selected.getByRole('button',{name:'Move to scheduled →'}).click();
 await expect(selected.getByText('scheduled',{exact:true})).toBeVisible({timeout:15000});
 await expect(page.locator('.family-collection button').filter({hasText:activity})).toContainText(day);

 await openNavItem(page,'Today');
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 const todayActivity=page.locator('.today-horizon li').filter({hasText:activity});
 await expect(todayActivity).toBeVisible({timeout:15000});
 await expect(todayActivity).toContainText('Family activity');

 await openFromDirectory(page,/Family.*Pages/,'Family Activities');
 await page.getByRole('button',{name:'Open Master Calendar →'}).click();
 await expect(page.getByRole('heading',{name:'Master Calendar',exact:true})).toBeVisible({timeout:15000});
 const calendarItem=page.locator('.master-calendar-agenda li').filter({hasText:activity});
 await expect(calendarItem).toBeVisible({timeout:15000});
 await expect(calendarItem).toContainText('Family Activities');
 await calendarItem.getByRole('button',{name:/Open Family Activities/}).click();
 await expect(page.getByRole('heading',{name:'Family Activities',exact:true})).toBeVisible({timeout:15000});

 // Edit, finish and refresh: the enjoyed activity leaves active lists but keeps its record.
 await page.locator('.family-collection button').filter({hasText:activity}).click();
 await page.locator('.family-selected').getByRole('button',{name:'Edit'}).click();
 await page.getByLabel('Notes').fill('Bring library cards and a picnic.');
 await page.getByRole('button',{name:'Save changes'}).click();
 await expect(page.locator('.family-selected').getByText('Bring library cards and a picnic.',{exact:true})).toBeVisible({timeout:15000});
 await page.locator('.family-selected').getByRole('button',{name:'Move to enjoyed →'}).click();
 await expect(page.getByText('No entries match this view.',{exact:true})).toBeVisible({timeout:15000});
 await page.locator('details.quiet-more').filter({hasText:'Find or filter entries'}).locator('summary').click();
 await page.getByRole('combobox',{name:'Show',exact:true}).selectOption('all');
 await expect(page.locator('.family-collection button').filter({hasText:activity})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Today',exact:true})).toBeVisible({timeout:15000});
 await expect(page.locator('.today-horizon li').filter({hasText:activity})).toHaveCount(0);
 await openFromDirectory(page,/Family.*Pages/,'Family Activities');
 await page.locator('details.quiet-more').filter({hasText:'Find or filter entries'}).locator('summary').click();
 await page.getByRole('combobox',{name:'Show',exact:true}).selectOption('all');
 await expect(page.locator('.family-collection button').filter({hasText:activity})).toBeVisible({timeout:15000});
 await expect(page.locator('.family-selected').getByText('enjoyed',{exact:true})).toBeVisible();

 // Family Hub live summary reflects both saved family records and the open linked task.
 await openFromDirectory(page,/Family.*Pages/,'Family Hub','Family Constellation');
 await expect(page.locator('.family-dashboard-heart strong')).toHaveText('2',{timeout:15000});
 await expect(page.getByText('0 meeting topics still open · 1 linked task awaiting completion',{exact:true})).toBeVisible();
 expect(errors).toEqual([]);
});
