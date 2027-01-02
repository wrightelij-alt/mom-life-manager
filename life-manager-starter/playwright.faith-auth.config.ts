import {defineConfig,devices} from '@playwright/test';
const host='127.0.0.1';
const port=4175;
const baseURL=['http:','',host+':'+port].join('/');
export default defineConfig({
 testDir:'./tests/e2e',testMatch:['faith-auth.spec.ts','today-auth.spec.ts','family-auth.spec.ts'],fullyParallel:false,workers:1,retries:0,reporter:'list',timeout:120_000,
 use:{baseURL,trace:'retain-on-failure'},
 projects:[{name:'faith-desktop',use:{...devices['Desktop Chrome'],viewport:{width:1280,height:800}}},{name:'faith-phone',use:{...devices['Desktop Chrome'],viewport:{width:375,height:812}}}],
 webServer:{command:'npm run dev -- --host '+host+' --port '+port+' --strictPort',url:baseURL,reuseExistingServer:false,timeout:45_000,env:{VITE_FIREBASE_API_KEY:'demo-key',VITE_FIREBASE_AUTH_DOMAIN:'demo-life-manager-rules.firebaseapp.com',VITE_FIREBASE_PROJECT_ID:'demo-life-manager-rules',VITE_FIREBASE_APP_ID:'1:123456789:web:faith-test',VITE_FIREBASE_EMULATORS:'true'}}
});
