import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser',testMatch:/\/(rc2-.*|place-references|multihex-radar|pointer-gesture|k-final-route|long-clue|ui-chart-scroll|beta)\.spec\.mjs$/,
 timeout:60000,expect:{timeout:10000},fullyParallel:true,workers:2,retries:0,
 outputDir:'test-results/rc2',reporter:[['list'],['json',{outputFile:'test-results/rc2-results.json'}]],
 use:{baseURL:'http://127.0.0.1:4192',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}},{name:'mobile-chromium',use:{...devices['Pixel 7']}},{name:'webkit-desktop',use:{...devices['Desktop Safari']}},{name:'webkit-mobile',use:{...devices['iPhone 13'],deviceScaleFactor:1}}],
 webServer:{command:'python3 scripts/dev-server.py --port 4192',url:'http://127.0.0.1:4192/',reuseExistingServer:false,timeout:20000}
});
